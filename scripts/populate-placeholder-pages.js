const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude');
require('dotenv').config({ path: path.join(globalEnvPath, '.env') });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

// Simple content blocks for each placeholder page
const PAGE_CONTENT = {
  'Algorithms': [
    { type: 'heading_2', content: 'Core Algorithms' },
    { type: 'paragraph', content: 'Loop Detection, Escalation, Methodology Detection' },
    { type: 'heading_3', content: 'Complexity Analysis' },
    { type: 'paragraph', content: 'Loop Detection: O(n*m), Escalation: O(1), Methodology: O(n*m)' }
  ],
  'Configuration': [
    { type: 'heading_2', content: 'Environment Variables' },
    { type: 'paragraph', content: 'NOTION_API_KEY, NOTION_PARENT_PAGE_ID, NOTION_DECISIONS_DATABASE_ID' },
    { type: 'heading_2', content: 'Loop Configuration' },
    { type: 'paragraph', content: 'maxMicroIterations: 5, observerCheckInterval: 1000ms' }
  ],
  'Troubleshooting': [
    { type: 'heading_2', content: 'Common Issues' },
    { type: 'heading_3', content: 'Plugin Not Appearing' },
    { type: 'numbered_list', content: 'Check marketplace.json category is set' },
    { type: 'numbered_list', content: 'Run claude plugin validate' },
    { type: 'numbered_list', content: 'Clear cache and reinstall' },
    { type: 'heading_3', content: 'Hooks Not Firing' },
    { type: 'callout', content: 'All hook paths MUST use CLAUDE_PLUGIN_ROOT variable', color: 'red_background' }
  ],
  'Performance Optimization': [
    { type: 'heading_2', content: 'Quick Wins' },
    { type: 'paragraph', content: 'Reduce maxMicroIterations, adjust observer frequency' },
    { type: 'heading_2', content: 'Metrics' },
    { type: 'paragraph', content: 'Loop start: 50ms, Iteration: 5ms, Observer: 2ms, CLAUDE.md write: 20ms' },
    { type: 'callout', content: 'All metrics within target ranges', color: 'green_background' }
  ],
  'Security Considerations': [
    { type: 'heading_2', content: 'Safety Rails' },
    { type: 'paragraph', content: 'Dangerous operations require user approval' },
    { type: 'heading_2', content: 'Protected Operations' },
    { type: 'bulleted_list', content: 'File deletion: fs.unlink, rm -rf' },
    { type: 'bulleted_list', content: 'Network requests: fetch, axios' },
    { type: 'bulleted_list', content: 'Command execution: exec, spawn' },
    { type: 'callout', content: 'Never commit API keys to git', color: 'red_background' }
  ],
  'Testing Strategy': [
    { type: 'heading_2', content: 'Test Structure' },
    { type: 'bulleted_list', content: 'Unit tests: tests/unit/' },
    { type: 'bulleted_list', content: 'Integration tests: tests/integration/' },
    { type: 'bulleted_list', content: 'E2E tests: tests/e2e/' },
    { type: 'heading_2', content: 'Running Tests' },
    { type: 'paragraph', content: 'bun test, bun test --coverage, bun test --watch' },
    { type: 'callout', content: 'Target: 90% coverage. Current: 75%', color: 'yellow_background' }
  ],
  'Version History': [
    { type: 'heading_2', content: 'v2.0.0 - Current' },
    { type: 'callout', content: '80% complete. Core systems implemented.', color: 'yellow_background' },
    { type: 'heading_3', content: 'Completed' },
    { type: 'bulleted_list', content: 'Three-layer loop system' },
    { type: 'bulleted_list', content: 'Four-agent system' },
    { type: 'bulleted_list', content: 'Safety rails' },
    { type: 'bulleted_list', content: 'N1 observer' },
    { type: 'bulleted_list', content: 'Decision tracking' },
    { type: 'heading_3', content: 'Planned' },
    { type: 'bulleted_list', content: 'v2.1.0: N3/N4 observers' },
    { type: 'bulleted_list', content: 'v2.2.0: Pattern intelligence' },
    { type: 'bulleted_list', content: 'v2.5.0: N2 coordinator' },
    { type: 'bulleted_list', content: 'v3.0.0: GENESIS integration' }
  ],
  'FORGE ENFORCER Documentation': [
    { type: 'heading_2', content: 'Overview' },
    { type: 'paragraph', content: 'FORGE ENFORCER v2.0.0 - Project Orchestrator' },
    { type: 'heading_2', content: 'Key Features' },
    { type: 'callout', content: 'Three Loop Types: Micro, Macro, Meta', color: 'yellow_background' },
    { type: 'callout', content: 'Four Agents: PurposeValidator, AgentEnforcer, EvolutionAgent, ObservabilityAgent', color: 'purple_background' },
    { type: 'callout', content: 'Decision Tracking: Every decision recorded with UUID', color: 'green_background' },
    { type: 'callout', content: 'Safety Rails: Prevents dangerous operations', color: 'red_background' },
    { type: 'heading_2', content: 'Documentation' },
    { type: 'heading_3', content: 'Core' },
    { type: 'bulleted_list', content: 'Architecture Overview' },
    { type: 'bulleted_list', content: 'Core Concepts' },
    { type: 'bulleted_list', content: 'Component Specifications' },
    { type: 'heading_3', content: 'Advanced' },
    { type: 'bulleted_list', content: 'N0-N4 Hierarchy Architecture' },
    { type: 'bulleted_list', content: 'v2.0.0 Advanced Systems' },
    { type: 'bulleted_list', content: 'Safety & Violation Handling' },
    { type: 'heading_3', content: 'Planning' },
    { type: 'bulleted_list', content: 'PRD & Development Styles' },
    { type: 'bulleted_list', content: 'Roadmap & Vision' },
    { type: 'bulleted_list', content: 'Decision Log & Tracking' },
    { type: 'heading_2', content: 'Development' },
    { type: 'paragraph', content: 'Location: C:\\Users\\Tibz\\forge-marketplace\\plugins\\forge-enforcer' },
    { type: 'paragraph', content: 'Commands: bun run build, bun run typecheck, bun test' },
    { type: 'callout', content: 'Status: 80% complete. Core systems working.', color: 'yellow_background' }
  ]
};

