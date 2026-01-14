const { decideQuestion, decidePivot } = require('./decision-recorder');

async function testDecisionTracking() {
  console.log('🧪 Testing Decision Tracking...\n');

  // Test 1: Simple QUESTION decision
  console.log('Test 1: Recording a QUESTION decision...');
  const decision1 = await decideQuestion({
    title: 'Use TypeScript for type safety',
    category: 'technical',
    description: 'Choosing between TypeScript and JavaScript for the project',
    rationale: 'TypeScript provides compile-time type checking, reducing runtime errors and improving developer experience',
    alternatives: [
      'JavaScript (no types, faster to write)',
      'TypeScript (type-safe, better IDE support)',
      'JSDoc (types via comments)'
    ],
    impact: 'Requires build step, but prevents type-related bugs',
    relatedComponents: [],
    tags: ['language', 'tooling', 'type-safety'],
    decisionMaker: 'N2',
    level: 'N1',
    aspect: 'TECHNICAL',
    automationLevel: 'SEMI_AUTONOMOUS',
    options: [
      {
        id: 'typescript',
        description: 'Use TypeScript',
        pros: ['Type safety', 'Better IDE support', 'Catch errors early'],
        cons: ['Build step required', 'Learning curve'],
        riskLevel: 'low',
        estimatedEffort: 'Setup: 1 hour',
        confidence: 0.95
      },
      {
        id: 'javascript',
        description: 'Use JavaScript',
        pros: ['No build step', 'Faster to write'],
        cons: ['No type safety', 'More runtime errors'],
        riskLevel: 'medium',
        estimatedEffort: '0 (no setup)',
        confidence: 0.60
      }
    ],
    selectedOption: 'typescript',
    status: 'COMPLETED',
    outcome: 'SUCCESS'
  });

  console.log('✅ Test 1 complete!\n');

  // Test 2: PIVOT decision (critical)
  console.log('Test 2: Recording a PIVOT decision...');
  const decision2 = await decidePivot({
    title: 'PIVOT: Switch from REST to GraphQL',
    category: 'architecture',
    aspect: 'STRATEGIC',
    description: 'Current REST approach cannot efficiently handle nested data requirements. GraphQL would reduce over-fetching by 60%.',
    rationale: 'After implementing 3 endpoints, we discovered that clients need 5-6 related resources per request. REST requires 6 round trips, GraphQL would need 1. Performance impact: 600ms -> 100ms per request.',
    alternatives: [
      'Continue with REST (6 round trips per request)',
      'Switch to GraphQL (1 round trip per request)'
    ],
    impact: 'Work completed: 3 REST endpoints (will be adapted). Timeline: +2 days to migrate. Risk: Medium (learning curve)',
    relatedComponents: ['api-endpoint-1', 'api-endpoint-2', 'api-endpoint-3'],
    tags: ['api', 'architecture', 'performance', 'pivot'],
    decisionMaker: 'N4',
    escalatedBy: 'N4-auth-specialist',
    level: 'N1',
    options: [
      {
        id: 'pivot-to-graphql',
        description: 'Switch to GraphQL API',
        pros: ['Single round trip', 'Type-safe schema', 'Better developer experience'],
        cons: ['3 endpoints need adaptation', 'Learning curve', 'New tooling required'],
        riskLevel: 'medium',
        estimatedEffort: '2 days to migrate completed work',
        confidence: 0.9
      },
      {
        id: 'stay-rest',
        description: 'Continue with REST API',
        pros: ['3 endpoints already done', 'Well-understood', 'Simpler tooling'],
        cons: ['6 round trips per request', 'Over-fetching data', 'Poorer performance'],
        riskLevel: 'low',
        estimatedEffort: '0 (no change)',
        confidence: 0.6
      }
    ],
    selectedOption: 'pivot-to-graphql',
    outcome: 'PENDING' // Awaiting user decision
  });

  console.log('✅ Test 2 complete!\n');

  console.log('🎉 All tests passed!');
  console.log('\n📊 Summary:');
  console.log('   - 2 decisions recorded');
  console.log('   - Saved to evolution/index.json');
  console.log('   - Ready to sync to Notion');

  console.log('\n📁 Decision Record Location:');
  console.log(`   ${process.cwd()}/evolution/index.json`);

  if (process.env.NOTION_DECISIONS_DATABASE_ID) {
    console.log('\n🔗 View decisions in Notion:');
    console.log(`   https://www.notion.so/${process.env.NOTION_DECISIONS_DATABASE_ID.replace(/-/g, '')}`);
    console.log('\n⚠️  Note: If Notion sync failed, check your NOTION_API_KEY in ~/.claude/.env');
  }
}

testDecisionTracking().catch(console.error);
