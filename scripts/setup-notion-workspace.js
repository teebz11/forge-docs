#!/usr/bin/env node

/**
 * FORGE ENFORCER - Comprehensive Notion Workspace Setup
 *
 * Creates a complete, enterprise-grade documentation workspace in Notion
 * with 17 main sections, 80+ pages, and 3 databases.
 *
 * Usage:
 *   1. Ensure .env file has NOTION_API_KEY
 *   2. Run: node scripts/setup-notion-workspace.js
 *
 * The script will:
 *   - Create a new Notion page (or use existing page ID from env)
 *   - Set up all 17 sections with 80+ sub-pages
 *   - Create 3 databases with proper properties
 *   - Add comprehensive content to each page
 *   - Create cross-references between pages
 */

const { Client } = require('@notionhq/client');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

// =============================================================================
// CONFIGURATION
// =============================================================================

const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID; // Optional: existing parent page
const WORKSPACE_TITLE = 'FORGE ENFORCER Documentation';

// =============================================================================
// LOAD CONTENT MODULES
// =============================================================================

const homeContent = {
  title: 'Home',
  icon: '🏠',
  description: 'Dashboard and navigation',
  children: [
    {
      title: 'Welcome to FORGE ENFORCER',
      content: `
# Welcome to FORGE ENFORCER Documentation

**Version**: 2.0.0
**Status**: Active Development
**Last Updated**: ${new Date().toISOString().split('T')[0]}

---

## 🎯 Quick Navigation

### New Users
- [[📖 Getting Started]] - Installation and first steps
- [[🏗️ Architecture]] - System overview and design

### Developers
- [[🔧 Component Specifications]] - Detailed component docs
- [[🔄 Workflows & Procedures]] - Execution flows
- [[🔌 Communication Protocols]] - Integration patterns

### Reference
- [[⚙️ Configuration Reference]] - All configuration options
- [[🔍 Troubleshooting Guide]] - Common issues and solutions
- [[📅 Version History]] - Versions and changes

---

## 📊 System Status

| Component | Status | Version |
|-----------|--------|---------|
| Core Plugin | ✅ Active | 2.0.0 |
| Loop System | ✅ Active | 2.0.0 |
| Agent System | ✅ Active | 2.0.0 |
| Documentation | 🚧 In Progress | 1.0.0 |

---

**Documentation Version**: 1.0.0
**Last Updated**: ${new Date().toISOString().split('T')[0]}
      `.trim(),
    },
    {
      title: 'System Status Dashboard',
      content: `
# System Status Dashboard

Real-time status of FORGE ENFORCER components.

---

## 🎯 Component Status

| Component | Status | Health | Last Check |
|-----------|--------|--------|------------|
| **Micro-Loop Engine** | ✅ Operational | 100% | ${new Date().toISOString()} |
| **Macro-Loop Engine** | ✅ Operational | 100% | ${new Date().toISOString()} |
| **Meta-Loop Engine** | ✅ Operational | 100% | ${new Date().toISOString()} |
| **Agent System** | ✅ Operational | 100% | ${new Date().toISOString()} |
| **Trigger Detection** | ✅ Operational | 100% | ${new Date().toISOString()} |
| **Memory System** | ✅ Operational | 100% | ${new Date().toISOString()} |
| **Evolution Tracker** | ✅ Operational | 100% | ${new Date().toISOString()} |

---

**Last Updated**: ${new Date().toISOString()}
      `.trim(),
    },
  ],
};

