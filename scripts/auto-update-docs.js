const { Client } = require('@notionhq/client');
const path = require('path');
const fs = require('fs');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude');
require('dotenv').config({ path: path.join(globalEnvPath, '.env') });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

// Documentation sync configuration
const DOC_SYNC_CONFIG = {
  'N0-N4 Hierarchy Architecture': {
    sourceFiles: [
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/managers/n0Manager.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/managers/n1LoopManager.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/managers/n3DomainManager.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/managers/n4SubDomainManager.ts'
    ]
  },
  'v2.0.0 Advanced Systems': {
    sourceFiles: [
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/systems/methodologyDetector.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/systems/crossLayerValidator.ts'
    ]
  },
  'Safety & Violation Handling': {
    sourceFiles: [
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/safety/safetyRails.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/safety/modeAwareSafety.ts'
    ]
  },
  'Observer Pattern Implementation': {
    sourceFiles: [
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/observers/n1Observer.ts'
    ]
  }
};

/**
 * Auto-update documentation from source files
 */
async function main() {
  console.log('🔄 Auto-updating documentation from source files...\n');

  try {
    // Get all doc pages
    const response = await notion.blocks.children.list({
      block_id: PARENT_PAGE_ID,
      page_size: 100
    });

    const docPages = response.results.filter(b => b.type === 'child_page');

    // Load last sync state
    const syncStatePath = path.join(process.cwd(), '.doc-sync-state.json');
    let syncState = {};
    if (fs.existsSync(syncStatePath)) {
      syncState = JSON.parse(fs.readFileSync(syncStatePath, 'utf-8'));
    }

    let updatedCount = 0;

    for (const docConfig of Object.entries(DOC_SYNC_CONFIG)) {
      const [docTitle, config] = docConfig;

      // Find the page
      const page = docPages.find(p => p.child_page.title === docTitle);
      if (!page) {
        console.log(`⚠️  Page not found: ${docTitle}`);
        continue;
      }

      // Check if any source files changed
      const lastSync = syncState[docTitle]?.lastSync || 0;
      const changedFiles = [];

      for (const sourceFile of config.sourceFiles) {
        if (fs.existsSync(sourceFile)) {
          const stats = fs.statSync(sourceFile);
          if (stats.mtimeMs > lastSync) {
            changedFiles.push({ file: sourceFile, mtime: stats.mtimeMs });
          }
        }
      }

      if (changedFiles.length > 0) {
        console.log(`📝 Updating: ${docTitle}`);
        console.log(`   Changed files: ${changedFiles.length}`);

        // Extract key information from changed files
        const updates = await extractChanges(changedFiles);

        // Append update notice to documentation
        await appendUpdateNotice(page.id, updates);

        // Update sync state
        syncState[docTitle] = { lastSync: Date.now() };
        updatedCount++;
        console.log(`   ✅ Updated\n`);
      }
    }

    // Save sync state
    fs.writeFileSync(syncStatePath, JSON.stringify(syncState, null, 2));

    if (updatedCount === 0) {
      console.log('✅ All documentation is up to date!');
    } else {
      console.log(`\n✅ Updated ${updatedCount} documentation section(s)`);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

/**
 * Extract key changes from source files
 */
async function extractChanges(changedFiles) {
  const updates = [];

  for (const { file } of changedFiles) {
    if (!fs.existsSync(file)) continue;

    const content = fs.readFileSync(file, 'utf-8');

    // Extract class names
    const classMatches = content.match(/export class (\w+)/g);
    if (classMatches) {
      classMatches.forEach(match => {
        const className = match.replace('export class ', '');
        updates.push({ type: 'class', name: className, file });
      });
    }

    // Extract function names
    const functionMatches = content.match(/async (\w+)\(/g);
    if (functionMatches) {
      functionMatches.forEach(match => {
        const funcName = match.replace('async ', '').replace('(', '');
        if (!updates.find(u => u.name === funcName)) {
          updates.push({ type: 'function', name: funcName, file });
        }
      });
    }
  }

  return updates;
}

/**
 * Append update notice to documentation page
 */
async function appendUpdateNotice(pageId, updates) {
  const timestamp = new Date().toLocaleString();

  const blocks = [];

  blocks.push({
    object: 'block',
    type: 'divider',
    divider: {}
  });

  blocks.push({
    object: 'block',
    type: 'callout',
    callout: {
      rich_text: [{
        type: 'text',
        text: { content: `**Code Update**: ${updates.length} change(s) detected on ${timestamp}` }
      }],
      color: 'yellow_background',
      icon: { emoji: '🔄' }
    }
  });

  blocks.push({
    object: 'block',
    type: 'heading_3',
    heading_3: {
      rich_text: [{ type: 'text', text: { content: 'Recent Changes' } }]
    }
  });

  for (const update of updates.slice(0, 5)) {
    blocks.push({
      object: 'block',
      type: 'bulleted_list_item',
      bulleted_list_item: {
        rich_text: [{
          type: 'text',
          text: { content: `${update.type === 'class' ? '📦' : '⚙️'} ${update.type}: ${update.name}` }
        }]
      }
    });
  }

  if (updates.length > 5) {
    blocks.push({
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: { content: `... and ${updates.length - 5} more changes` } }]
      }
    });
  }

  // Append blocks to page
  for (const block of blocks) {
    await notion.blocks.children.append({
      block_id: pageId,
      children: [block]
    });
  }
}

main().catch(console.error);
