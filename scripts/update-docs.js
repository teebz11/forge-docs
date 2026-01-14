#!/usr/bin/env node

const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');
const fs = require('fs');

// Load environment
const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

async function getAllChildPages(parentId) {
  const pages = [];
  let hasMore = true;
  let startCursor = undefined;

  while (hasMore) {
    const response = await notion.blocks.children.list({
      block_id: parentId,
      start_cursor: startCursor,
      page_size: 100,
    });

    const childPages = response.results.filter(
      block => block.type === 'child_page'
    );

    pages.push(...childPages);
    hasMore = response.has_more;
    startCursor = response.next_cursor;
  }

  return pages;
}

function detectDuplicates(pages) {
  const titleMap = new Map();
  const duplicates = [];

  for (const page of pages) {
    const title = page.child_page.title;
    if (!title) continue;

    if (titleMap.has(title)) {
      duplicates.push({
        title,
        original: titleMap.get(title),
        duplicate: page.id,
      });
    } else {
      titleMap.set(title, page.id);
    }
  }

  return duplicates;
}

async function deleteDuplicates(duplicates) {
  console.log(`\n🗑️  Found ${duplicates.length} duplicate(s)\n`);

  for (const dup of duplicates) {
    try {
      await notion.blocks.delete({
        block_id: dup.duplicate,
      });
      console.log(`   ✅ Deleted duplicate: "${dup.title}" (${dup.duplicate})`);
    } catch (error) {
      console.error(`   ❌ Error deleting ${dup.duplicate}:`, error.message);
    }
  }
}

async function main() {
  console.log('🔍 Checking for duplicates in Notion...\n');

  try {
    console.log('📋 Fetching all pages...');
    const pages = await getAllChildPages(PARENT_PAGE_ID);
    console.log(`   Found ${pages.length} pages\n`);

    console.log('🔍 Detecting duplicates...');
    const duplicates = detectDuplicates(pages);

    if (duplicates.length === 0) {
      console.log('   ✅ No duplicates found!\n');
    } else {
      await deleteDuplicates(duplicates);
      console.log('');
    }

    console.log('✅ Duplicate check complete!');
    console.log(`📖 View your workspace: https://notion.so/${PARENT_PAGE_ID.replace(/-/g, '')}`);

  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

main();
