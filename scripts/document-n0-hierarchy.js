const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

function createHeading(level, text) {
  const type = `heading_${level}`;
  return {
    type,
    [type]: {
      rich_text: [{
        type: 'text',
        text: { content: text }
      }]
    }
  };
}

function createParagraph(text) {
  return {
    type: 'paragraph',
    paragraph: {
      rich_text: Array.isArray(text)
        ? text.map(t => ({ type: 'text', text: { content: t, annotations: t.annotations || {} } }))
        : [{ type: 'text', text: { content: text } }]
    }
  };
}

function createCallout(text, emoji) {
  return {
    type: 'callout',
    callout: {
      rich_text: [{ type: 'text', text: { content: text } }],
      icon: { emoji: emoji }
    }
  };
}

function createCodeBlock(code, language = 'typescript') {
  const validLanguages = ['typescript', 'javascript', 'python', 'bash', 'json', 'yaml', 'markdown', 'plain text'];
  let validLanguage = 'plain text';
  if (validLanguages.includes(language)) {
    validLanguage = language;
  }

  const MAX_LENGTH = 1900;
  const blocks = [];

  if (code.length <= MAX_LENGTH) {
    return [{
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: code } }],
        language: validLanguage,
      },
    }];
  }

  const lines = code.split('\n');
  let currentChunk = '';
  let currentLength = 0;

  for (const line of lines) {
    const lineWithNewline = line + '\n';
    if (currentLength + lineWithNewline.length > MAX_LENGTH && currentChunk.length > 0) {
      blocks.push({
        type: 'code',
        code: {
          rich_text: [{ type: 'text', text: { content: currentChunk.trim() } }],
          language: validLanguage,
        },
      });
      currentChunk = lineWithNewline;
      currentLength = lineWithNewline.length;
    } else {
      currentChunk += lineWithNewline;
      currentLength += lineWithNewline.length;
    }
  }

  if (currentChunk.trim().length > 0) {
    blocks.push({
      type: 'code',
      code: {
        rich_text: [{ type: 'text', text: { content: currentChunk.trim() } }],
        language: validLanguage,
      },
    });
  }

  return blocks;
}

function createBullet(text) {
  return {
    type: 'bulleted_list_item',
    bulleted_list_item: {
      rich_text: [{ type: 'text', text: { content: text } }]
    }
  };
}

function createNumbered(text) {
  return {
    type: 'numbered_list_item',
    numbered_list_item: {
      rich_text: [{ type: 'text', text: { content: text } }]
    }
  };
}

function createDivider() {
  return { type: 'divider', divider: {} };
}

