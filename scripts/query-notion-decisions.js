const { Client } = require('@notionhq/client');
require('dotenv').config({ path: require('path').join(require('os').homedir(), '.claude', '.env') });
const notion = new Client({ auth: process.env.NOTION_API_KEY });

(async () => {
  const response = await notion.databases.query({
    database_id: process.env.NOTION_DECISIONS_DATABASE_ID
  });

  console.log('📊 Decisions in Notion database:');
  console.log('   Total:', response.results.length);

  response.results.forEach(page => {
    const id = page.properties['ID'].title[0]?.plain_text;
    const subject = page.properties['Subject']?.rich_text[0]?.plain_text;
    const type = page.properties['Type']?.select?.name;
    console.log(`   - ${id?.substring(0, 8)}... | ${type} | ${subject}`);
  });
})();
