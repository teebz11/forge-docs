#!/usr/bin/env node

const { Client } = require('@notionhq/client');
const fs = require('fs');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

// Read existing docs
const docsDir = path.join(__dirname, '..', 'docs', 'forge-core');
const existingDocs = {};

fs.readdirSync(docsDir).filter(f => f.endsWith('.md')).forEach(file => {
  const filePath = path.join(docsDir, file);
  existingDocs[file] = fs.readFileSync(filePath, 'utf-8');
});

console.log(`📚 Loaded ${Object.keys(existingDocs).length} documentation files`);

// Get all pages
async function getAllPages(parentId) {
  const pages = [];
  let hasMore = true;
  let startCursor = undefined;

  while (hasMore) {
    const response = await notion.blocks.children.list({
      block_id: parentId,
      start_cursor: startCursor,
      page_size: 100,
    });

    pages.push(...response.results.filter(b => b.type === 'child_page'));
    hasMore = response.has_more;
    startCursor = response.next_cursor;
  }

  return pages;
}

// Convert markdown to Notion blocks
function markdownToBlocks(markdown) {
  const blocks = [];
  const lines = markdown.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('---')) {
      i++;
      while (i < lines.length && !lines[i].startsWith('---')) i++;
      i++;
      continue;
    }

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
      
      const codeBlocks = createCodeBlocks(code.trim(), lang);
      blocks.push(...codeBlocks);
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
  const MAX_LENGTH = 1900;
  const blocks = [];

  if (code.length <= MAX_LENGTH) {
    return [{ type: 'code', code: { rich_text: [{ type: 'text', text: { content: code } }], language: validLang } }];
  }

  const lines = code.split('\n');
  let currentChunk = '';
  
  for (const line of lines) {
    if ((currentChunk + line).length > MAX_LENGTH && currentChunk) {
      blocks.push({ type: 'code', code: { rich_text: [{ type: 'text', text: { content: currentChunk.trim() } }], language: validLang } });
      currentChunk = line + '\n';
    } else {
      currentChunk += line + '\n';
    }
  }
  
  if (currentChunk.trim()) {
    blocks.push({ type: 'code', code: { rich_text: [{ type: 'text', text: { content: currentChunk.trim() } }], language: validLang } });
  }

  return blocks;
}

async function updatePage(pageId, content) {
  try {
    // Clear existing
    const existing = await notion.blocks.children.list({ block_id: pageId, page_size: 100 });
    
    for (let i = existing.results.length - 1; i >= 0; i--) {
      try {
        await notion.blocks.delete({ block_id: existing.results[i].id });
      } catch (e) {}
    }

    // Add new content
    const blocks = markdownToBlocks(content);
    const batches = [];
    for (let i = 0; i < blocks.length; i += 100) {
      batches.push(blocks.slice(i, i + 100));
    }

    await notion.blocks.children.append({
      block_id: pageId,
      children: batches[0]
    });

    for (let i = 1; i < batches.length; i++) {
      await notion.blocks.children.append({
        block_id: pageId,
        children: batches[i]
      });
    }

    console.log(`   ✅ Added ${blocks.length} blocks`);
  } catch (error) {
    console.error(`   ❌ Error: ${error.message}`);
  }
}

async function main() {
  console.log('📝 Updating all pages with full content...\n');

  const pages = await getAllPages(PARENT_PAGE_ID);
  
  // Map content
  const contentMap = {
    'Getting Started': existingDocs['README.md'],
    'Architecture Overview': existingDocs['architecture.md'],
    'Core Concepts': existingDocs['loop-system.md'],
    'Component Specifications': existingDocs['agents.md'],
    'Workflows': existingDocs['trigger-system.md'],
    'Communication Protocols': existingDocs['hooks.md'],
    'Data Flows': existingDocs['memory-architecture.md'],
    'Scope and Boundaries': existingDocs['xml-storage.md'],
    'Integration Guide': existingDocs['forge-v2-integration.md'] + '\n\n' + existingDocs['genesis-integration.md'],
    'Project Handoff': existingDocs['HANDOFF.md'],
  };

  for (const page of pages) {
    const title = page.child_page?.title;
    if (!title) continue;

    const content = contentMap[title];
    if (!content) {
      console.log(`⏭️  Skipping: ${title} (no content mapped)`);
      continue;
    }

    console.log(`📄 Updating: ${title}`);
    await updatePage(page.id, content);
    console.log('');
  }

  console.log('✅ All pages updated!');
  console.log(`📖 View: https://notion.so/${PARENT_PAGE_ID.replace(/-/g, '')}`);
}

main().catch(console.error);
