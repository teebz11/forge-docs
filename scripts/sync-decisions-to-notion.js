const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');
const fs = require('fs');

const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const DATABASE_ID = process.env.NOTION_DECISIONS_DATABASE_ID;
const PROJECT_ROOT = process.cwd();

async function syncDecisionsToNotion() {
  console.log('🔄 Syncing Decisions to Notion...\n');

  try {
    // Read evolution/index.json
    const evolutionPath = path.join(PROJECT_ROOT, 'evolution', 'index.json');

    if (!fs.existsSync(evolutionPath)) {
      console.log('📭 No evolution records found. Creating initial structure...');
      fs.mkdirSync(path.join(PROJECT_ROOT, 'evolution'), { recursive: true });
      fs.writeFileSync(evolutionPath, JSON.stringify({ records: [] }, null, 2));
      console.log('✅ Created evolution/index.json');
      return;
    }

    const evolutionData = JSON.parse(fs.readFileSync(evolutionPath, 'utf-8'));
    const decisions = evolutionData.records ? evolutionData.records.filter(r => r.type === 'decision') : [];

    if (decisions.length === 0) {
      console.log('📭 No decisions found in evolution tracking.');
      return;
    }

    console.log(`Found ${decisions.length} decision(s) in evolution tracking.\n`);

    // Get existing pages in database to avoid duplicates
    const existingPages = await notion.databases.query({
      database_id: DATABASE_ID
    });

    const existingIds = new Set(
      existingPages.results.map(page => page.properties['ID'].title[0]?.plain_text)
    );

    let synced = 0;
    let skipped = 0;
    let errors = 0;

    for (const decision of decisions) {
      try {
        // Check if already synced
        if (existingIds.has(decision.id)) {
          console.log(`⊘ Skipping ${decision.id} (already exists)`);
          skipped++;
          continue;
        }

        // Map decision to Notion page
        const page = await notion.pages.create({
          parent: {
            database_id: DATABASE_ID
          },
          properties: {
            'ID': {
              title: [{
                type: 'text',
                text: { content: decision.id }
              }]
            },
            'Type': {
              select: {
                name: decision.decisionType || 'QUESTION'
              }
            },
            'Aspect': {
              select: {
                name: decision.aspect || mapCategoryToAspect(decision.category)
              }
            },
            'Category': {
              select: {
                name: decision.category || 'technical'
              }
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
              select: {
                name: decision.automationLevel || 'INTERACTIVE'
              }
            },
            'Status': {
              select: {
                name: decision.status || 'PROPOSED'
              }
            },
            'Outcome': {
              select: {
                name: decision.outcome || 'PENDING'
              }
            },
            'Decision Maker': {
              select: {
                name: decision.decisionMaker || 'USER'
              }
            },
            'Level': {
              select: {
                name: decision.level || 'N1'
              }
            },
            'Related Components': {
              multi_select: (decision.relatedComponents || []).map(id => ({
                name: id
              }))
            },
            'Tags': {
              multi_select: (decision.tags || []).map(tag => ({
                name: tag
              }))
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
            },
            'Options': decision.options ? {
              rich_text: [{
                type: 'text',
                text: {
                  content: JSON.stringify(decision.options, null, 2)
                }
              }]
            } : undefined,
            'Selected Option': decision.selectedOption ? {
              rich_text: [{
                type: 'text',
                text: { content: decision.selectedOption }
              }]
            } : undefined
          }
        });

        console.log(`✅ Synced: ${decision.id} - ${decision.title}`);
        synced++;

      } catch (error) {
        console.error(`❌ Error syncing ${decision.id}:`, error.message);
        errors++;
      }
    }

    console.log('\n📊 Sync Summary:');
    console.log(`   ✅ Synced: ${synced}`);
    console.log(`   ⊘ Skipped: ${skipped} (already exist)`);
    console.log(`   ❌ Errors: ${errors}`);

    if (synced > 0) {
      console.log('\n🔗 View decisions in Notion:');
      console.log(`   https://www.notion.so/${DATABASE_ID.replace(/-/g, '')}`);
    }

  } catch (error) {
    console.error('❌ Sync failed:', error.message);
    throw error;
  }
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

// Also create a helper function to add new decisions
async function addDecisionToNotion(decision) {
  try {
    const page = await notion.pages.create({
      parent: {
        database_id: DATABASE_ID
      },
      properties: {
        'ID': {
          title: [{
            type: 'text',
            text: { content: decision.id }
          }]
        },
        'Type': {
          select: { name: decision.decisionType || 'QUESTION' }
        },
        'Aspect': {
          select: { name: decision.aspect || 'TECHNICAL' }
        },
        'Category': {
          select: { name: decision.category || 'technical' }
        },
        'Subject': {
          rich_text: [{
            type: 'text',
            text: { content: decision.title || 'Untitled' }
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
        'Status': {
          select: { name: decision.status || 'PROPOSED' }
        },
        'Decision Maker': {
          select: { name: decision.decisionMaker || 'USER' }
        },
        'Level': {
          select: { name: decision.level || 'N1' }
        },
        'Tags': {
          multi_select: (decision.tags || []).map(tag => ({ name: tag }))
        }
      }
    });

    console.log(`✅ Decision added to Notion: ${decision.id}`);
    return page.id;

  } catch (error) {
    console.error(`❌ Error adding decision to Notion:`, error.message);
    throw error;
  }
}

// Export for use in other modules
module.exports = {
  syncDecisionsToNotion,
  addDecisionToNotion
};

// Run sync if called directly
if (require.main === module) {
  syncDecisionsToNotion().catch(console.error);
}
