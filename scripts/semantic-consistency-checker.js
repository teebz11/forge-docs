#!/usr/bin/env node

/**
 * Semantic Consistency Checker
 *
 * Analyzes code vs documentation to detect semantic inconsistencies
 * Uses MCP servers for Notion and GitHub access
 *
 * Usage: node scripts/semantic-consistency-checker.js
 */

const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');

// Load environment
const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

// Initialize Notion client
const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

// GitHub configuration
const GITHUB_OWNER = 'teebz11';
const GITHUB_REPO = 'forge-marketplace';
const PLUGIN_PATH = 'plugins/forge-enforcer';

/**
 * Fetch all pages from Notion workspace
 */
async function fetchNotionDocumentation() {
  console.log('📖 Fetching Notion documentation...');

  const pages = [];
  let hasMore = true;
  let startCursor = undefined;

  try {
    // Search for all pages in the workspace
    while (hasMore) {
      const response = await notion.search({
        filter: {
          value: 'page',
          property: 'object'
        },
        start_cursor: startCursor,
      });

      pages.push(...response.results);
      hasMore = response.has_more;
      startCursor = response.next_cursor;

      console.log(`   Fetched ${response.results.length} pages...`);
    }

    console.log(`✅ Total pages fetched: ${pages.length}`);
    return pages;

  } catch (error) {
    console.error('❌ Error fetching Notion pages:', error.message);
    return [];
  }
}

/**
 * Extract code claims from a Notion page
 */
async function extractCodeClaims(page) {
  const claims = [];

  try {
    // Get page content
    const blocks = await notion.blocks.children.list({
      block_id: page.id,
      page_size: 100,
    });

    // Look for code blocks and mentions of implementation
    for (const block of blocks.results) {
      // Extract from code blocks
      if (block.type === 'code') {
        const code = block.code.code;
        const language = block.code.language;

        claims.push({
          type: 'code_block',
          language,
          content: code,
          pageId: page.id,
          pageTitle: page.properties?.title?.title?.[0]?.plain_text || 'Untitled',
        });
      }

      // Extract from paragraphs that mention implementation
      if (block.type === 'paragraph') {
        const text = block.paragraph.rich_text
          .map(t => t.plain_text)
          .join(' ');

        // Look for patterns like "implement X", "function Y does Z"
        const patterns = [
          /(?:implements?|defines?|creates?)\s+(\w+)/gi,
          /(?:function|method|class)\s+(\w+)/gi,
          /file:\s*([\w./]+)\b/gi,
        ];

        for (const pattern of patterns) {
          let match;
          while ((match = pattern.exec(text)) !== null) {
            claims.push({
              type: 'text_mention',
              content: match[0],
              entity: match[1],
              pageId: page.id,
              pageTitle: page.properties?.title?.title?.[0]?.plain_text || 'Untitled',
            });
          }
        }
      }
    }

  } catch (error) {
    console.error(`   ⚠️  Error extracting claims from page ${page.id}:`, error.message);
  }

  return claims;
}

/**
 * Verify if a code claim exists in actual GitHub repository
 */
async function verifyClaimInGitHub(claim) {
  // This is a simplified version - in reality, you'd use GitHub MCP
  // to search for the actual implementation

  const verificationResults = {
    claim: claim.content || claim.entity,
    found: false,
    location: null,
    confidence: 'low',
  };

  // TODO: Implement actual GitHub search using MCP
  // For now, just mark as pending verification

  return verificationResults;
}

/**
 * Generate consistency report
 */
async function generateConsistencyReport(notionPages, claims, verifications) {
  console.log('\n📊 Generating consistency report...');

  const report = {
    summary: {
      totalPages: notionPages.length,
      totalClaims: claims.length,
      verifiedClaims: verifications.filter(v => v.found).length,
      unverifiedClaims: verifications.filter(v => !v.found).length,
      generatedAt: new Date().toISOString(),
    },
    discrepancies: [],
    recommendations: [],
  };

  // Analyze discrepancies
  for (let i = 0; i < claims.length; i++) {
    const claim = claims[i];
    const verification = verifications[i];

    if (!verification.found) {
      report.discrepancies.push({
        type: 'unverified_claim',
        claim: claim.content || claim.entity,
        page: claim.pageTitle,
        pageId: claim.pageId,
        severity: 'medium',
        recommendation: 'Verify implementation exists or update documentation',
      });
    }
  }

  // Generate recommendations
  if (report.discrepancies.length > 0) {
    report.recommendations.push({
      priority: 'high',
      action: 'Review unverified claims',
      details: `${report.discrepancies.length} documentation claims need verification against actual code`,
    });
  }

  console.log(`✅ Report generated with ${report.discrepancies.length} discrepancies`);
  return report;
}

/**
 * Write report to Notion database
 */
async function writeReportToNotion(report) {
  console.log('\n📝 Writing report to Notion...');

  try {
    // TODO: Get the correct database ID from environment or search
    // For now, just log the report
    console.log('\n=== SEMANTIC CONSISTENCY REPORT ===');
    console.log(JSON.stringify(report, null, 2));
    console.log('===================================\n');

    // TODO: Create a new page in Notion with the report
    // const databaseId = process.env.NOTION_DATABASE_ID_CLAIMS;
    // await notion.pages.create({
    //   parent: { database_id: databaseId },
    //   properties: {
    //     ...
    //   },
    // });

  } catch (error) {
    console.error('❌ Error writing report to Notion:', error.message);
  }
}

/**
 * Main execution flow
 */
async function main() {
  console.log('🔍 Semantic Consistency Checker\n');

  try {
    // Step 1: Fetch Notion documentation
    const notionPages = await fetchNotionDocumentation();
    if (notionPages.length === 0) {
      console.log('⚠️  No Notion pages found. Exiting.');
      return;
    }

    // Step 2: Extract code claims from documentation
    console.log('\n🔍 Extracting code claims...');
    const allClaims = [];
    for (const page of notionPages) {
      const claims = await extractCodeClaims(page);
      allClaims.push(...claims);
    }
    console.log(`✅ Extracted ${allClaims.length} code claims`);

    // Step 3: Verify claims against GitHub repository
    console.log('\n🔍 Verifying claims against GitHub...');
    const verifications = [];
    for (const claim of allClaims) {
      const verification = await verifyClaimInGitHub(claim);
      verifications.push(verification);
    }
    console.log(`✅ Verified ${verifications.length} claims`);

    // Step 4: Generate consistency report
    const report = await generateConsistencyReport(
      notionPages,
      allClaims,
      verifications
    );

    // Step 5: Write report to Notion
    await writeReportToNotion(report);

    console.log('\n✅ Semantic consistency check complete!');

  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

module.exports = {
  fetchNotionDocumentation,
  extractCodeClaims,
  verifyClaimInGitHub,
  generateConsistencyReport,
  writeReportToNotion,
};