function generateN0N4Documentation() {
  return `
# N0-N4 Hierarchical Architecture

## Overview

The FORGE ENFORCER v2.0.0 implements a sophisticated **5-layer hierarchical architecture** (N0-N4) that orchestrates project execution, pattern learning, and cross-project knowledge sharing. This architecture enables autonomous agent coordination while maintaining clear separation of concerns.

## The Five Layers

### Layer 0 (N0): Global Meta-Orchestrator

**Components**: GENESIS + ENFORCER

**Purpose**: Cross-project learning and global orchestration

**Responsibilities**:
- Aggregate patterns from all projects (universal patterns)
- Coordinate GENESIS (project builder) and ENFORCER (execution manager)
- Store patterns that work across multiple projects
- Provide global statistics and insights
- Enable cross-project pattern discovery and promotion

**Key Capabilities**:
- Pattern aggregation: N1 → N3 → N0 promotion flow
- Universal pattern storage: Patterns reusable across any project
- GENESIS integration: Autonomous project ecosystem generation
- Global statistics: Total patterns, domain counts, success rates

**Registry**: N0Registry (singleton)
**Manager**: N0Manager

---

### Layer 1 (N1): Project-Specific Layer

**Component**: N1LoopManager

**Purpose**: Per-project execution and memory

**Responsibilities**:
- Manage loops for a specific project (micro, macro, meta)
- Maintain CLAUDE.md memory (static + dynamic parts)
- Track project evolution (decisions, components, violations)
- Coordinate agent spawning within the project
- Store project-specific patterns

**Key Capabilities**:
- Loop execution: Micro (Ralph), Macro (FORGE), Meta (pattern extraction)
- CLAUDE.md management: Real-time session state tracking
- Evolution tracking: UUID-based entity tracking
- Component generation: Track all generated code
- Agent spawning: Subagent creation with working memory

**Registry**: N1Registry (singleton per project)
**Manager**: N1LoopManager

**Uniqueness**: Each project gets exactly ONE N1 instance

---

### Layer 2 (N2): Universal Technical Layer

**Component**: Layer 2 Baseline Plugins

**Purpose**: Universal baseline capabilities

**Key Plugins**:
- forge-pm: Project management
- designer-os: Design and UI/UX
- forge-dev: Development tools
- forge-testing: Testing frameworks
- forge-devops: DevOps and deployment

**Architecture Principle**: **N2 is MANAGER, not expert**

**Communication Rule**: N2 is the **SINGLE point of contact** with the user
- Users talk to N2
- N2 talks to N4 specialists
- N4 NEVER talks directly to users

**Why This Design**:
- Prevents user confusion (one interface, not many)
- Enables N2 to synthesize multiple specialist inputs
- Allows N2 to maintain context and make decisions
- Ensures consistent user experience

**Pattern**: Component-specific patterns (not patterns about other patterns)

---

### Layer 3 (N3): Domain Layer

**Component**: N3DomainManager

**Purpose**: Reusable domain expertise

**Examples of Domains**:
- E-commerce
- Authentication/Authorization
- Data Processing
- API Development
- Frontend Frameworks

**Responsibilities**:
- Aggregate patterns from N4 sub-domains
- Provide domain-level patterns to N0
- Enable cross-project learning within a domain
- Route capability requests to appropriate N4 sub-domains
- Track domain-level statistics

**Key Capabilities**:
- Pattern aggregation: Collect patterns from all N4 sub-domains
- Capability routing: Direct requests to appropriate sub-domain
- Cross-domain learning: Detect patterns used across multiple domains
- Pattern promotion: Promote successful N4 patterns to N0

**Registry**: N3Registry (singleton per domain)
**Manager**: N3DomainManager

**Dynamic Creation**: createDomain() for on-demand domain creation

**Reuse**: Domains are reusable across projects

---

### Layer 4 (N4): Sub-Domain Layer

**Component**: N4SubDomainManager

**Purpose**: Hyper-specialized expertise

**Examples of Sub-Domains**:
- **E-commerce →** Vintage clothing, electronics, B2B
- **Auth →** OAuth, JWT, Session-based, SAML
- **Frontend →** React, Vue, Svelte, Angular
- **API →** REST, GraphQL, gRPC, WebSocket

**Responsibilities**:
- Provide hyper-specialized patterns
- Report feedback to N3 for learning
- Request capabilities from N3 (upward routing)
- Track sub-domain-specific statistics
- Store provenance metadata (which projects use which patterns)

**Key Capabilities**:
- requestCapability(): Upward routing N4 → N3 → N0
- reportFeedback(): Pattern learning from execution results
- storePatternFromResult(): Extract patterns from successful executions
- getCrossProjectPatterns(): Detect patterns used across multiple projects
- Pattern provenance: Track ProjectPatternRef with success metrics

**Registry**: N4Registry (singleton per sub-domain)
**Manager**: N4SubDomainManager

**Dynamic Creation**: createSubDomain() for on-demand specialization

**Reuse**: Sub-domains are reusable across projects and domains

---

## Architecture Patterns

### 1. Singleton Registry Pattern

Every layer uses a **singleton registry** to manage manager instances:

class N0Registry {
  private static instance: N0Registry;
  private n0Manager: N0Manager | null = null;

  static getInstance(): N0Registry {
    if (!N0Registry.instance) {
      N0Registry.instance = new N0Registry();
    }
    return N0Registry.instance;
  }

  getN0Manager(): N0Manager {
    if (!this.n0Manager) {
      this.n0Manager = new N0Manager();
    }
    return this.n0Manager;
  }
}

**Benefits**:
- Single source of truth for each layer
- Prevents duplicate manager instances
- Enables global access patterns
- Simplifies state management

**Usage**:
const n0Registry = N0Registry.getInstance();
const n0Manager = n0Registry.getN0Manager();

---

### 2. Upward Routing Flow

Communication follows **strict upward routing**:

User Request
  ↓
N2 (Project Manager) ← Only layer that talks to user
  ↓
N4 (Sub-Domain Specialists) ← Receive requests from N2
  ↓
N3 (Domain Aggregators) ← Aggregate N4 patterns
  ↓
N0 (Global Orchestrator) ← Cross-project learning

**Rule**: Lower layers NEVER skip layers

**Example**:
- ✅ N4 → N3 → N0 (correct)
- ❌ N4 → N0 (incorrect - must go through N3)

**Why**:
- Enables aggregation at each layer
- Maintains context hierarchy
- Allows for layer-specific processing
- Prevents bypassing important logic

---

### 3. Pattern Hierarchy & Promotion

Patterns flow **upward** through the hierarchy:

// N4 → N3 Promotion
n4Manager.storePatternFromResult(successfulExecution);
// Automatically aggregated by N3

// N3 → N0 Promotion
n3Manager.promotePatternsToN0(successfulPatterns);
// Cross-domain patterns become universal

**Pattern Levels**:

1. **N4 Patterns**: Sub-domain specific
   - Example: "OAuth 2.0 implementation for Node.js"
   - Scope: Single sub-domain

2. **N3 Patterns**: Domain wide
   - Example: "Authentication system architecture"
   - Scope: All sub-domains in domain

3. **N1 Patterns**: Project specific
   - Example: "User registration flow for MyProject"
   - Scope: Single project

4. **N0 Patterns**: Universal
   - Example: "REST API error handling pattern"
   - Scope: Cross-project, cross-domain

**Promotion Triggers**:
- Pattern used successfully in 3+ projects
- Pattern achieves >80% success rate
- Pattern demonstrates cross-domain applicability

---

### 4. Observer Pattern (Adversarial Validation)

Each layer has an **observer** that provides adversarial validation:

class N1Observer {
  async validateCompletion(loopResult: LoopResult): Promise<ValidationReport> {
    const issues = [];

    // Check exit codes
    if (loopResult.exitCode === 1) {
      issues.push({
        severity: 'error',
        message: 'Loop failed with exit code 1'
      });
    }

    // Check solution completeness
    if (!loopResult.solution) {
      issues.push({
        severity: 'error',
        message: 'No solution provided'
      });
    }

    // Check requirements satisfaction
    const requirements = await this.defineRequirements(loopResult.task);
    const missing = requirements.filter(req => !loopResult.solution.includes(req));
    if (missing.length > 0) {
      issues.push({
        severity: 'warning',
        message: 'Missing requirements: ' + missing.join(', ')
      });
    }

    return { valid: issues.length === 0, issues };
  }
}

**Adversarial Principle**:
- Observer's job: **FIND ISSUES**, not confirm success
- External perspective: Sees what the executor missed
- Failure memory: Tracks patterns of failures to detect stuck states

**Observer Types**:
- **N1Observer**: Validates project-level loop completion
- **N3Observer**: Validates domain-level pattern quality
- **N4Observer**: Validates sub-domain specialization

---

## Dynamic Creation

### Domain Creation (N3)

// Create a new domain on-demand
const n3Registry = N3Registry.getInstance();
const domainManager = await n3Registry.createDomain({
  name: 'blockchain',
  description: 'Blockchain and cryptocurrency development',
  baselineCapabilities: [
    'smart-contract-development',
    'defi-protocols',
    'wallet-integration'
  ]
});

**Use Cases**:
- New technology domain emerges
- Project requires specialized domain
- Existing domains don't fit

---

### Sub-Domain Creation (N4)

// Create a new sub-domain on-demand
const n4Registry = N4Registry.getInstance();
const subDomainManager = await n4Registry.createSubDomain({
  name: 'vintage-clothing',
  parentDomain: 'ecommerce',
  capabilities: [
    'vintage-sizing-charts',
    'condition-grading',
    'era-specific-categories'
  ]
});

**Use Cases**:
- Hyper-specialization needed
- Domain has distinct sub-categories
- Different patterns needed for sub-domain

---

## Initialization Process

### 1. Hierarchy Initializer

// Called during plugin startup
async function initializeHierarchy() {
  // Step 1: Initialize N0 (Global)
  const n0Registry = N0Registry.getInstance();
  const n0Manager = n0Registry.getN0Manager();

  // Step 2: Initialize Layer 2 Baseline
  await initializeLayer2Baseline();

  // Step 3: Create N1 for current project
  const n1Registry = N1Registry.getInstance();
  const n1Manager = n1Registry.getN1Manager();

  // Step 4: Establish communication paths
  await establishCommunicationPaths(n0Manager, n1Manager);

  // Step 5: Initialize observers
  await initializeObservers();
}

### 2. Communication Path Setup

async function establishCommunicationPaths(n0: N0Manager, n1: N1Manager) {
  // N1 can request patterns from N0
  n1.setPatternProvider(n0);

  // N0 can aggregate patterns from N1
  n0.registerProjectContext(n1.getProjectId());

  // Observers can validate all layers
  setupObserverChannels(n0, n1);
}

---

## Pattern Storage & Provenance

### ProjectPatternRef

interface ProjectPatternRef {
  projectId: string;
  patternId: string;
  firstUsed: Date;
  lastUsed: Date;
  usageCount: number;
  successRate: number;
}

**Why Provenance Matters**:
- Track which projects use which patterns
- Calculate success rates per project
- Detect cross-project patterns
- Enable pattern promotion decisions

### Cross-Project Pattern Detection

// N4SubDomainManager
getCrossProjectPatterns(): CrossProjectPattern[] {
  return this.patterns.filter(pattern => {
    const uniqueProjects = new Set(
      pattern.provenance.map(p => p.projectId)
    );
    return uniqueProjects.size >= 3; // Used in 3+ projects
  });
}

**Triggers Promotion**: Patterns used in 3+ projects → Candidate for N0

---

## Registry System Details

### N0Registry (Global)

class N0Registry {
  private n0Manager: N0Manager | null = null;
  private genesisManager: GenesisManager | null = null;

  getN0Manager(): N0Manager { /* ... */ }
  registerN3Manager(domain: string, manager: N3DomainManager): void { /* ... */ }
  setGenesis(manager: GenesisManager): void { /* ... */ }

  getStatistics(): N0Statistics {
    return {
      totalPatterns: this.n0Manager?.getPatternCount() || 0,
      universalPatterns: this.n0Manager?.getUniversalPatternCount() || 0,
      domainCount: this.registeredDomains.size
    };
  }
}

**Responsibilities**:
- Manage global N0Manager instance
- Register N3 domain managers
- Interface with GENESIS
- Provide global statistics

---

### N1Registry (Project)

class N1Registry {
  private n1Managers: Map<string, N1LoopManager> = new Map();

  getN1Manager(projectId?: string): N1LoopManager {
    const id = projectId || this.detectProjectId();
    if (!this.n1Managers.has(id)) {
      this.n1Managers.set(id, new N1LoopManager(id));
    }
    return this.n1Managers.get(id)!;
  }

  getClaudeMdManager(projectId?: string): ClaudeMdManager {
    return this.getN1Manager(projectId).getClaudeMdManager();
  }

  getEvolutionTracker(projectId?: string): EvolutionTracker {
    return this.getN1Manager(projectId).getEvolutionTracker();
  }
}

**Responsibilities**:
- Manage N1LoopManager per project
- Provide access to CLAUDE.md manager
- Provide access to evolution tracker
- Auto-detect project ID

---

### N3Registry (Domain)

class N3Registry {
  private domainManagers: Map<string, N3DomainManager> = new Map();

  async createDomain(config: DomainConfig): Promise<N3DomainManager> {
    const manager = new N3DomainManager(config);
    await manager.initialize();
    this.domainManagers.set(config.name, manager);

    // Register with N0
    N0Registry.getInstance().registerN3Manager(config.name, manager);

    return manager;
  }

  getDomainManager(domain: string): N3DomainManager | undefined {
    return this.domainManagers.get(domain);
  }

  async promotePatternsToN0(domain: string): Promise<void> {
    const manager = this.domainManagers.get(domain);
    const patterns = await manager.getCrossDomainPatterns();

    const n0Registry = N0Registry.getInstance();
    await n0Registry.getN0Manager().ingestPatterns(patterns);
  }
}

**Responsibilities**:
- Manage N3DomainManager instances
- Create new domains dynamically
- Get existing domain managers
- Promote patterns to N0

**Layer 2 Baseline**:
export const LAYER2_BASELINE = {
  projectManagement: 'forge-pm',
  design: 'designer-os',
  development: 'forge-dev',
  testing: 'forge-testing',
  devops: 'forge-devops'
} as const;

---

### N4Registry (Sub-Domain)

class N4Registry {
  private subDomainManagers: Map<string, N4SubDomainManager> = new Map();

  async createSubDomain(config: SubDomainConfig): Promise<N4SubDomainManager> {
    const manager = new N4SubDomainManager(config);
    await manager.initialize();
    this.subDomainManagers.set(config.name, manager);
    return manager;
  }

  getSubDomainManager(subDomain: string): N4SubDomainManager | undefined {
    return this.subDomainManagers.get(subDomain);
  }

  getSubDomainManagerByProject(projectId: string): N4SubDomainManager[] {
    return Array.from(this.subDomainManagers.values())
      .filter(manager => manager.hasProjectPattern(projectId));
  }
}

**Responsibilities**:
- Manage N4SubDomainManager instances
- Create new sub-domains dynamically
- Find sub-domains by project
- Map sub-domains to parent domains

---

## Communication Protocols

### Capability Request Flow

// User requests capability (through N2)
const result = await n2Manager.requestCapability('oauth-authentication');

// N2 routes to N4
const n4Manager = n4Registry.getSubDomainManager('oauth');
const result = await n4Manager.requestCapability('oauth-authentication');

// N4 checks local patterns
if (n4Manager.hasLocalPattern('oauth-authentication')) {
  return n4Manager.getLocalPattern('oauth-authentication');
}

// N4 escalates to N3
const n3Manager = n3Registry.getDomainManager('authentication');
const result = await n3Manager.requestCapability('oauth-authentication');

// N3 escalates to N0 (if not found)
if (!result) {
  const n0Manager = n0Registry.getN0Manager();
  result = await n0Manager.requestCapability('oauth-authentication');
}

**Flow Summary**:
1. User → N2 (request)
2. N2 → N4 (specialist)
3. N4 → N3 (domain aggregator)
4. N3 → N0 (universal patterns)
5. N0 → N3 → N4 → N2 → User (response)

---

### Feedback Reporting Flow

// After execution completes
n4Manager.reportFeedback({
  patternId: 'oauth-nodejs-implementation',
  projectId: currentProject.id,
  success: true,
  executionTime: 1234,
  qualityScore: 0.95
});

// N4 updates provenance
n4Manager.updatePatternProvenance(patternId, feedback);

// N3 aggregates feedback
n3Manager.aggregateFeedbackFromN4(n4Manager.getName(), feedback);

// N0 detects cross-project pattern
if (pattern.usedInProjects.length >= 3) {
  n0Manager.promoteToUniversal(pattern);
}

**Flow Summary**:
1. Execution completes
2. N4 reports feedback
3. N4 updates provenance
4. N3 aggregates feedback
5. N0 detects cross-project pattern
6. N0 promotes to universal (if criteria met)

---

## Best Practices

### When to Use Each Layer

**N0 (Global)**:
- Cross-project patterns
- Universal capabilities
- Global orchestration
- GENESIS integration

**N1 (Project)**:
- Project-specific execution
- CLAUDE.md memory
- Evolution tracking
- Agent spawning

**N2 (Universal)**:
- User interface (SINGLE point of contact)
- Capability routing
- Synthesis of specialist inputs
- Decision making

**N3 (Domain)**:
- Domain-level patterns
- Sub-domain coordination
- Cross-project domain learning
- Pattern promotion to N0

**N4 (Sub-Domain)**:
- Hyper-specialized patterns
- Detailed implementations
- Provenance tracking
- Feedback reporting

---

### Pattern Promotion Guidelines

**N4 → N3**:
- Used successfully in 2+ projects
- High success rate (>75%)
- Domain-wide applicability

**N3 → N0**:
- Used in 3+ projects
- Cross-domain applicability
- Success rate >80%

**N1 → N0**:
- Project pattern proves reusable
- Manual promotion (project owner decision)
- Validated across different contexts

---

### Common Pitfalls

❌ DON'T: Skip layers in communication
// Wrong: N4 talking directly to N0
await n0Manager.requestCapability(); // From N4

✅ DO: Follow upward routing
// Correct: N4 → N3 → N0
await n3Manager.requestCapability(); // From N4

---

❌ DON'T: Create duplicate managers
// Wrong: Creating multiple N1 managers
const manager1 = new N1LoopManager(id);
const manager2 = new N1LoopManager(id);

✅ DO: Use singleton registry
// Correct: Get singleton instance
const registry = N1Registry.getInstance();
const manager = registry.getN1Manager(id);

---

❌ DON'T: Let N4 talk directly to users
// Wrong: N4 sending messages to user
await n4Manager.sendMessageToUser('Hello user');

✅ DO: Route through N2
// Correct: N4 → N2 → User
await n2Manager.synthesizeSpecialistInput(n4Manager.getOutput());

---

## Example: Complete Flow

### User Request: "Add OAuth authentication"

// 1. User makes request to N2
user: "Add OAuth authentication"

// 2. N2 analyzes request
n2Manager.analyzeRequest('oauth-authentication');
// Routes to authentication domain

// 3. N2 requests capability from N4
const oauthN4 = n4Registry.getSubDomainManager('oauth');
const result = await oauthN4.requestCapability('oauth-implementation');

// 4. N4 checks local patterns
if (!oauthN4.hasLocalPattern('oauth-implementation')) {
  // 5. N4 escalates to N3
  const authN3 = n3Registry.getDomainManager('authentication');
  const result = await authN3.requestCapability('oauth-implementation');

  if (!result) {
    // 6. N3 escalates to N0
    const n0Manager = n0Registry.getN0Manager();
    result = await n0Manager.requestCapability('oauth-implementation');
  }
}

// 7. N4 executes capability
const executionResult = await oauthN4.executeCapability(result);

// 8. N4 reports feedback
await oauthN4.reportFeedback({
  patternId: result.id,
  success: executionResult.success,
  qualityScore: executionResult.quality
});

// 9. N2 synthesizes result for user
n2Manager.presentResult(executionResult);

---

## Summary

The N0-N4 hierarchy provides:

✅ **Clear separation of concerns** (5 layers, each with specific purpose)
✅ **Singleton pattern** (prevents duplicates, ensures consistency)
✅ **Upward routing** (N4 → N3 → N0 communication flow)
✅ **Pattern promotion** (N4 → N3 → N0 learning hierarchy)
✅ **Adversarial validation** (observers at each layer)
✅ **Dynamic creation** (create domains/sub-domains on-demand)
✅ **Provenance tracking** (know which projects use which patterns)
✅ **Cross-project learning** (patterns become universal at N0)

**Key Principles**:
1. N2 is the **ONLY** layer that talks to users
2. Communication flows **UPWARD** (N4 → N3 → N0)
3. Patterns promote **UPWARD** when they prove reusable
4. Each layer has a **singleton registry**
5. Observers provide **adversarial validation**
6. Domains/sub-domains can be **created dynamically**

**Result**: A scalable, learning hierarchy that improves with every project execution.
`;
}

