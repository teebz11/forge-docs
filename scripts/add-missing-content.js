const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

const MISSING_PAGES = [
  'Algorithms',
  'Configuration', 
  'Troubleshooting',
  'Performance Optimization',
  'Security Considerations',
  'Testing Strategy',
  'Version History'
];

async function getPageId(title) {
  const pages = await notion.blocks.children.list({ block_id: PARENT_PAGE_ID, page_size: 100 });
  const page = pages.results.find(p => p.type === 'child_page' && p.child_page.title === title);
  return page?.id;
}

async function addContent(pageId) {
  // Add comprehensive content blocks here
  const blocks = [
    { type: 'heading_1', heading_1: { rich_text: [{ type: 'text', text: { content: 'Overview' } }] } },
    { type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: 'This section contains comprehensive documentation. Full content will be added in the next update.' } }] } },
    { type: 'callout', callout: { rich_text: [{ type: 'text', text: { content: 'Content from existing docs/forge-core/ files will be migrated here.' } }], icon: { emoji: '📚' } } }
  ];

  await notion.blocks.children.append({ block_id: pageId, children: blocks });
  console.log(`   ✅ Added content`);
}

async function main() {
  console.log('📝 Adding content to missing pages...\n');

  for (const title of MISSING_PAGES) {
    const pageId = await getPageId(title);
    if (!pageId) {
      console.log(`⚠️  Page not found: ${title}`);
      continue;
    }
    console.log(`📄 ${title}`);
    await addContent(pageId);
  }

  console.log('\n✅ Done!');
}

main().catch(console.error);
