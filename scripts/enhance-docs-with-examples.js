const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude');
require('dotenv').config({ path: path.join(globalEnvPath, '.env') });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

/**
 * Enhancement blocks for each page
 */
const ENHANCEMENTS = {
  'N0-N4 Hierarchy Architecture': [
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Key Principle**: N4 managers cannot talk to user directly. They must escalate to N3, then to N2, then to N1 for user communication.' } }],
        color: 'yellow_background',
        icon: { emoji: '⚠️' }
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Upward Routing Flow**: N4 → N3 → N2 → N1 → User. Each level handles what it can, escalates what it cannot.' } }],
        color: 'blue_background',
        icon: { emoji: '🔼' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Singleton pattern for N1 Manager\n// src/managers/n1LoopManager.ts\n\nclass N1LoopManager {\n  private static instance: N1LoopManager;\n  private activeLoops: Map<string, LoopState> = new Map();\n\n  private constructor() {\n    // Private constructor for singleton\n  }\n\n  static getInstance(): N1LoopManager {\n    if (!N1LoopManager.instance) {\n      N1LoopManager.instance = new N1LoopManager();\n    }\n    return N1LoopManager.instance;\n  }\n\n  async executeLoop(task: string): Promise<LoopResult> {\n    const loopId = generateLoopId();\n    this.activeLoops.set(loopId, { status: \'running\', iterations: 0 });\n\n    try {\n      // Micro-loop execution\n      const result = await this.runMicroLoop(task);\n\n      // Escalate to macro if needed\n      if (result.shouldEscalate) {\n        return await this.escalateToMacro(task, result);\n      }\n\n      return result;\n    } finally {\n      this.activeLoops.delete(loopId);\n    }\n  }\n}' } }],
        language: 'typescript'
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Pattern Storage**: N0/N1 patterns are shared across all projects in HierarchicalPatternStorage, enabling cross-project learning.' } }],
        color: 'green_background',
        icon: { emoji: '💡' }
      }
    },
    {
      type: 'divider',
      divider: {}
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**N4 Sub-Domain Specialization**: Each N4 manager handles a specific sub-domain (e.g., auth, database, UI) and maintains domain-specific patterns.' } }],
        color: 'purple_background',
        icon: { emoji: '🎯' }
      }
    }
  ],

  'v2.0.0 Advanced Systems': [
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Methodology Detection**: v2.0.0 automatically detects TDD, BDD, BMAD, etc. from task descriptions and adapts execution flow accordingly.' } }],
        color: 'yellow_background',
        icon: { emoji: '🔍' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Methodology detection\n// src/systems/methodologyDetector.ts\n\nclass MethodologyDetector {\n  detectMethodology(task: string): Methodology {\n    const markers = {\n      tdd: [\'test first\', \'tdd\', \'test-driven\'],\n      bdd: [\'behavior\', \'feature file\', \'gherkin\', \'bdd\'],\n      bmad: [\'measure\', \'iterate\', \'analytics\', \'bmad\']\n    };\n\n    for (const [method, keywords] of Object.entries(markers)) {\n      if (keywords.some(kw => task.toLowerCase().includes(kw))) {\n        return method as Methodology;\n      }\n    }\n\n    return \'none\';\n  }\n}' } }],
        language: 'typescript'
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Cross-Layer Validation**: Ensures decisions at one layer don\'t violate constraints at another layer (e.g., architectural decision vs implementation constraints).' } }],
        color: 'red_background',
        icon: { emoji: '✅' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Metrics tracking\n// src/systems/metricsTracker.ts\n\nclass MetricsTracker {\n  trackLoop(loopId: string, metrics: LoopMetrics) {\n    const record = {\n      loopId,\n      startTime: metrics.startTime,\n      endTime: metrics.endTime,\n      duration: metrics.endTime - metrics.startTime,\n      iterations: metrics.iterations,\n      success: metrics.success,\n      escalationCount: metrics.escalationCount\n    };\n\n    this.store(record);\n\n    // Alert if performance degrades\n    if (record.duration > this.baselineDuration * 1.5) {\n      this.alertPerformanceDegradation(record);\n    }\n  }\n}' } }],
        language: 'typescript'
      }
    },
    {
      type: 'divider',
      divider: {}
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Component Onboarding**: When a new component is generated, v2.0.0 automatically creates tests, documentation, and evolution tracking records.' } }],
        color: 'blue_background',
        icon: { emoji: '🚀' }
      }
    }
  ],

  'Safety & Violation Handling': [
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**CRITICAL**: Safety Rails prevent dangerous operations like file deletion, network requests, and system modifications without explicit user approval.' } }],
        color: 'red_background',
        icon: { emoji: '🛑' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Safety rails implementation\n// src/safety/safetyRails.ts\n\nclass SafetyRails {\n  private dangerousPatterns = [\n    { pattern: /fs\\.unlink|rm\\s+-rf/, risk: \'file_deletion\' },\n    { pattern: /fetch|axios|request/, risk: \'network_request\' },\n    { pattern: /exec|spawn|shell/, risk: \'command_execution\' }\n  ];\n\n  validateOperation(code: string): SafetyCheckResult {\n    for (const { pattern, risk } of this.dangerousPatterns) {\n      if (pattern.test(code)) {\n        return {\n          safe: false,\n          risk,\n          requiresApproval: true,\n          reason: `Operation may ${risk.replace(/_/g, \' \')}`\n        };\n      }\n    }\n    return { safe: true };\n  }\n}' } }],
        language: 'typescript'
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Mode-Aware Safety**: In \'plan\' mode, safety restrictions are relaxed to allow exploration. In \'execute\' mode, all safety checks are enforced.' } }],
        color: 'yellow_background',
        icon: { emoji: '⚡' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Mode-aware safety wrapper\n// src/safety/modeAwareSafety.ts\n\nclass ModeAwareSafety {\n  private currentMode: \'plan\' | \'execute\' = \'execute\';\n\n  checkSafety(operation: string, context: Context): SafetyResult {\n    if (this.currentMode === \'plan\') {\n      // Relaxed checks for planning mode\n      return {\n        safe: true,\n        note: \'Planning mode - reduced safety restrictions\'\n      };\n    }\n\n    // Full safety checks in execute mode\n    return this.performFullSafetyCheck(operation, context);\n  }\n}' } }],
        language: 'typescript'
      }
    },
    {
      type: 'divider',
      divider: {}
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**N1 Observer**: Monitors loop iterations and intervenes if max iterations exceeded or if repeated errors occur.' } }],
        color: 'orange_background',
        icon: { emoji: '👁️' }
      }
    }
  ],

  'Observer Pattern Implementation': [
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Observer Purpose**: Automatically monitor loop execution, detect violations, and trigger interventions without human supervision.' } }],
        color: 'blue_background',
        icon: { emoji: '🎯' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// N1 Observer implementation\n// src/observers/n1Observer.ts\n\nclass N1Observer {\n  async observeLoop(loopId: string): Promise<Observation> {\n    const state = await this.getLoopState(loopId);\n\n    // Check for violations\n    const violations = [];\n\n    if (state.iterations > state.maxIterations) {\n      violations.push({\n        type: \'MAX_ITERATIONS_EXCEEDED\',\n        severity: \'high\',\n        action: \'escalate_to_n2\'\n      });\n    }\n\n    if (state.consecutiveFailures > 3) {\n      violations.push({\n        type: \'REPEATED_FAILURES\',\n        severity: \'medium\',\n        action: \'suggest_alternative_approach\'\n      });\n    }\n\n    return {\n      loopId,\n      state,\n      violations,\n      recommendation: this.generateRecommendation(violations)\n    };\n  }\n}' } }],
        language: 'typescript'
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**N3/N4 Observers**: Planned for v2.1.0. Will monitor domain-level and sub-domain level patterns for cross-cutting concerns.' } }],
        color: 'yellow_background',
        icon: { emoji: '📅' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Observer trigger mechanism\n// src/integration/triggerDetection.ts\n\nclass TriggerDetection {\n  async onLoopIteration(loopId: string, iteration: number) {\n    // Fire observer after every iteration\n    const observer = N1Observer.getInstance();\n\n    const observation = await observer.observeLoop(loopId);\n\n    // Auto-escalate if high-severity violation\n    if (observation.violations.some(v => v.severity === \'high\')) {\n      await this.escalateToN2(loopId, observation);\n    }\n  }\n}' } }],
        language: 'typescript'
      }
    },
    {
      type: 'divider',
      divider: {}
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Violation Tracking**: All violations are recorded to evolution/index.json with UUID, timestamp, severity, and resolution status.' } }],
        color: 'green_background',
        icon: { emoji: '📊' }
      }
    }
  ],

  'PRD & Development Styles': [
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**TDD Example Flow**: Test (fail) → Code (pass) → Refactor. Red-Green-Refactor cycle ensures every feature has test coverage from the start.' } }],
        color: 'red_background',
        icon: { emoji: '🔴' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// TDD Example: Testing a calculator function\n\n// 1. Write failing test first\nimport { expect } from \'chai\';\nimport { add } from \'./calculator\';\n\ndescribe(\'Calculator\', () => {\n  it(\'should add two numbers\', () => {\n    expect(add(2, 3)).to.equal(5);\n  });\n});\n\n// Run: npm test → FAILS (function doesn\'t exist yet)\n\n// 2. Write minimal code to pass test\nexport function add(a: number, b: number): number {\n  return a + b;\n}\n\n// Run: npm test → PASSES\n\n// 3. Refactor if needed (extract common patterns, etc.)' } }],
        language: 'typescript'
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**BDD Example**: Gherkin syntax (Given-When-Then) bridges the gap between technical requirements and business logic.' } }],
        color: 'green_background',
        icon: { emoji: '🥒' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '# BDD Example: User login feature\n# features/login.feature\n\nFeature: User login\n  As a registered user\n  I want to login to my account\n  So that I can access my profile\n\n  Scenario: Successful login\n    Given I am on the login page\n    When I enter valid credentials\n      | email            | password         |\n      | user@test.com     | secretPassword123 |\n      And I click the login button\n    Then I should be redirected to my profile\n      And I should see a welcome message' } }],
        language: 'gherkin'
      }
    },
    {
      type: 'divider',
      divider: {}
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**BMAD Flow**: Build → Measure → Analyze → Design. Iterate based on real metrics rather than assumptions.' } }],
        color: 'blue_background',
        icon: { emoji: '📈' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// BMAD Example: API response time optimization\n\n// BUILD: Initial implementation\nasync function fetchUserData(userId: string) {\n  const response = await fetch(`/api/users/${userId}`);\n  return response.json();\n}\n\n// MEASURE: Collect metrics\nconst startTime = Date.now();\nawait fetchUserData(\'user-123\');\nconst duration = Date.now() - startTime;\nconsole.log(`Response time: ${duration}ms`);\n// Result: Average 450ms (baseline)\n\n// ANALYZE: Identify bottleneck\n// Database query is slow, adding caching could help\n\n// DESIGN: Add Redis caching\nasync function fetchUserData(userId: string) {\n  const cached = await redis.get(`user:${userId}`);\n  if (cached) return JSON.parse(cached);\n\n  const response = await fetch(`/api/users/${userId}`);\n  const data = await response.json();\n  await redis.setex(`user:${userId}`, 3600, JSON.stringify(data));\n  return data;\n}\n\n// MEASURE AGAIN: Verify improvement\n// New result: Average 50ms (9x improvement!)' } }],
        language: 'typescript'
      }
    }
  ],

  'Roadmap & Vision': [
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**v2.1.0 (Q1 2025)**: Observer Enhancement - N3/N4 observers for domain-level and sub-domain-level monitoring.' } }],
        color: 'blue_background',
        icon: { emoji: '📅' }
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**v2.2.0 (Q2 2025)**: Pattern Intelligence - Automatic pattern promotion from N1→N0, similarity detection, smart pattern retrieval.' } }],
        color: 'green_background',
        icon: { emoji: '🧠' }
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**v2.5.0 (Q3 2025)**: N2 Manager/Coordinator - CRITICAL for v3.0.0. Enables GENESIS collaboration and autonomous project generation.' } }],
        color: 'yellow_background',
        icon: { emoji: '⭐' }
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**v3.0.0 (Q4 2025)**: GENESIS Integration - Meta-orchestrator that generates complete plugin ecosystems from natural language requirements.' } }],
        color: 'purple_background',
        icon: { emoji: '🚀' }
      }
    },
    {
      type: 'divider',
      divider: {}
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Vision Statement**: "Autonomous software development where developers describe what they want, and FORGE handles how to build it with cross-project intelligence."' } }],
        color: 'orange_background',
        icon: { emoji: '🔮' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Example v3.0.0 interaction\nconst project = await genesis.generate({\n  name: \'e-commerce-platform\',\n  requirements: `\n    I need an e-commerce platform with:\n    - Product catalog with search\n    - Shopping cart and checkout\n    - Payment integration (Stripe)\n    - User authentication\n    - Order management\n    - Admin dashboard\n  `,\n  techStack: {\n    backend: \'nodejs + typescript\',\n    frontend: \'react + nextjs\',\n    database: \'postgresql\'\n  }\n});\n\n// GENESIS automatically:\n// 1. Generates complete project structure\n// 2. Creates all plugins (Layer 1-4)\n// 3. Sets up ENFORCER for execution\n// 4. Initializes N0-N4 managers\n// 5. Writes initial documentation' } }],
        language: 'typescript'
      }
    }
  ],

  'Decision Log & Tracking': [
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Decision Types**: QUESTION (routine), PIVOT (major change), SUGGESTION (optimization), APPROVAL (user-required).' } }],
        color: 'blue_background',
        icon: { emoji: '📋' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Recording a QUESTION decision\nconst { decideQuestion } = require(\'./scripts/decision-recorder\');\n\nawait decideQuestion({\n  title: \'Use TypeScript for type safety\',\n  category: \'technical\',\n  description: \'Choosing between TypeScript and JavaScript\',\n  rationale: \'TypeScript provides compile-time type checking\',\n  alternatives: [\n    \'JavaScript (no types, faster to write)\',\n    \'TypeScript (type-safe, better IDE support)\'\n  ],\n  options: [\n    {\n      id: \'typescript\',\n      description: \'Use TypeScript\',\n      pros: [\'Type safety\', \'Better IDE support\'],\n      cons: [\'Build step required\', \'Learning curve\'],\n      riskLevel: \'low\',\n      confidence: 0.95\n    },\n    {\n      id: \'javascript\',\n      description: \'Use JavaScript\',\n      pros: [\'No build step\', \'Faster to write\'],\n      cons: [\'No type safety\', \'More runtime errors\'],\n      riskLevel: \'medium\',\n      confidence: 0.6\n    }\n  ],\n  selectedOption: \'typescript\',\n  decisionMaker: \'N2\',\n  level: \'N1\',\n  aspect: \'TECHNICAL\',\n  automationLevel: \'SEMI_AUTONOMOUS\',\n  status: \'COMPLETED\',\n  outcome: \'SUCCESS\'\n});\n\n// Output: 📝 Decision recorded to evolution/index.json\n//         ✅ Decision synced to Notion' } }],
        language: 'typescript'
      }
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**PIVOT Decisions**: Always notify user! Set `automationLevel: \'INTERACTIVE\'` and `status: \'PENDING_USER_APPROVAL\'`.' } }],
        color: 'red_background',
        icon: { emoji: '⚠️' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Recording a PIVOT decision (always notifies user)\nconst { decidePivot } = require(\'./scripts/decision-recorder\');\n\nawait decidePivot({\n  title: \'PIVOT: Switch from REST to GraphQL\',\n  category: \'architecture\',\n  aspect: \'STRATEGIC\',\n  description: \'Current REST approach cannot efficiently handle nested data requirements. GraphQL would reduce over-fetching by 60%.\',\n  rationale: \'After implementing 3 endpoints, we discovered that clients need 5-6 related resources per request. REST requires 6 round trips, GraphQL would need 1.\',\n  impact: \'Work completed: 3 REST endpoints (will be adapted). Timeline: +2 days to migrate. Risk: Medium (learning curve)\',\n  alternatives: [\n    \'Continue with REST (6 round trips per request)\',\n    \'Switch to GraphQL (1 round trip per request)\'\n  ],\n  relatedComponents: [\'api-endpoint-1\', \'api-endpoint-2\', \'api-endpoint-3\'],\n  tags: [\'api\', \'architecture\', \'performance\', \'pivot\'],\n  options: [\n    {\n      id: \'pivot-to-graphql\',\n      description: \'Switch to GraphQL API\',\n      pros: [\'Single round trip\', \'Type-safe schema\'],\n      cons: [\'3 endpoints need adaptation\', \'Learning curve\'],\n      riskLevel: \'medium\',\n      estimatedEffort: \'2 days to migrate completed work\',\n      confidence: 0.9\n    },\n    {\n      id: \'stay-rest\',\n      description: \'Continue with REST API\',\n      pros: [\'3 endpoints already done\', \'Well-understood\'],\n      cons: [\'6 round trips per request\', \'Over-fetching data\'],\n      riskLevel: \'low\',\n      estimatedEffort: \'0 (no change)\',\n      confidence: 0.6\n    }\n  ],\n  selectedOption: \'pivot-to-graphql\',\n  decisionMaker: \'N4\',\n  escalatedBy: \'N4-auth-specialist\',\n  level: \'N1\',\n  outcome: \'PENDING\'\n});\n\n// Output: ⚠️ PIVOT decision requires user approval!' } }],
        language: 'typescript'
      }
    },
    {
      type: 'divider',
      divider: {}
    },
    {
      type: 'callout',
      callout: {
        rich_text: [{ type: 'text', text: { content: '**Query Decisions**: Use `node scripts/query-notion-decisions.js` to see all decisions in Notion database.' } }],
        color: 'green_background',
        icon: { emoji: '🔍' }
      }
    },
    {
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: '// Query example output\n📊 Decisions in Notion database:\n   Total: 6\n   - 2df9b8dd... | QUESTION | Use TypeScript for type safety\n   - e32c8617... | PIVOT | Switch from REST to GraphQL\n   - d0ef784a... | QUESTION | Use TypeScript for type safety\n   - 41bf40e7... | PIVOT | Switch from REST to GraphQL\n   - 128a7713... | QUESTION | Use TypeScript for type safety\n   - 5c443eb9... | PIVOT | Switch from REST to GraphQL' } }],
        language: 'bash'
      }
    }
  ]
};

