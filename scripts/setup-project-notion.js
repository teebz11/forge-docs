#!/usr/bin/env node

/**
 * FORGE ENFORCER - Project-Specific Notion Setup
 *
 * Interactive script to configure Notion workspace for a new project
 * or use existing workspace.
 *
 * Usage: node scripts/setup-project-notion.js
 */

const readline = require('readline');
const { Client } = require('@notionhq/client');
const os = require('os');
const path = require('path');

// Try to load from global Claude config first
const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
if (require('fs').existsSync(globalEnvPath)) {
  require('dotenv').config({ path: globalEnvPath });
} else {
  // Fallback to project-local .claude/.env
  require('dotenv').config({ path: require('path').join(__dirname, '..', '.claude', '.env') });
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

function createProjectEnv(parentPageId) {
  const envContent = `# Project-Specific Notion Configuration
# Generated: ${new Date().toISOString()}

# Notion Parent Page for this project's documentation
NOTION_PARENT_PAGE_ID=${parentPageId}

# Project Name (optional, for reference)
PROJECT_NAME=${process.env.PWD.split(/[/\\]/).pop()}
`;

  const projectEnvPath = require('path').join(process.env.PWD || '.', '.claude-project.env');
  require('fs').writeFileSync(projectEnvPath, envContent);

  console.log(`\n✅ Created .claude-project.env in: ${process.env.PWD || '.'}`);
  console.log(`   This file is loaded automatically by MCP servers.`);
}

async function testNotionAccess(apiKey) {
  console.log('\n🔍 Testing Notion API access...');
  const notion = new Client({ auth: apiKey });

  try {
    const user = await notion.users.me();
    console.log(`✅ Notion API access confirmed!`);
    console.log(`   Logged in as: ${user.name || 'Unknown'}`);
    return true;
  } catch (error) {
    console.error(`❌ Notion API access failed: ${error.message}`);
    return false;
  }
}

async function listAvailableWorkspaces(notion) {
  console.log('\n📚 Fetching your Notion workspaces...\n');

  try {
    const search = await notion.search({
      filter: {
        value: "workspace",
        property: "object"
      }
    });

    const workspaces = search.results
      .filter(r => r.object === "page")
      .slice(0, 10); // Limit to 10 results

    if (workspaces.length === 0) {
      console.log("⚠️  No existing workspaces found (or they're not shared with the integration).");
      return [];
    }

    console.log("Found existing workspaces:");
    workspaces.forEach((ws, index) => {
      console.log(`   ${index + 1}. ${ws.properties.title.title[0].plain_text}`);
      console.log(`      ID: ${ws.id}`);
      console.log(`      URL: https://notion.so/${ws.id.replace(/-/g, '')}`);
      console.log('');
    });

    return workspaces;
  } catch (error) {
    console.log("⚠️  Could not fetch workspaces (might need integration access)");
    return [];
  }
}

async function createNewWorkspace(notion, workspaceName) {
  console.log(`\n🆕 Creating new Notion workspace: ${workspaceName}`);

  try {
    const workspace = await notion.pages.create({
      parent: { type: 'workspace', workspace: true },
      properties: {
        title: {
          title: [{ type: 'text', text: { content: workspaceName } }]
        }
      },
      icon: { type: 'emoji', emoji: '📚' },
      children: [
        {
          object: 'block',
          type: 'callout',
          callout: {
            rich_text: [{ type: 'text', text: { content: `Documentation workspace for ${workspaceName}` } }],
            icon: { emoji: '💡' }
          }
        }
      ]
    });

    console.log(`✅ Workspace created!`);
    console.log(`   URL: https://notion.so/${workspace.id.replace(/-/g, '')}`);
    return workspace.id;
  } catch (error) {
    console.error(`❌ Failed to create workspace: ${error.message}`);
    throw error;
  }
}

// =============================================================================
// MAIN FLOW
// =============================================================================

async function main() {
  console.log('🔧 FORGE ENFORCER - Project Notion Setup\n');
  console.log('This script will configure Notion integration for your project.\n');

  const apiKey = process.env.NOTION_API_KEY;

  if (!apiKey) {
    console.error('❌ NOTION_API_KEY not found in ~/.claude/.env');
    console.log('\n💡 Steps to fix:');
    console.log('   1. Go to: https://www.notion.so/my-integrations');
    console.log('   2. Create or open your integration');
    console.log('   3. Copy the "Internal Integration Token"');
    console.log('   4. Add to ~/.claude/.env:');
    console.log('      NOTION_API_KEY=ntn_your_token_here');
    process.exit(1);
  }

  // Test Notion access
  const accessOk = await testNotionAccess(apiKey);
  if (!accessOk) {
    process.exit(1);
  }

  const notion = new Client({ auth: apiKey });

  // Ask user what they want to do
  console.log('\n🎯 What would you like to do?\n');
  console.log('   1. Use existing Notion page/workspace');
  console.log('   2. Create new workspace');
  console.log('');

  const choice = await question('Enter your choice (1 or 2): ');

  let parentPageId;

  if (choice === '1') {
    // Use existing
    console.log('\n📚 Option 1: Use existing Notion page\n');
    console.log('Choose from:');

    const existingWs = await listAvailableWorkspaces(notion);

    const useExisting = await question('\nUse one of these workspaces? (y/n): ');

    if (useExisting.toLowerCase() === 'y' && existingWs.length > 0) {
      const wsIndex = await question('Enter workspace number (1-10): ');
      const selectedWs = existingWs[parseInt(wsIndex) - 1];
      parentPageId = selectedWs.id;
      console.log(`\n✅ Selected: ${selectedWs.properties.title.title[0].plain_text}`);
    } else {
      // Manual entry
      console.log('\n📝 Manually enter Notion page ID:');
      console.log('   1. Open your Notion page');
      console.log('   2. Copy the ID from the URL');
      console.log('   3. URL format: https://notion.so/PAGE_ID_WITHOUT_DASHES');
      console.log('');

      parentPageId = await question('Enter the page ID: ');
      parentPageId = parentPageId.replace(/-/g, ''); // Remove dashes if present
    }

  } else if (choice === '2') {
    // Create new
    console.log('\n🆕 Option 2: Create new workspace\n');

    const projectName = process.env.PWD.split(/[/\\]/).pop() || 'My Project';
    const defaultName = `📚 ${projectName} Documentation`;

    const workspaceName = await question(`Workspace name (default: "${defaultName}"): `) || defaultName;

    parentPageId = await createNewWorkspace(notion, workspaceName);

  } else {
    console.log('❌ Invalid choice. Exiting.');
    process.exit(1);
  }

  // Confirm
  console.log('\n📋 Configuration Summary:');
  console.log(`   Parent Page ID: ${parentPageId}`);
  console.log(`   Project: ${process.env.PWD || '.'}`);
  console.log('');

  const confirm = await question('Create project configuration? (y/n): ');

  if (confirm.toLowerCase() === 'y') {
    createProjectEnv(parentPageId);
    console.log('\n✅ Setup complete!');
    console.log('\n📖 Next steps:');
    console.log('   1. Restart Claude Code (if needed)');
    console.log('   2. MCP servers will now use this Notion workspace');
    console.log('   3. Run: npm run setup (to create full documentation structure)');
  } else {
    console.log('\n❌ Cancelled.');
  }

  rl.close();
}

// =============================================================================
// ERROR HANDLING
// =============================================================================

process.on('uncaughtException', (error) => {
  console.error('\n❌ Error:', error.message);
  rl.close();
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log('\n\n👋 Setup cancelled.');
  rl.close();
  process.exit(0);
});

// Run the script
main();
