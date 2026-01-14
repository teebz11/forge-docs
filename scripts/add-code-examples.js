const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude');
require('dotenv').config({ path: path.join(globalEnvPath, '.env') });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

const CODE_EXAMPLES = {
  'Algorithms': [
    { lang: 'typescript', code: '// Loop detection\nconst LOOP_MARKERS = {\n  micro: ["iterate", "refine"],\n  macro: ["implement", "create"]\n};' }
  ],
  'Configuration': [
    { lang: 'bash', code: 'NOTION_API_KEY=your_key\nNOTION_PARENT_PAGE_ID=your_page_id' }
  ],
  'Troubleshooting': [
    { lang: 'bash', code: 'claude plugin install forge-enforcer@forge-marketplace' }
  ],
  'Performance Optimization': [
    { lang: 'typescript', code: 'const config = {\n  maxMicroIterations: 3,\n  observerCheckInterval: 2000\n};' }
  ],
  'Security Considerations': [
    { lang: 'typescript', code: 'const DANGEROUS_PATTERNS = [\n  /fs\\.unlink/,\n  /fetch\\(/,\n  /exec\\(/\n];' }
  ],
  'Testing Strategy': [
    { lang: 'bash', code: 'bun test\nbun test --coverage\nbun test --watch' }
  ],
  'Version History': [
    { lang: 'bash', code: '# Install v2.0.0\nclaude plugin install forge-enforcer@forge-marketplace' }
  ],
  'FORGE ENFORCER Documentation': [
    { lang: 'bash', code: '# Build commands\ncd C:\\Users\\Tibz\\forge-marketplace\\plugins\\forge-enforcer\nbun run build && bun test' }
  ]
};

async function main() {
  console.log('Adding code examples to pages...\n');

  const response = await notion.blocks.children.list({
    block_id: PARENT_PAGE_ID,
    page_size: 100
  });

  const docPages = response.results.filter(b => b.type === 'child_page');

  for (const page of docPages) {
    const title = page.child_page.title;

    if (CODE_EXAMPLES[title]) {
      console.log(`Adding code to: ${title}`);

      for (const example of CODE_EXAMPLES[title]) {
        await notion.blocks.children.append({
          block_id: page.id,
          children: [{
            object: 'block',
            type: 'code',
            code: {
              rich_text: [{ type: 'text', text: { content: example.code } }],
              language: example.lang
            }
          }]
        });
      }

      console.log('  Done\n');
    }
  }

  console.log('✅ Code examples added!');
}

main().catch(console.error);
