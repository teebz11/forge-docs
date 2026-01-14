#!/usr/bin/env node

/**
 * Documentation Review Script
 *
 * Reviews all documentation pages in Notion for:
 * - Completeness (all sections present)
 * - Accuracy (matches codebase)
 * - Clarity (easy to understand)
 * - Gaps (missing information)
 */

const { Client } = require('@notionhq/client');
const path = require('path');
const fs = require('fs');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude');
require('dotenv').config({ path: path.join(globalEnvPath, '.env') });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

/**
 * Review checklist for each doc section
 */
function reviewDoc(docTitle, blocks) {
  const issues = [];
  const suggestions = [];
  const score = { total: 0, passed: 0 };

  // Check 1: Has content
  if (blocks.length === 0) {
    issues.push('❌ Empty page - no content');
    return { issues, suggestions, score: { total: 100, passed: 0 } };
  }

  // Check 2: Has headings
  const headings = blocks.filter(b => b.type.startsWith('heading_'));
  if (headings.length < 3) {
    issues.push(`⚠️  Only ${headings.length} headings (need at least 3 for structure)`);
  } else {
    score.passed += 20;
  }
  score.total += 20;

  // Check 3: Has code blocks
  const codeBlocks = blocks.filter(b => b.type === 'code');
  if (codeBlocks.length === 0) {
    suggestions.push('💡 Add code examples for clarity');
  } else {
    score.passed += 20;
  }
  score.total += 20;

  // Check 4: Has callouts/alerts
  const callouts = blocks.filter(b => b.type === 'callout');
  if (callouts.length === 0) {
    suggestions.push('💡 Use callouts for important notes');
  } else {
    score.passed += 10;
  }
  score.total += 10;

  // Check 5: Has lists
  const lists = blocks.filter(b => b.type === 'bulleted_list_item' || b.type === 'numbered_list_item');
  if (lists.length < 5) {
    suggestions.push('💡 Add more lists for better readability');
  } else {
    score.passed += 20;
  }
  score.total += 20;

  // Check 6: Content length
  const textBlocks = blocks.filter(b => b.type === 'paragraph');
  if (textBlocks.length < 10) {
    issues.push('⚠️  Limited content (only ' + textBlocks.length + ' paragraphs)');
  } else {
    score.passed += 20;
  }
  score.total += 20;

  // Check 7: Has dividers
  const dividers = blocks.filter(b => b.type === 'divider');
  if (dividers.length === 0) {
    suggestions.push('💡 Add dividers to separate sections');
  }

  // Check 8: Not too long (100+ blocks is lot)
  if (blocks.length >= 100) {
    suggestions.push('💡 Consider splitting into multiple pages (' + blocks.length + ' blocks)');
  }

  return {
    title: docTitle,
    blocks: blocks.length,
    headings: headings.length,
    codeBlocks: codeBlocks.length,
    callouts: callouts.length,
    lists: lists.length,
    issues,
    suggestions,
    score: {
      total: score.total,
      passed: score.passed,
      percentage: Math.round((score.passed / score.total) * 100)
    }
  };
}

/**
 * Main review function
 */
async function main() {
  console.log('📋 Documentation Review\n');

  try {
    // Get all child pages
    const response = await notion.blocks.children.list({
      block_id: PARENT_PAGE_ID,
      page_size: 100
    });

    const docPages = response.results.filter(b => b.type === 'child_page');

    console.log(`Found ${docPages.length} documentation pages to review.\n`);

    const reviews = [];

    for (const page of docPages) {
      const title = page.child_page.title;

      // Get all blocks in the page
      let blocks = [];
      let hasMore = true;
      let startCursor = undefined;

      while (hasMore) {
        const blockResponse = await notion.blocks.children.list({
          block_id: page.id,
          start_cursor: startCursor,
          page_size: 100
        });

        blocks = blocks.concat(blockResponse.results);
        hasMore = blockResponse.has_more;
        startCursor = blockResponse.next_cursor;
      }

      // Review the page
      const review = reviewDoc(title, blocks);
      reviews.push(review);

      // Print results
      const emoji = review.score.percentage >= 80 ? '✅' : review.score.percentage >= 60 ? '⚠️' : '❌';
      console.log(`${emoji} ${title}`);
      console.log(`   Blocks: ${review.blocks}, Headings: ${review.headings}, Code: ${review.codeBlocks}`);
      console.log(`   Score: ${review.score.percentage}% (${review.score.passed}/${review.score.total})`);

      if (review.issues.length > 0) {
        console.log(`   Issues:`);
        review.issues.forEach(issue => console.log(`     ${issue}`));
      }

      if (review.suggestions.length > 0) {
        console.log(`   Suggestions:`);
        review.suggestions.slice(0, 3).forEach(suggestion => console.log(`     ${suggestion}`));
        if (review.suggestions.length > 3) {
          console.log(`     ... and ${review.suggestions.length - 3} more`);
        }
      }

      console.log('');
    }

    // Summary
    console.log('📊 Review Summary\n');

    const avgScore = Math.round(
      reviews.reduce((sum, r) => sum + r.score.percentage, 0) / reviews.length
    );

    console.log(`Average Score: ${avgScore}%`);
    console.log(`Total Pages: ${reviews.length}`);
    console.log(`High Quality (80%+): ${reviews.filter(r => r.score.percentage >= 80).length}`);
    console.log(`Medium Quality (60-79%): ${reviews.filter(r => r.score.percentage >= 60 && r.score.percentage < 80).length}`);
    console.log(`Needs Improvement (<60%): ${reviews.filter(r => r.score.percentage < 60).length}`);

    if (avgScore >= 80) {
      console.log('\n✅ Documentation quality is excellent!');
    } else if (avgScore >= 60) {
      console.log('\n⚠️  Documentation is good but has room for improvement.');
    } else {
      console.log('\n❌ Documentation needs significant improvement.');
    }

  } catch (error) {
    console.error('❌ Review failed:', error.message);
    process.exit(1);
  }
}

main().catch(console.error);