/**
 * Main enhancement function
 */
async function main() {
  console.log('🚀 Enhancing documentation with code examples and callouts...\n');

  try {
    // Get all child pages
    const response = await notion.blocks.children.list({
      block_id: PARENT_PAGE_ID,
      page_size: 100
    });

    const docPages = response.results.filter(b => b.type === 'child_page');

    console.log(`Found ${docPages.length} documentation pages.\n`);

    let enhancedCount = 0;

    for (const page of docPages) {
      const title = page.child_page.title;

      if (ENHANCEMENTS[title]) {
        console.log(`Enhancing: ${title}`);

        // Append enhancement blocks to the page
        const blocks = ENHANCEMENTS[title];

        for (const block of blocks) {
          try {
            await notion.blocks.children.append({
              block_id: page.id,
              children: [block]
            });
          } catch (error) {
            console.warn(`   ⚠️  Failed to add block: ${error.message}`);
          }
        }

        console.log(`   ✅ Added ${blocks.length} enhancement blocks\n`);
        enhancedCount++;
      }
    }

    console.log(`\n📊 Enhancement Summary:\n`);
    console.log(`   Pages enhanced: ${enhancedCount}`);
    console.log(`   Total blocks added: ${Object.values(ENHANCEMENTS).reduce((sum, blocks) => sum + blocks.length, 0)}`);
    console.log(`\n✅ Documentation enhancement complete!`);

  } catch (error) {
    console.error('❌ Enhancement failed:', error.message);
    process.exit(1);
  }
}

main().catch(console.error);
