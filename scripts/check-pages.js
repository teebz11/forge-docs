const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

async function main() {
  const pages = await notion.blocks.children.list({
    block_id: process.env.NOTION_PARENT_PAGE_ID,
    page_size: 100
  });

  const childPages = pages.results.filter(b => b.type === 'child_page');
  
  console.log('Current pages in Notion:\n');
  childPages.forEach(page => {
    console.log(`- ${page.child_page.title}`);
  });
}

main().catch(console.error);
