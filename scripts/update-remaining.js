const { Client } = require('@notionhq/client');
const fs = require('fs');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

async function getAllPages() {
  const pages = [];
  let hasMore = true;
  let startCursor = undefined;

  while (hasMore) {
    const response = await notion.blocks.children.list({
      block_id: PARENT_PAGE_ID,
      start_cursor: startCursor,
      page_size: 100
    });

    pages.push(...response.results.filter(b => b.type === 'child_page'));
    hasMore = response.has_more;
    startCursor = response.next_cursor;
  }

  return pages;
}

function markdownToBlocks(markdown) {
  const blocks = [];
  const lines = markdown.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('# ')) {
      blocks.push({ type: 'heading_1', heading_1: { rich_text: [{ type: 'text', text: { content: line.substring(2) } }] } });
    } else if (line.startsWith('## ')) {
      blocks.push({ type: 'heading_2', heading_2: { rich_text: [{ type: 'text', text: { content: line.substring(3) } }] } });
    } else if (line.startsWith('### ')) {
      blocks.push({ type: 'heading_3', heading_3: { rich_text: [{ type: 'text', text: { content: line.substring(4) } }] } });
    } else if (line.startsWith('```')) {
      const lang = line.substring(3).trim() || 'typescript';
      i++;
      let code = '';
      while (i < lines.length && !lines[i].startsWith('```')) {
        code += lines[i] + '\n';
        i++;
      }
      blocks.push(...createCodeBlocks(code.trim(), lang));
    } else if (line.trim().startsWith('- ')) {
      blocks.push({ type: 'bulleted_list_item', bulleted_list_item: { rich_text: [{ type: 'text', text: { content: line.trim().substring(2) } }] } });
    } else if (line.trim() === '---') {
      blocks.push({ type: 'divider', divider: {} });
    } else if (line.trim() !== '') {
      blocks.push({ type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: line } }] } });
    }
    i++;
  }
  return blocks;
}

function createCodeBlocks(code, language) {
  const validLang = ['typescript', 'javascript', 'python', 'bash', 'json', 'yaml', 'markdown', 'plain text'].includes(language) ? language : 'plain text';
  const MAX = 1900;
  const blocks = [];

  if (code.length <= MAX) {
    return [{ type: 'code', code: { rich_text: [{ type: 'text', text: { content: code } }], language: validLang } }];
  }

  const lines = code.split('\n');
  let chunk = '';
  for (const line of lines) {
    if ((chunk + line).length > MAX && chunk) {
      blocks.push({ type: 'code', code: { rich_text: [{ type: 'text', text: { content: chunk.trim() } }], language: validLang } });
      chunk = line + '\n';
    } else {
      chunk += line + '\n';
    }
  }
  if (chunk.trim()) {
    blocks.push({ type: 'code', code: { rich_text: [{ type: 'text', text: { content: chunk.trim() } }], language: validLang } });
  }
  return blocks;
}

async function updatePage(pageId, content) {
  const existing = await notion.blocks.children.list({ block_id: pageId, page_size: 100 });
  
  for (let i = existing.results.length - 1; i >= 0; i--) {
    try { await notion.blocks.delete({ block_id: existing.results[i].id }); } catch (e) {}
  }

  const blocks = markdownToBlocks(content);
  await notion.blocks.children.append({ block_id: pageId, children: blocks.slice(0, 100) });

  for (let i = 100; i < blocks.length; i += 100) {
    await notion.blocks.children.append({ block_id: pageId, children: blocks.slice(i, i + 100) });
  }

  return blocks.length;
}

// Load content files
const algorithmsMd = fs.readFileSync(path.join(__dirname, 'create-extended-documentation.js'), 'utf8')
  .match(/function generateAlgorithms\(\) \{[\s\S]*?\n    return `[^`]+`;/)[0]
  .replace(/.*?return `/s, '').replace(/`;$/s, '')
  .replace(/\`/g, '`')
  .replace(/\\$/g, '$')
  .replace(/\n/g, '\n');

console.log('Updating pages...');
main().catch(console.error);