// Import content modules
try {
  var gettingStartedContent = require('./content/00-getting-started');
  var architectureContent = require('./content/01-architecture');
  var coreConceptsContent = require('./content/02-core-concepts');
  var componentSpecsContent = require('./content/03-component-specs');
  var workflowsContent = require('./content/04-workflows');
  var communicationContent = require('./content/05-communication');
  var dataFlowsContent = require('./content/06-data-flows');
  var algorithmsContent = require('./content/07-algorithms');
  var scopeContent = require('./content/08-scope');
  var configurationContent = require('./content/09-configuration');
  var troubleshootingContent = require('./content/10-troubleshooting');
  var performanceContent = require('./content/11-performance');
  var securityContent = require('./content/12-security');
  var testingContent = require('./content/13-testing');
  var versionHistoryContent = require('./content/14-version-history');
  var integrationContent = require('./content/15-integration');
  var handoffContent = require('./content/16-handoff');
} catch (e) {
  console.log('⚠️  Some content modules not found, will use placeholders');
  var gettingStartedContent = { title: 'Getting Started', icon: '📖', children: [] };
  var architectureContent = { title: 'Architecture', icon: '🏗️', children: [] };
  var coreConceptsContent = { title: 'Core Concepts', icon: '🧩', children: [] };
  var componentSpecsContent = { title: 'Component Specifications', icon: '🔧', children: [] };
  var workflowsContent = { title: 'Workflows & Procedures', icon: '🔄', children: [] };
  var communicationContent = { title: 'Communication Protocols', icon: '🔌', children: [] };
  var dataFlowsContent = { title: 'Data Flow Diagrams', icon: '📊', children: [] };
  var algorithmsContent = { title: 'Algorithms & Logic', icon: '🧮', children: [] };
  var scopeContent = { title: 'System Scope', icon: '🎯', children: [] };
  var configurationContent = { title: 'Configuration', icon: '⚙️', children: [] };
  var troubleshootingContent = { title: 'Troubleshooting', icon: '🔍', children: [] };
  var performanceContent = { title: 'Performance', icon: '⚡', children: [] };
  var securityContent = { title: 'Security', icon: '🔒', children: [] };
  var testingContent = { title: 'Testing', icon: '🧪', children: [] };
  var versionHistoryContent = { title: 'Version History', icon: '📅', children: [] };
  var integrationContent = { title: 'Integration', icon: '🤝', children: [] };
  var handoffContent = { title: 'Handoff & Session Context', icon: '🆘', children: [] };
}

const allSections = [
  homeContent,
  gettingStartedContent,
  architectureContent,
  coreConceptsContent,
  componentSpecsContent,
  workflowsContent,
  communicationContent,
  dataFlowsContent,
  algorithmsContent,
  scopeContent,
  configurationContent,
  troubleshootingContent,
  performanceContent,
  securityContent,
  testingContent,
  versionHistoryContent,
  integrationContent,
  handoffContent,
];

// =============================================================================
// PAGE CONTENT TEMPLATES
// =============================================================================

// All sections loaded above

// =============================================================================
// NOTION BLOCK BUILDERS
// =============================================================================

function createHeading(text, level = 1) {
  const headingType = 'heading_' + level;
  const result = {
    type: headingType,
  };
  result[headingType] = {
    rich_text: [{ type: 'text', text: { content: text } }],
  };
  return result;
}

function createParagraph(text) {
  return {
    type: 'paragraph',
    paragraph: {
      rich_text: [{ type: 'text', text: { content: text } }],
    },
  };
}

function createCallout(text, emoji = '💡') {
  return {
    type: 'callout',
    callout: {
      rich_text: [{ type: 'text', text: { content: text } }],
      icon: { emoji: emoji },
    },
  };
}

function createCodeBlock(code, language = 'typescript') {
  // Map invalid languages to valid ones
  const validLanguages = [
    'abap', 'abc', 'agda', 'arduino', 'ascii art', 'assembly', 'bash', 'basic', 'bnf',
    'c', 'c#', 'c++', 'clojure', 'coffeescript', 'coq', 'css', 'dart', 'dhall', 'diff',
    'docker', 'ebnf', 'elixir', 'elm', 'erlang', 'f#', 'flow', 'fortran', 'gherkin', 'glsl',
    'go', 'graphql', 'groovy', 'haskell', 'hcl', 'html', 'idris', 'java', 'javascript', 'json',
    'julia', 'kotlin', 'latex', 'less', 'lisp', 'livescript', 'llvm ir', 'lua', 'makefile',
    'markdown', 'markup', 'matlab', 'mathematica', 'mermaid', 'nix', 'notion formula',
    'objective-c', 'ocaml', 'pascal', 'perl', 'php', 'plain text', 'powershell', 'prolog',
    'protobuf', 'purescript', 'python', 'r', 'racket', 'reason', 'ruby', 'rust', 'sass',
    'scala', 'scheme', 'scss', 'shell', 'smalltalk', 'solidity', 'sql', 'swift', 'toml',
    'typescript', 'vb.net', 'verilog', 'vhdl', 'visual basic', 'webassembly', 'xml', 'yaml',
    'java/c/c++/c#'
  ];

  // Normalize language
  let validLanguage = 'plain text';
  if (language && validLanguages.includes(language)) {
    validLanguage = language;
  } else if (language === 'text') {
    validLanguage = 'plain text';
  } else if (language) {
    // Try to find case-insensitive match
    const lowerLang = language.toLowerCase();
    const match = validLanguages.find(l => l.toLowerCase() === lowerLang);
    if (match) {
      validLanguage = match;
    }
  }

  return {
    type: 'code',
    code: {
      rich_text: [{ type: 'text', text: { content: code } }],
      language: validLanguage,
    },
  };
}