async function main() {
  console.log('Populating placeholder pages...\n');

  const response = await notion.blocks.children.list({
    block_id: PARENT_PAGE_ID,
    page_size: 100
  });

  const docPages = response.results.filter(b => b.type === 'child_page');

  for (const page of docPages) {
    const title = page.child_page.title;
    const content = await notion.blocks.children.list({ block_id: page.id, page_size: 100 });

    if (content.results.length <= 10 && PAGE_CONTENT[title]) {
      console.log(`Populating: ${title}`);

      for (const item of PAGE_CONTENT[title]) {
        const block = createBlock(item);
        await notion.blocks.children.append({
          block_id: page.id,
          children: [block]
        });
      }

      console.log('  Done\n');
    }
  }

  console.log('✅ Complete!');
}

function createBlock(item) {
  switch (item.type) {
    case 'heading_2':
      return { object: 'block', type: 'heading_2', heading_2: { rich_text: [{ type: 'text', text: { content: item.content } }] } };
    case 'heading_3':
      return { object: 'block', type: 'heading_3', heading_3: { rich_text: [{ type: 'text', text: { content: item.content } }] } };
    case 'paragraph':
      return { object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: item.content } }] } };
    case 'bulleted_list':
      return { object: 'block', type: 'bulleted_list_item', bulleted_list_item: { rich_text: [{ type: 'text', text: { content: item.content } }] } };
    case 'numbered_list':
      return { object: 'block', type: 'numbered_list_item', numbered_list_item: { rich_text: [{ type: 'text', text: { content: item.content } }] } };
    case 'callout':
      return { object: 'block', type: 'callout', callout: { rich_text: [{ type: 'text', text: { content: item.content } }], color: item.color || 'blue_background', icon: { emoji: '⚠️' } } };
    default:
      return { object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: item.content } }] } };
  }
}

main().catch(console.error);
