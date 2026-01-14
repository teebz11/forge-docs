const { Client } = require('@notionhq/client');
const path = require('path');
const fs = require('fs');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude');
require('dotenv').config({ path: path.join(globalEnvPath, '.env') });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

/**
 * Documentation sync configuration
 * Maps source files to documentation pages
 */
const DOC_SYNC_CONFIG = {
  // N0-N4 Hierarchy
  'N0-N4 Hierarchy Architecture': {
    sourceFiles: [
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/managers/n0Manager.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/managers/n1LoopManager.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/managers/n3DomainManager.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/managers/n4SubDomainManager.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/registry/n0Registry.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/registry/n1Registry.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/registry/n3Registry.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/registry/n4Registry.ts'
    ],
    lastSync: null
  },

  // v2.0.0 Advanced Systems
  'v2.0.0 Advanced Systems': {
    sourceFiles: [
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/systems/methodologyDetector.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/systems/crossLayerValidator.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/systems/componentOnboarding.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/systems/metricsTracker.ts'
    ],
    lastSync: null
  },

  // Safety & Violation Handling
  'Safety & Violation Handling': {
    sourceFiles: [
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/safety/safetyRails.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/safety/modeAwareSafety.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/safety/safeHookWrapper.ts',
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/observers/n1Observer.ts'
    ],
    lastSync: null
  },

  // Observer Pattern Implementation
  'Observer Pattern Implementation': {
    sourceFiles: [
      'C:/Users/Tibz/forge-marketplace/plugins/forge-enforcer/src/observers/n1Observer.ts',
      // N3 and N4 observers when implemented
    ],
    lastSync: null
  }
};

/**
 * Check if file has been modified since last sync
 */
async function hasFileChanged(filePath, lastSyncTime) {
  if (!lastSyncTime) return true;
  if (!fs.existsSync(filePath)) return false;

  const stats = fs.statSync(filePath);
  const modifiedTime = stats.mtimeMs;

  return modifiedTime > lastSyncTime;
}

/**
 * Get all documentation pages
 */
async function getDocPages() {
  const pages = await notion.blocks.children.list({
    block_id: PARENT_PAGE_ID,
    page_size: 100
  });

  return pages.results
    .filter(block => block.type === 'child_page')
    .map(block => ({
      id: block.id,
      title: block.child_page.title
    }));
}

/**
 * Check which docs need updating
 */
async function checkDocsNeedUpdate() {
  console.log('🔍 Checking which documentation needs updates...\n');

  const docPages = await getDocPages();
  const updatesNeeded = [];

  // Load last sync times
  const syncStatePath = path.join(process.cwd(), '.doc-sync-state.json');
  let syncState = {};
  if (fs.existsSync(syncStatePath)) {
    syncState = JSON.parse(fs.readFileSync(syncStatePath, 'utf-8'));
  }

  for (const docConfig of Object.entries(DOC_SYNC_CONFIG)) {
    const [docTitle, config] = docConfig;
    const lastSync = syncState[docTitle]?.lastSync || null;

    // Check if any source files have changed
    const changedFiles = [];
    for (const sourceFile of config.sourceFiles) {
      if (await hasFileChanged(sourceFile, lastSync)) {
        changedFiles.push(sourceFile);
      }
    }

    if (changedFiles.length > 0) {
      updatesNeeded.push({
        docTitle,
        changedFiles,
        lastSync
      });
    }
  }

  return updatesNeeded;
}

/**
 * Generate sync report
 */
function generateSyncReport(updatesNeeded) {
  if (updatesNeeded.length === 0) {
    return '✅ All documentation is up to date!';
  }

  let report = `📊 Documentation Update Report\n\n`;
  report += `${updatesNeeded.length} documentation section(s) need updates:\n\n`;

  for (const update of updatesNeeded) {
    report += `📄 ${update.docTitle}\n`;
    report += `   Changed files: ${update.changedFiles.length}\n`;
    report += `   Last synced: ${update.lastSync ? new Date(update.lastSync).toLocaleString() : 'Never'}\n\n`;
  }

  return report;
}

/**
 * Save sync state
 */
function saveSyncState() {
  const syncStatePath = path.join(process.cwd(), '.doc-sync-state.json');
  const syncState = {};

  for (const [docTitle, config] of Object.entries(DOC_SYNC_CONFIG)) {
    syncState[docTitle] = {
      lastSync: Date.now()
    };
  }

  fs.writeFileSync(syncStatePath, JSON.stringify(syncState, null, 2));
}

/**
 * Main check function
 */
async function main() {
  try {
    const updatesNeeded = await checkDocsNeedUpdate();

    console.log(generateSyncReport(updatesNeeded));

    if (updatesNeeded.length > 0) {
      console.log('💡 To update documentation:');
      console.log('   1. Review source code changes');
      console.log('   2. Update documentation content');
      console.log('   3. Run: node scripts/update-docs.js <doc-title>');
      console.log('\n   Or mark as synced without updating:');
      console.log('      node scripts/create-docs-sync.js --mark-synced');
    }

  } catch (error) {
    console.error('❌ Error checking documentation:', error.message);
    process.exit(1);
  }
}

// Allow command line arguments
const args = process.argv.slice(2);

if (args.includes('--mark-synced')) {
  // Mark all as synced without updating
  console.log('📝 Marking all documentation as synced...');
  saveSyncState();
  console.log('✅ Done. Next check will only detect new changes.');
} else if (args.includes('--reset')) {
  // Reset sync state (force full recheck)
  console.log('🔄 Resetting sync state...');
  const syncStatePath = path.join(process.cwd(), '.doc-sync-state.json');
  if (fs.existsSync(syncStatePath)) {
    fs.unlinkSync(syncStatePath);
  }
  console.log('✅ Done. Next check will review all files.');
} else {
  main().catch(console.error);
}
