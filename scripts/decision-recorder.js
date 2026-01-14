const { Client } = require('@notionhq/client');
const path = require('path');
const fs = require('fs');

const globalEnvPath = path.join(require('os').homedir(), '.claude');
require('dotenv').config({ path: path.join(globalEnvPath, '.env') });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const DATABASE_ID = process.env.NOTION_DECISIONS_DATABASE_ID;

/**
 * Record a decision to both evolution tracking and Notion
 *
 * @param {Object} decision - Decision object
 * @param {string} projectRoot - Project root path
 * @returns {Promise<string>} Decision ID
 */
async function recordDecision(decision, projectRoot = process.cwd()) {
  const { v4: uuidv4 } = require('uuid');

  // Generate decision ID if not provided
  const decisionId = decision.id || uuidv4();
  const now = Date.now();

  // Create full decision record
  const decisionRecord = {
    id: decisionId,
    version: 1,
    type: 'decision',
    created: now,
    updated: now,
    ...decision
  };

  // 1. Save to evolution/index.json
  const evolutionPath = path.join(projectRoot, 'evolution', 'index.json');

  let evolutionData = { records: [] };
  if (fs.existsSync(evolutionPath)) {
    evolutionData = JSON.parse(fs.readFileSync(evolutionPath, 'utf-8'));
  }

  evolutionData.records.push(decisionRecord);
  fs.writeFileSync(evolutionPath, JSON.stringify(evolutionData, null, 2));

  console.log(`📝 Decision recorded to evolution tracking: ${decisionId}`);

  // 2. Sync to Notion
  try {
    await notion.pages.create({
      parent: {
        database_id: DATABASE_ID
      },
      properties: {
        'ID': {
          title: [{
            type: 'text',
            text: { content: decisionId }
          }]
        },
        'Type': {
          select: { name: decision.decisionType || 'QUESTION' }
        },
        'Aspect': {
          select: { name: decision.aspect || mapCategoryToAspect(decision.category) }
        },
        'Category': {
          select: { name: decision.category || 'technical' }
        },
        'Subject': {
          rich_text: [{
            type: 'text',
            text: { content: decision.title || 'Untitled Decision' }
          }]
        },
        'Description': {
          rich_text: [{
            type: 'text',
            text: { content: decision.description || '' }
          }]
        },
        'Rationale': {
          rich_text: [{
            type: 'text',
            text: { content: decision.rationale || '' }
          }]
        },
        'Automation Level': {
          select: { name: decision.automationLevel || 'INTERACTIVE' }
        },
        'Status': {
          select: { name: decision.status || 'PROPOSED' }
        },
        'Outcome': {
          select: { name: decision.outcome || 'PENDING' }
        },
        'Decision Maker': {
          select: { name: decision.decisionMaker || 'USER' }
        },
        'Level': {
          select: { name: decision.level || 'N1' }
        },
        'Related Components': {
          multi_select: (decision.relatedComponents || []).map(id => ({ name: id }))
        },
        'Tags': {
          multi_select: (decision.tags || []).map(tag => ({ name: tag }))
        },
        'Impact': {
          rich_text: [{
            type: 'text',
            text: { content: decision.impact || '' }
          }]
        },
        'Alternatives': {
          rich_text: [{
            type: 'text',
            text: {
              content: decision.alternatives ? JSON.stringify(decision.alternatives, null, 2) : ''
            }
          }]
        }
      }
    });

    console.log(`✅ Decision synced to Notion: ${decisionId}`);
    console.log(`   🔗 View: https://www.notion.so/${DATABASE_ID.replace(/-/g, '')}`);

  } catch (error) {
    console.warn(`⚠️  Failed to sync to Notion (saved locally): ${error.message}`);
  }

  return decisionId;
}

function mapCategoryToAspect(category) {
  const mapping = {
    'architecture': 'STRATEGIC',
    'technical': 'TECHNICAL',
    'strategic': 'STRATEGIC',
    'refactor': 'TECHNICAL'
  };
  return mapping[category] || 'TECHNICAL';
}

/**
 * Create a QUESTION decision
 */
async function decideQuestion(options) {
  return recordDecision({
    decisionType: 'QUESTION',
    ...options
  });
}

/**
 * Create a PIVOT decision (always notifies user)
 */
async function decidePivot(options) {
  return recordDecision({
    decisionType: 'PIVOT',
    automationLevel: 'INTERACTIVE',
    status: 'PENDING_USER_APPROVAL',
    ...options
  });
}

/**
 * Create a SUGGESTION decision
 */
async function decideSuggestion(options) {
  return recordDecision({
    decisionType: 'SUGGESTION',
    ...options
  });
}

/**
 * Create an APPROVAL decision
 */
async function decideApproval(options) {
  return recordDecision({
    decisionType: 'APPROVAL',
    automationLevel: 'MANUAL',
    status: 'PENDING_USER_APPROVAL',
    ...options
  });
}

/**
 * Update an existing decision
 */
async function updateDecision(decisionId, updates, projectRoot = process.cwd()) {
  const evolutionPath = path.join(projectRoot, 'evolution', 'index.json');
  const evolutionData = JSON.parse(fs.readFileSync(evolutionPath, 'utf-8'));

  // Find and update decision
  const index = evolutionData.records.findIndex(r => r.id === decisionId);
  if (index === -1) {
    throw new Error(`Decision ${decisionId} not found`);
  }

  evolutionData.records[index] = {
    ...evolutionData.records[index],
    ...updates,
    updated: Date.now(),
    version: evolutionData.records[index].version + 1
  };

  fs.writeFileSync(evolutionPath, JSON.stringify(evolutionData, null, 2));

  // TODO: Update Notion page as well
  console.log(`📝 Decision updated: ${decisionId}`);

  return evolutionData.records[index];
}

module.exports = {
  recordDecision,
  decideQuestion,
  decidePivot,
  decideSuggestion,
  decideApproval,
  updateDecision
};