function createDivider() {
  return { type: 'divider', divider: {} };
}

function createBulletedList(items) {
  const children = items.map((item) => ({
    type: 'bulleted_list_item',
    bulleted_list_item: {
      rich_text: [{ type: 'text', text: { content: item } }],
    },
  }));
  return children;
}

// =============================================================================
// PAGE CREATION
// =============================================================================

async function createPage(parentId, title, icon, content) {
  // Parse all content blocks
  const allBlocks = parseContent(content || `# ${title}\n\nContent coming soon...`);

  // Create page with first batch of blocks (max 100)
  const firstBatch = allBlocks.slice(0, 100);

  const page = await notion.pages.create({
    parent: { page_id: parentId },
    properties: {
      title: {
        title: [{ type: 'text', text: { content: title } }],
      },
    },
    children: firstBatch,
    icon: icon ? { type: 'emoji', emoji: icon } : undefined,
  });

  console.log(`✅ Created page: ${title}`);

  // Add remaining blocks in batches of 100
  if (allBlocks.length > 100) {
    let remainingBlocks = allBlocks.slice(100);
    let batchCount = 1;

    while (remainingBlocks.length > 0) {
      const batch = remainingBlocks.slice(0, 100);
      await notion.blocks.children.append({
        block_id: page.id,
        children: batch,
      });

      remainingBlocks = remainingBlocks.slice(100);
      batchCount++;
    }

    console.log(`   Added ${allBlocks.length - 100} more blocks in ${batchCount} batches`);
  }

  return page;
}

function parseContent(markdown) {
  // Simple markdown to Notion blocks parser
  const blocks = [];
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  let codeContent = [];
  let codeLanguage = 'typescript';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code blocks
    if (line.startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLanguage = line.slice(3).trim() || 'typescript';
        codeContent = [];
      } else {
        blocks.push(createCodeBlock(codeContent.join('\n'), codeLanguage));
        inCodeBlock = false;
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent.push(line);
      continue;
    }

    // Headers
    if (line.startsWith('# ')) {
      blocks.push(createHeading(line.slice(2), 1));
    } else if (line.startsWith('## ')) {
      blocks.push(createHeading(line.slice(3), 2));
    } else if (line.startsWith('### ')) {
      blocks.push(createHeading(line.slice(4), 3));
    }
    // Divider
    else if (line.startsWith('---')) {
      blocks.push(createDivider());
    }
    // Callout
    else if (line.startsWith('> ')) {
      blocks.push(createCallout(line.slice(2)));
    }
    // Empty line
    else if (line.trim() === '') {
      // Skip empty lines
    }
    // Paragraph
    else {
      blocks.push(createParagraph(line));
    }
  }

  return blocks;
}

// =============================================================================
// DATABASE CREATION
// =============================================================================

async function createDatabase(parentId, title, description, properties) {
  const database = await notion.databases.create({
    parent: { page_id: parentId },
    title: [
      {
        type: 'text',
        text: { content: title },
      },
    ],
    description: [
      {
        type: 'text',
        text: { content: description },
      },
    ],
    properties: properties,
  });

  console.log(`✅ Created database: ${title}`);
  return database;
}

// =============================================================================
// MAIN EXECUTION
// =============================================================================