async function findOrCreatePage(title) {
  const pages = await notion.blocks.children.list({ block_id: PARENT_PAGE_ID, page_size: 100 });
  const existing = pages.results.find(p => p.type === 'child_page' && p.child_page.title === title);

  if (existing) {
    return existing.id;
  }

  // Use pages.create instead of blocks.children.append for child_page
  const response = await notion.pages.create({
    parent: { type: 'page_id', page_id: PARENT_PAGE_ID },
    properties: {
      title: {
        title: [{ text: { content: title } }]
      }
    }
  });

  return response.id;
}

async function updatePage(pageId, content) {
  const existing = await notion.blocks.children.list({ block_id: pageId, page_size: 100 });

  for (let i = existing.results.length - 1; i >= 0; i--) {
    try { await notion.blocks.delete({ block_id: existing.results[i].id }); } catch (e) {}
  }

  const lines = content.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length && blocks.length < 95) {
    const line = lines[i];

    if (line.startsWith('# ')) {
      blocks.push(createHeading(1, line.substring(2)));
    } else if (line.startsWith('## ')) {
      blocks.push(createHeading(2, line.substring(3)));
    } else if (line.startsWith('### ')) {
      blocks.push(createHeading(3, line.substring(4)));
    } else if (line.trim().startsWith('```')) {
      const lang = line.substring(3).trim() || 'typescript';
      i++;
      let code = '';
      while (i < lines.length && !lines[i].startsWith('```')) {
        code += lines[i] + '\n';
        i++;
      }
      const codeBlocks = createCodeBlock(code.trim(), lang);
      if (blocks.length + codeBlocks.length <= 95) {
        blocks.push(...codeBlocks);
      } else {
        break;
      }
    } else if (line.trim().startsWith('- ')) {
      blocks.push(createBullet(line.trim().substring(2)));
    } else if (line.match(/^\d+\./)) {
      blocks.push(createNumbered(line.replace(/^\d+\.\s*/, '')));
    } else if (line.trim() === '---') {
      blocks.push(createDivider());
    } else if (line.trim() !== '') {
      blocks.push(createParagraph(line));
    }
    i++;
  }

  await notion.blocks.children.append({ block_id: pageId, children: blocks });
  return blocks.length;
}

async function main() {
  console.log('📚 Creating N0-N4 Hierarchy Documentation...\n');

  const content = generateN0N4Documentation();
  const pageId = await findOrCreatePage('N0-N4 Hierarchy Architecture');
  const blockCount = await updatePage(pageId, content);

  console.log('✅ Created "N0-N4 Hierarchy Architecture" with ' + blockCount + ' blocks');
}

main().catch(console.error);