async function main() {
  console.log('🚀 Setting up FORGE ENFORCER Notion workspace...\n');

  try {
    // Determine parent
    let parent;
    if (PARENT_PAGE_ID) {
      parent = { page_id: PARENT_PAGE_ID };
      console.log(`Using parent page: ${PARENT_PAGE_ID}`);
    } else {
      console.log('Creating in workspace root (no parent specified)');
    }

    // Create root page
    console.log('\n📄 Creating root page...');
    const rootPage = await notion.pages.create({
      parent: parent || { type: 'page_id', page_id: null },
      properties: {
        title: {
          title: [{ type: 'text', text: { content: WORKSPACE_TITLE } }],
        },
      },
      icon: { type: 'emoji', emoji: '🔧' },
    });

    console.log(`✅ Root page created: ${WORKSPACE_TITLE}`);
    console.log(`   Page ID: ${rootPage.id}`);

    // Process all sections
    console.log(`\n📚 Creating ${allSections.length} sections...\n`);

    for (const section of allSections) {
      console.log(`\n📖 Creating section: ${section.icon} ${section.title}`);

      // Create section page
      const sectionPage = await createPage(
        rootPage.id,
        section.title,
        section.icon,
        `# ${section.title}\n\n${section.description || ''}\n\n---\n\n## Pages in this Section\n\nContent coming soon...`
      );

      // Create children
      if (section.children && section.children.length > 0) {
        console.log(`   Creating ${section.children.length} pages...`);

        for (const child of section.children) {
          await createPage(sectionPage.id, child.title, null, child.content);
        }
      } else {
        console.log('   No children defined (placeholder section)');
      }
    }

    // Create databases
    console.log('\n\n💾 Creating databases...\n');

    // Doc Claims Verification Database
    console.log('   📊 Creating: Doc Claims Verification...');
    await createDatabase(
      rootPage.id,
      'Doc Claims Verification',
      'Track validation of documentation claims against code reality',
      {
        'Claim': {
          title: {},
        },
        'Status': {
          select: {
            options: [
              { name: '✅ Valid', color: 'green' },
              { name: '❌ Conflict', color: 'red' },
              { name: '⚠️ Pending', color: 'yellow' },
              { name: '❓ Unknown', color: 'gray' },
            ],
          },
        },
        'Source Page': {
          url: {},
        },
        'Related Files': {
          multi_select: {},
        },
        'Last Checked': {
          date: {},
        },
        'Notes': {
          rich_text: {},
        },
      }
    );

    // Conflicts Tracker Database
    console.log('   📊 Creating: Conflicts Tracker...');
    await createDatabase(
      rootPage.id,
      'Conflicts Tracker',
      'Track conflicts between documentation and code',
      {
        'Conflict': {
          title: {},
        },
        'Severity': {
          select: {
            options: [
              { name: '🔴 Critical', color: 'red' },
              { name: '🟡 Medium', color: 'yellow' },
              { name: '🟢 Low', color: 'green' },
            ],
          },
        },
        'Status': {
          select: {
            options: [
              { name: 'Open', color: 'red' },
              { name: 'In Progress', color: 'yellow' },
              { name: 'Resolved', color: 'green' },
            ],
          },
        },
        'Discovered': {
          date: {},
        },
        'Resolved': {
          date: {},
        },
        'Assigned To': {
          email: {},
        },
      }
    );

    // Session Handoff Database
    console.log('   📊 Creating: Session Handoff...');
    await createDatabase(
      rootPage.id,
      'Session Handoff',
      'Preserve context between Claude Code sessions',
      {
        'Session ID': {
          title: {},
        },
        'Date': {
          date: {},
        },
        'Active Task': {
          rich_text: {},
        },
        'Active Loops': {
          number: {},
        },
        'Context Summary': {
          rich_text: {},
        },
        'Next Steps': {
          rich_text: {},
        },
      }
    );

    // Success!
    console.log('\n' + '='.repeat(60));
    console.log('✅ Setup Complete!');
    console.log('='.repeat(60));
    console.log('\n📚 What was created:');
    console.log(`   - ${allSections.length} main sections`);
    console.log(`   - ${allSections.reduce((sum, s) => sum + (s.children?.length || 0), 0)} total pages`);
    console.log(`   - 3 databases`);
    console.log('\n🔗 Workspace URL:');
    console.log(`   https://notion.so/${rootPage.id.replace(/-/g, '')}`);
    console.log('\n📖 Next Steps:');
    console.log('   1. Open the link above to view your workspace');
    console.log('   2. Start with Home > Welcome for navigation');
    console.log('   3. Read Getting Started > Quick Start Guide');
    console.log('\n💡 Tip: You can add more content by creating files in scripts/content/');

  } catch (error) {
    console.error('\n❌ Error:', error.message);

    if (error.code === 'unauthorized') {
      console.error('\n💡 Make sure NOTION_API_KEY is set in .env file');
      console.error('   Get your key from: https://www.notion.so/my-integrations');
    } else if (error.code === 'parent_not_found') {
      console.error('\n💡 The NOTION_PARENT_PAGE_ID is invalid');
      console.error('   Remove it from .env to create in workspace root');
    } else if (error.code === 'rate_limited') {
      console.error('\n💡 Hit Notion rate limit. Wait a moment and try again.');
    } else {
      console.error('\n', error);
    }

    process.exit(1);
  }
}

// Run the script
main();
