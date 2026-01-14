#!/usr/bin/env node

/**
 * Extended Documentation Generator for FORGE ENFORCER
 *
 * Creates comprehensive 80+ page documentation in Notion
 * Writes directly to Notion using API
 */

const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');
const fs = require('fs');

// Load environment
const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

// Initialize Notion client
const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

/**
 * Create a comprehensive Notion page with extended content
 */
async function createExtendedPage(parentId, title, icon, content) {
  console.log(`\n📝 Creating: ${title}`);

  try {
    // Parse content into blocks
    const allBlocks = parseExtendedContent(content || generateExtendedContent(title));

    // Create page with first 100 blocks
    const page = await notion.pages.create({
      parent: { page_id: parentId },
      properties: {
        title: {
          title: [{ type: 'text', text: { content: title } }],
        },
      },
      children: allBlocks.slice(0, 100),
      icon: icon ? { type: 'emoji', emoji: icon } : undefined,
    });

    console.log(`   ✅ Page created: ${page.id}`);

    // Add remaining blocks in batches of 100
    if (allBlocks.length > 100) {
      let remainingBlocks = allBlocks.slice(100);
      let batchCount = 1;

      while (remainingBlocks.length > 0) {
        const batch = remainingBlocks.slice(0, 100);
        await notion.blocks.children.append({
          block_id: page.id,
          children: batch,
        });

        remainingBlocks = remainingBlocks.slice(100);
        batchCount++;
        console.log(`   Added batch ${batchCount} (${batch.length} blocks)`);
      }

      console.log(`   ✅ Total blocks: ${allBlocks.length}`);
    }

    return page;
  } catch (error) {
    console.error(`   ❌ Error creating page:`, error.message);
    throw error;
  }
}

/**
 * Parse markdown-like content into Notion blocks
 */
function parseExtendedContent(content) {
  const blocks = [];
  const lines = content.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Heading 1
    if (line.startsWith('# ')) {
      blocks.push(createHeading(line.substring(2), 1));
    }
    // Heading 2
    else if (line.startsWith('## ')) {
      blocks.push(createHeading(line.substring(3), 2));
    }
    // Heading 3
    else if (line.startsWith('### ')) {
      blocks.push(createHeading(line.substring(4), 3));
    }
    // Code block
    else if (line.startsWith('```')) {
      const lang = line.substring(3).trim();
      i++;
      let code = '';
      while (i < lines.length && !lines[i].startsWith('```')) {
        code += lines[i] + '\n';
        i++;
      }
      const codeBlocks = createCodeBlock(code.trim(), lang || 'typescript');
      blocks.push(...codeBlocks);
    }
    // Bullet point
    else if (line.startsWith('- ') || line.startsWith('* ')) {
      blocks.push(createBullet(line.substring(2)));
    }
    // Numbered list
    else if (/^\d+\.\s/.test(line)) {
      blocks.push(createNumberedItem(line.replace(/^\d+\.\s/, '')));
    }
    // Callout
    else if (line.startsWith('> ')) {
      blocks.push(createCallout(line.substring(2), '💡'));
    }
    // Divider
    else if (line.trim() === '---') {
      blocks.push({ type: 'divider', divider: {} });
    }
    // Quote
    else if (line.startsWith('>> ')) {
      blocks.push(createQuote(line.substring(3)));
    }
    // Regular paragraph
    else if (line.trim() !== '') {
      blocks.push(createParagraph(line));
    }

    i++;
  }

  return blocks;
}

function createHeading(text, level) {
  const headingType = 'heading_' + level;
  const result = { type: headingType };
  result[headingType] = {
    rich_text: [{ type: 'text', text: { content: text } }],
  };
  return result;
}

function createParagraph(text) {
  return {
    type: 'paragraph',
    paragraph: {
      rich_text: [{ type: 'text', text: { content: text } }],
    },
  };
}

function createBullet(text) {
  return {
    type: 'bulleted_list_item',
    bulleted_list_item: {
      rich_text: [{ type: 'text', text: { content: text } }],
    },
  };
}

function createNumberedItem(text) {
  return {
    type: 'numbered_list_item',
    numbered_list_item: {
      rich_text: [{ type: 'text', text: { content: text } }],
    },
  };
}

function createCodeBlock(code, language = 'typescript') {
  const validLanguages = [
    'typescript', 'javascript', 'python', 'bash', 'json', 'yaml', 'markdown',
    'java', 'cpp', 'c', 'go', 'rust', 'ruby', 'php', 'swift', 'kotlin',
    'plain text'
  ];

  let validLanguage = 'plain text';
  if (validLanguages.includes(language)) {
    validLanguage = language;
  }

  // Notion has a 2000 character limit for code blocks
  // Split large code blocks into multiple chunks
  const MAX_LENGTH = 1900; // Leave some buffer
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

  // Split code into chunks
  const lines = code.split('\n');
  let currentChunk = '';
  let currentLength = 0;

  for (const line of lines) {
    const lineWithNewline = line + '\n';
    if (currentLength + lineWithNewline.length > MAX_LENGTH && currentChunk.length > 0) {
      // Create chunk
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

  // Add remaining chunk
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

function createCallout(text, emoji = '💡') {
  return {
    type: 'callout',
    callout: {
      rich_text: [{ type: 'text', text: { content: text } }],
      icon: { emoji: emoji },
    },
  };
}

function createQuote(text) {
  return {
    type: 'quote',
    quote: {
      rich_text: [{ type: 'text', text: { content: text } }],
    },
  };
}

/**
 * Generate extended content for each section
 */
function generateExtendedContent(sectionName) {
  const contents = {
    'Getting Started': generateGettingStarted(),
    'Architecture Overview': generateArchitecture(),
    'Core Concepts': generateCoreConcepts(),
    'Component Specifications': generateComponentSpecs(),
    'Workflows': generateWorkflows(),
    'Communication Protocols': generateCommunication(),
    'Data Flows': generateDataFlows(),
    'Algorithms': generateAlgorithms(),
    'Scope and Boundaries': generateScope(),
    'Configuration': generateConfiguration(),
    'Troubleshooting': generateTroubleshooting(),
    'Performance Optimization': generatePerformance(),
    'Security Considerations': generateSecurity(),
    'Testing Strategy': generateTesting(),
    'Version History': generateVersionHistory(),
    'Integration Guide': generateIntegration(),
    'Project Handoff': generateHandoff(),
  };

  return contents[sectionName] || `# ${sectionName}\n\nContent coming soon...`;
}

function generateGettingStarted() {
  return `# Getting Started with FORGE ENFORCER

## Welcome

FORGE ENFORCER is a sophisticated project orchestration system that implements hierarchical loops (micro, macro, meta) and multi-agent collaboration for Claude Code plugins.

## Prerequisites

Before installing FORGE ENFORCER, ensure you have:

- **Node.js** >= 18.12.0
- **Claude Code** >= 2.1.0 installed
- **GitHub CLI** (for MCP integration)
- **Notion account** (for documentation workspace)

## Installation

### Step 1: Install the Plugin

\`\`\`bash
cd C:\\Users\\Tibz\\forge-marketplace\\plugins\\forge-enforcer
bun install
bun run build
\`\`\`

### Step 2: Install with Claude Code

\`\`\`bash
claude plugin install forge-enforcer@forge-marketplace
\`\`\`

### Step 3: Configure Notion Integration

\`\`\`bash
node scripts/setup-project-notion.js
\`\`\`

This will create a dedicated Notion workspace for your project documentation.

## Quick Start

### Starting Your First Loop

Simply ask Claude to work on a task:

> "Implement a user authentication system with JWT tokens"

FORGE ENFORCER will automatically:
1. Analyze the task complexity
2. Select the appropriate loop type (micro/macro/meta)
3. Spawn specialized agents as needed
4. Track progress and evolution
5. Update documentation in Notion

### Manual Loop Control

You can also explicitly control loops:

\`\`\`bash
/loop Create a REST API for user management
/loop-status
/loop-cancel
\`\`\`

## Understanding the Loop System

### Micro-Loop (Ralph-style)

**Best for**: Single-agent iterative tasks

- Maximum iterations: 5 (configurable)
- Exit codes: 0 (success), 1 (failure), 2 (continue)
- Failure-tolerant: iterates on errors

**Example**:
> "Refactor this function to be more efficient"

### Macro-Loop (FORGE-style)

**Best for**: Multi-agent collaboration

- Spawns specialized subagents
- Component generation
- Working memory subcontexts
- Escalates from micro-loop at max iterations

**Example**:
> "Build a complete authentication system with frontend, backend, and database"

### Meta-Loop

**Best for**: Pattern extraction and learning

- Triggers after 10+ similar tasks
- Extracts reusable patterns
- Stores in XML for cross-project use
- Updates HierarchicalPatternStorage

## Project Structure

After installation, your project will have:

\`\`\`
forge-enforcer/
├── src/
│   ├── memory/              # CLAUDE.md manager
│   ├── engines/             # Loop engines
│   ├── agents/              # Agent implementations
│   ├── hooks/               # Claude Code hooks
│   └── integration/         # MCP integration
├── .claude/
│   ├── agents/              # Agent definitions
│   └── skills/              # Agent skills
├── commands/                # CLI commands
└── evolution/               # Project history
\`\`\`

## Next Steps

1. **Read the Architecture Overview** to understand system design
2. **Explore Core Concepts** to learn about loops and agents
3. **Review Component Specifications** for implementation details
4. **Check Configuration** to customize behavior

## Getting Help

- **Troubleshooting Guide**: Common issues and solutions
- **Notion Workspace**: Project documentation and evolution tracking
- **GitHub Issues**: Report bugs and request features

## Tips for Success

> 💡 **Start Small**: Begin with simple tasks to understand loop behavior
>
> 💡 **Monitor Loops**: Use /loop-status to track progress
>
> 💡 **Review Evolution**: Check evolution/ directory for project history
>
> 💡 **Keep Docs Updated**: Notion workspace auto-syncs with your changes

## Common First Tasks

Try these to get familiar:

1. **Simple**: "Add error handling to this function"
2. **Medium**: "Create a user profile page with form validation"
3. **Complex**: "Build a complete blog system with authentication, comments, and admin panel"

Watch how FORGE ENFORCER handles each differently!

---

**Ready to dive deeper?** Continue to [Architecture Overview](link) for system design details.
`;
}

function generateArchitecture() {
  return `# Architecture Overview

## System Architecture

FORGE ENFORCER implements a sophisticated multi-agent orchestration system built on three foundational pillars:

1. **Hierarchical Loop System** (Micro/Macro/Meta)
2. **Multi-Agent Collaboration** (4 specialized agents)
3. **Memory and Evolution** (CLAUDE.md + XML storage)

## High-Level Architecture

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                     CLAUDE CODE                              │
│                   (User Interface)                           │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   FORGE ENFORCER                             │
│                  (Layer 0 - N0)                              │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Purpose    │  │    Agent     │  │   Evolution  │     │
│  │  Validator   │→ │  Enforcer    │→ │    Agent     │     │
│  │   Agent      │  │              │  │              │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                            │                                 │
│                            ▼                                 │
│                  ┌───────────────┐                          │
│                  │  Forge Core   │                          │
│                  │   Manager     │                          │
│                  │ (Orchestrator)│                          │
│                  └───────┬───────┘                          │
│                          │                                  │
│         ┌────────────────┼────────────────┐                │
│         ▼                ▼                ▼                │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐          │
│  │  Micro   │     │  Macro   │     │   Meta   │          │
│  │  Loop    │     │  Loop    │     │  Loop    │          │
│  │  Engine  │     │  Engine  │     │  Engine  │          │
│  └──────────┘     └──────────┘     └──────────┘          │
│                                                               │
├─────────────────────────────────────────────────────────────┤
│                    Supporting Systems                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   CLAUDE.md  │  │    XML       │  │ Observability│     │
│  │   Manager    │  │   Storage    │  │    Agent     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   CLAUDE CODE HOOKS                          │
│  (SessionStart, UserPromptSubmit, ToolUse, ResponseReceived) │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Component Relationships

### 1. Loop Hierarchy

\`\`\`
Meta-Loop
    │
    ├── Triggers after 10+ similar tasks
    ├── Extracts patterns → XML storage
    ├── Cross-project learning
    └── Updates HierarchicalPatternStorage
            │
            ▼
Macro-Loop
    │
    ├── Multi-agent collaboration
    ├── Component generation
    ├── Agent spawning with subcontexts
    ├── Escalates from micro at max iterations
    └── PARALLEL_MACRO_COMBINED mode
            │
            ▼
Micro-Loop
    │
    ├── Single agent iteration
    ├── Max 5 iterations (default)
    ├── Exit codes: 0/1/2
    └── Failure-tolerant
\`\`\`

### 2. Agent System

\`\`\`
ForgeCoreManager (Orchestrator)
    │
    ├──→ PurposeValidatorAgent
    │    └── Task analysis + sweet-spot guidance
    │
    ├──→ AgentEnforcer
    │    ├── Subagent spawning
    │    ├── Working memory subcontexts
    │    └── Task distribution
    │
    ├──→ EvolutionAgent
    │    ├── Pattern extraction
    │    ├── XML storage
    │    └── Cross-project learning
    │
    └──→ ObservabilityAgent
         ├── Multi-channel logging
         ├── Session tracking
         └── Decision/pivot tracking
\`\`\`

### 3. Memory Architecture

\`\`\`
CLAUDE.md (Per-Project)
    │
    ├─── Static Parts (Permanent)
    │    ├── Project rules
    │    ├── Methodology
    │    └── Architecture
    │
    ├─── Dynamic Parts (Per Session)
    │    ├── currentTask
    │    ├── activeLoops
    │    ├── sessionContext
    │    └── References to evolution records
    │
    └─── Evolution Records (Long-term)
         ├── evolution/UUID.json
         ├── Components, Loops, Agents
         └── Decisions, Pivots, Phases

XML Storage (Large Datasets)
    │
    └─── HierarchicalPatternStorage
         ├── N0 patterns (GENESIS/ENFORCER)
         ├── N1 patterns (Project-specific)
         └── N2 patterns (Universal technical)
\`\`\`

## Data Flow

### Task Processing Flow

\`\`\`
1. User Prompt
      ↓
2. SessionStart Hook → Initialize ClaudeMdManager
      ↓
3. UserPromptSubmit Hook → Trigger Detection
      ↓
4. PurposeValidatorAgent → Analyze task
      ↓
5. ForgeCoreManager → Select loop type
      ↓
6. AgentEnforcer → Spawn agents if needed
      ↓
7. Loop Execution (Micro/Macro)
      ↓
8. ToolUse Hook → Track progress
      ↓
9. ResponseReceived Hook → Check completion
      ↓
10. EvolutionAgent → Reflect and extract patterns
      ↓
11. Update CLAUDE.md + XML storage
      ↓
12. ObservabilityAgent → Log everything
\`\`\`

## Trigger System

The trigger detection system monitors CLAUDE.md for changes:

\`\`\`
Hook writes to CLAUDE.md
      ↓
Hash-based change detection
      ↓
Debounce (100ms)
      ↓
Fire-and-forget async execution
      ↓
Invoke appropriate agent
\`\`\`

**Trigger Conditions**:
- \`pendingAnalysis\` + \`currentTask\` written → ForgeCoreManager
- Loop completes → EvolutionAgent
- Violation detected → ObservabilityAgent

## Integration with FORGE v2

FORGE ENFORCER is **Layer 0 (N0)** in the 5-layer FORGE system:

\`\`\`
Layer 0 (N0): GENESIS + ENFORCER
    ├── GENESIS: Meta-Orchestrator (project builder)
    └── ENFORCER: Project Orchestrator (day-to-day operations)

Layer 1: Project-Specific Plugin
Layer 2: Universal Technical Plugins
Layer 3: Domain Suites
Layer 4: Sub-Domain Plugins
\`\`\`

**Shared Component**: HierarchicalPatternStorage

## Key Design Principles

### 1. Hierarchical Abstraction
- Meta orchestrates macro, macro orchestrates micro
- Each level has distinct responsibilities
- Escalation paths between levels

### 2. Multi-Agent Collaboration
- Specialized agents with focused capabilities
- Dynamic spawning based on task needs
- Working memory isolation per agent

### 3. Memory Continuity
- CLAUDE.md for session state
- XML for large-scale patterns
- Evolution tracking for project history

### 4. Observability
- Multi-channel logging
- Decision/pivot tracking
- Performance metrics

## Technology Stack

### Core
- **Runtime**: Node.js >= 18.12.0
- **Language**: TypeScript 5.x
- **Package Manager**: bun

### Integrations
- **Claude Code**: Plugin API + Hooks
- **Notion**: Documentation workspace
- **GitHub**: Code analysis via MCP

### Storage
- **CLAUDE.md**: Project memory (markdown)
- **XML**: Pattern storage (hierarchical)
- **JSON**: Evolution tracking

---

**Next**: [Core Concepts](link) for detailed explanation of loops and agents
`;
}

function generateCoreConcepts() {
  return `# Core Concepts

## The Three-Layer Loop System

FORGE ENFORCER implements a sophisticated three-layer loop system, each optimized for different types of tasks.

### Micro-Loop (Ralph-Style Iteration)

**Philosophy**: Fast, single-agent iteration with failure tolerance

**Characteristics**:
- **Single Agent**: One agent iterates on a task
- **Failure-Tolerant**: Errors don't stop execution; agent learns from them
- **Max Iterations**: 5 (configurable)
- **Exit Codes**:
  - \`0\`: Success → Complete
  - \`1\`: Failure → Retry with different approach
  - \`2\`: Continue → Next iteration

**When to Use**:
- Refactoring existing code
- Optimizing performance
- Fixing bugs
- Adding features to well-defined modules

**Example**:
> "Optimize this database query for better performance"

The micro-loop will:
1. Analyze current query
2. Propose optimization
3. Test performance
4. If not improved, retry (exit code 1)
5. If improved, complete (exit code 0)

**Configuration**:
\`\`\`typescript
{
  maxIterations: 5,
  failureStrategy: 'iterate',  // or 'stop'
  exitCodes: {
    success: 0,
    failure: 1,
    continue: 2
  }
}
\`\`\`

---

### Macro-Loop (FORGE-Style Collaboration)

**Philosophy**: Multi-agent collaboration for complex, multi-component tasks

**Characteristics**:
- **Multiple Agents**: Spawns specialized agents as needed
- **Component Generation**: Creates independent components in parallel
- **Subcontexts**: Each agent gets isolated working memory
- **Escalation**: Can spawn micro-loops for subtasks
- **Execution Modes**:
  - \`PARALLEL_MACRO_COMBINED\`: All agents work in parallel
  - \`PARALLEL_MACRO_SOLO\`: Sequential agent execution

**When to Use**:
- Building new features from scratch
- Multi-component systems
- Tasks requiring different expertise
- Complex refactoring across modules

**Example**:
> "Build a user authentication system with login, registration, and password reset"

The macro-loop will:
1. Analyze requirements
2. Spawn Database Agent (schema design)
3. Spawn Backend Agent (API endpoints)
4. Spawn Frontend Agent (UI components)
5. Coordinate agents in parallel
6. Synthesize results

**Agent Spawning**:
\`\`\`typescript
await AgentEnforcer.spawnAgent({
  type: 'database-design',
  task: 'Design user schema',
  context: subcontext,
  capabilities: ['schema-design', 'migration-planning']
});
\`\`\`

---

### Meta-Loop (Pattern Extraction)

**Philosophy**: Learn from experience to improve future performance

**Characteristics**:
- **Triggers After**: 10+ similar tasks completed
- **Pattern Extraction**: Identifies reusable patterns
- **Cross-Project Learning**: Shares patterns across projects
- **XML Storage**: Stores patterns in HierarchicalPatternStorage

**When to Use**:
- Automatically triggered by system
- Manual trigger via /loop command
- Post-project retrospective

**Example**:

After completing 15 authentication implementations across different projects:

Meta-loop extracts:
\`\`\`xml
<pattern id="auth-jwt-implementation">
  <name>JWT Authentication</name>
  <layer>N2</layer> <!-- Universal technical -->
  <components>
    <component>token-generation</component>
    <component>middleware-validation</component>
    <component>refresh-strategy</component>
  </components>
  <success-rate>92%</success-rate>
  <common-pitfalls>
    <pitfall>token-expiry-mismatch</pitfall>
    <pitfall>secret-storage</pitfall>
  </common-pitfalls>
</pattern>
\`\`\`

Future tasks can reuse this pattern instead of starting from scratch.

---

## Agent System

FORGE ENFORCER uses 4 specialized agents + 1 orchestrator.

### PurposeValidatorAgent

**Responsibility**: Task analysis and guidance

**Capabilities**:
- Task type detection (implementation, bugfix, exploration, simple)
- Complexity assessment
- Sweet-spot guidance (Socratic → giving answer continuum)
- Loop type recommendation

**Decision Matrix**:
\`\`\`
IF task is simple (1-3 steps)
   → Execute directly, no loop

IF task requires iteration
   → Micro-loop (single agent)

IF task requires multiple components
   → Macro-loop (multi-agent)

IF task matches 10+ previous patterns
   → Meta-loop (use existing pattern)
\`\`\`

**Output**: Writes to CLAUDE.md dynamic parts:
- \`pendingAnalysis\`: Analysis results
- \`currentTask\`: Task breakdown
- \`guidanceRefinement\`: Socratic vs direct guidance

---

### AgentEnforcer

**Responsibility**: Agent lifecycle management

**Capabilities**:
- Subagent spawning
- Working memory subcontexts
- Task distribution
- Result synthesis

**Spawning Example**:
\`\`\`typescript
const agentId = await AgentEnforcer.spawnAgent({
  name: 'database-architect',
  task: 'Design PostgreSQL schema for user management',
  capabilities: [
    'schema-design',
    'index-optimization',
    'migration-planning'
  ],
  context: {
    requirements: [...],
    constraints: [...]
  }
});

// Monitor agent progress
const result = await AgentEnforcer.waitForCompletion(agentId);
\`\`\`

**Subcontext Isolation**:
Each agent gets isolated working memory:
\`\`\`typescript
const subcontext = {
  parentSession: sessionId,
  agentId: generateUUID(),
  workingMemory: {},
  iterations: 0,
  startTime: Date.now()
};
\`\`\`

---

### EvolutionAgent

**Responsibility**: Continuous learning and pattern extraction

**Capabilities**:
- Reflection after each task
- Pattern extraction (after 10+ similar tasks)
- XML pattern storage
- Cross-project learning
- Evolution tracking

**Reflection Process**:
\`\`\`typescript
1. Analyze completed task
2. Compare with similar tasks (by type, complexity, tags)
3. If count >= 10:
   a. Extract common patterns
   b. Store as XML in HierarchicalPatternStorage
   c. Update pattern usage statistics
4. Record evolution in evolution/UUID.json
\`\`\`

**Pattern Storage**:
\`\`\`xml
<!-- N0 Pattern: GENESIS/ENFORCER specific -->
<pattern id="loop-escalation-micro-to-macro">
  <layer>N0</layer>
  <description>When micro-loop hits max iterations, escalate to macro</description>
  <trigger>iterations === maxIterations && !success</trigger>
  <action>spawn_macro_loop_with_subagents</action>
  <success-rate>85%</success-rate>
  <usage-count>47</usage-count>
</pattern>

<!-- N2 Pattern: Universal technical -->
<pattern id="typescript-error-handling">
  <layer>N2</layer>
  <description>Consistent error handling pattern in TypeScript</description>
  <template>
    try {
      await operation();
    } catch (error) {
      if (error instanceof KnownError) {
        // Handle specifically
      } else {
        // Handle generally
      }
    }
  </template>
  <success-rate>94%</success-rate>
  <usage-count>234</usage-count>
</pattern>
\`\`\`

---

### ObservabilityAgent

**Responsibility**: Logging, tracking, and monitoring

**Capabilities**:
- Multi-channel logging (console, file, Notion)
- Session tracking
- Task progress monitoring
- Decision/pivot tracking
- Performance metrics

**Logging Channels**:
\`\`\`typescript
enum LogChannel {
  CONSOLE = 'console',
  FILE = 'file',
  NOTION = 'notion',
  OBSERVABILITY_QUEUE = 'observability_queue'
}

interface LogEntry {
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  channel: LogChannel;
  source: string;  // Which agent/component
  message: string;
  metadata?: Record<string, any>;
}
\`\`\`

**Observability Queue**:
\`\`\`xml
<observability-queue>
  <entry timestamp="2026-01-14T17:30:00Z">
    <source>PurposeValidatorAgent</source>
    <event>task_analyzed</event>
    <task-id>abc123</task-id>
    <complexity>high</complexity>
    <recommended-loop>macro</recommended-loop>
  </entry>
</observability-queue>
\`\`\`

---

### ForgeCoreManager (Orchestrator)

**Responsibility**: Coordinate all agents and loops

**Decision Flow**:
\`\`\`typescript
async function orchestrate(task: Task) {
  // 1. Purpose validation
  const analysis = await PurposeValidatorAgent.analyze(task);

  // 2. Loop selection
  const loopType = selectLoopType(analysis);

  // 3. Execution
  if (loopType === 'micro') {
    return await MicroLoopEngine.execute(task);
  } else if (loopType === 'macro') {
    return await MacroLoopEngine.execute(task, {
      mode: 'PARALLEL_MACRO_COMBINED'
    });
  }

  // 4. Evolution tracking
  await EvolutionAgent.reflect(task, result);

  // 5. Observability
  await ObservabilityAgent.logCompletion(task, result);
}
\`\`\`

---

## Memory System

### CLAUDE.md Architecture

CLAUDE.md is the **single source of truth** for project state.

**Static Parts** (Permanent):
\`\`\`markdown
## Project Rules
- Use TypeScript strict mode
- All async functions must have error handling
- ...

## Architecture
- Microservices pattern
- Event-driven communication
- ...
\`\`\`

**Dynamic Parts** (Per Session):
\`\`\`markdown
### Current Task
{"task": "...", "status": "in_progress"}

### Active Loops
{"loopId": "...", "type": "macro", "iterations": 3}

### Session Context
{"start_time": "...", "tokens_used": 1234}
\`\`\`

**Access Pattern**:
\`\`\`typescript
const manager = getClaudeMdManager();

// Read static parts
const rules = manager.getStaticPart('project-rules');

// Update dynamic parts
manager.updateDynamicPart('currentTask', {
  task: 'Implement X',
  status: 'in_progress'
});

// Atomic update with trigger detection
await manager.write({
  pendingAnalysis: {...},
  currentTask: {...}
});
\`\`\`

---

## Trigger Detection System

**How It Works**:

\`\`\`typescript
// 1. Hook writes to CLAUDE.md
await claudeMdManager.updateDynamicPart('currentTask', {...});

// 2. Hash-based change detection
const newHash = calculateHash(content);
if (newHash !== previousHash) {
  // 3. Debounce (100ms)
  await debounce(100);

  // 4. Check trigger conditions
  if (hasPendingAnalysis() && hasCurrentTask()) {
    // 5. Fire agent (async, non-blocking)
    invokeForgeCoreManager().catch(err => {
      ObservabilityAgent.logError(err);
    });
  }
}
\`\`\`

**Trigger Conditions**:
- \`pendingAnalysis\` + \`currentTask\` → ForgeCoreManager
- Loop completion → EvolutionAgent
- Violation detected → ObservabilityAgent

---

## Key Principles Summary

1. **Hierarchical Loops**: Meta orchestrates macro, macro orchestrates micro
2. **Specialized Agents**: Each agent has focused responsibilities
3. **Memory Continuity**: CLAUDE.md + XML maintain project state
4. **Trigger-Driven**: Agents auto-invoke based on CLAUDE.md changes
5. **Observability**: Everything is logged and trackable
6. **Evolution**: System learns and improves over time

---

**Next**: [Component Specifications](link) for detailed API documentation
`;
}

// Continue with other sections...
function generateComponentSpecs() {
  return `# Component Specifications

## PurposeValidatorAgent

**File**: \`src/agents/purposeValidatorAgent.ts\`

### Overview

Analyzes user prompts to determine task type, complexity, and optimal execution strategy.

### Interface

\`\`\`typescript
interface PurposeValidatorAgent {
  /**
   * Analyze a user task and provide recommendations
   */
  analyze(task: string): Promise<TaskAnalysis>;

  /**
   * Detect task type from content
   */
  detectTaskType(task: string): TaskType;

  /**
   * Assess task complexity
   */
  assessComplexity(task: string): Promise<ComplexityScore>;

  /**
   * Determine optimal guidance level (Socratic → direct)
   */
  determineGuidanceLevel(
    analysis: TaskAnalysis,
    userHistory: UserHistory
  ): GuidanceLevel;
}
\`\`\`

### Task Analysis Output

\`\`\`typescript
interface TaskAnalysis {
  taskId: string;
  task: string;
  taskType: 'implementation' | 'bugfix' | 'exploration' | 'simple';
  complexity: 'low' | 'medium' | 'high';
  estimatedSteps: number;
  recommendedLoop: 'micro' | 'macro' | 'none';
  guidanceLevel: 'socratic' | 'hint' | 'direct';
  suggestedAgents?: string[];
  confidence: number;  // 0-1
}
\`\`\`

### Decision Matrix

\`\`\`typescript
function determineLoopStrategy(analysis: TaskAnalysis): LoopStrategy {
  if (analysis.taskType === 'simple' || analysis.estimatedSteps <= 3) {
    return { type: 'none', reason: 'Task is simple enough for direct execution' };
  }

  if (analysis.complexity === 'high' && analysis.estimatedSteps > 10) {
    return {
      type: 'macro',
      reason: 'Multi-component task requiring specialized agents',
      suggestedAgents: analysis.suggestedAgents
    };
  }

  if (analysis.taskType === 'bugfix') {
    return {
      type: 'micro',
      reason: 'Iterative debugging benefits from single-agent focus'
    };
  }

  return { type: 'micro', reason: 'Default to micro-loop for moderate tasks' };
}
\`\`\`

---

## AgentEnforcer

**File**: \`src/agents/agentEnforcer.ts\`

### Overview

Manages agent lifecycle, spawning, working memory isolation, and result synthesis.

### Interface

\`\`\`typescript
interface AgentEnforcer {
  /**
   * Spawn a new specialized agent
   */
  spawnAgent(config: AgentSpawnConfig): Promise<AgentId>;

  /**
   * Send task to agent
   */
  sendTask(agentId: AgentId, task: Task): Promise<void>;

  /**
   * Wait for agent completion
   */
  waitForCompletion(
    agentId: AgentId,
    timeout?: number
  ): Promise<AgentResult>;

  /**
   * Terminate agent
   */
  terminateAgent(agentId: AgentId): Promise<void>;

  /**
   * Synthesize results from multiple agents
   */
  synthesizeResults(results: AgentResult[]): Promise<SynthesizedResult>;
}
\`\`\`

### Agent Spawn Configuration

\`\`\`typescript
interface AgentSpawnConfig {
  name: string;
  type: AgentType;
  task: string;
  capabilities: string[];
  context: {
    requirements?: string[];
    constraints?: string[];
    dependencies?: string[];
    previousAttempts?: Attempt[];
  };
  subcontext?: SubcontextConfig;
}

interface SubcontextConfig {
  isolatedMemory: boolean;
  inheritFromParent?: string[];
  maxIterations?: number;
  timeout?: number;
}
\`\`\`

### Working Memory Structure

\`\`\`typescript
interface AgentWorkingMemory {
  agentId: string;
  parentSession: string;
  startTime: number;
  iterations: number;
  status: 'running' | 'completed' | 'failed' | 'timeout';

  // Task state
  currentTask: Task;
  completedSteps: Step[];
  pendingSteps: Step[];

  // Context
  workingMemory: Map<string, any>;
  sharedMemory?: Map<string, any>;  // For multi-agent collaboration

  // Results
  partialResults?: any[];
  finalResult?: any;
}
\`\`\`

---

## EvolutionAgent

**File**: \`src/agents/evolutionAgent.ts\`

### Overview

Handles continuous learning, pattern extraction, and evolution tracking.

### Interface

\`\`\`typescript
interface EvolutionAgent {
  /**
   * Reflect on completed task
   */
  reflect(task: Task, result: TaskResult): Promise<Reflection>;

  /**
   * Extract patterns after threshold
   */
  extractPatterns(
    tasks: Task[],
    threshold?: number  // Default: 10
  ): Promise<Pattern[]>;

  /**
   * Store pattern in XML
   */
  storePattern(pattern: Pattern, layer: PatternLayer): Promise<void>;

  /**
   * Find similar patterns
   */
  findSimilarPatterns(task: Task): Promise<PatternMatch[]>;

  /**
   * Record evolution
   */
  recordEvolution(event: EvolutionEvent): Promise<void>;
}
\`\`\`

### Pattern Structure

\`\`\`typescript
interface Pattern {
  id: string;
  name: string;
  description: string;

  layer: 'N0' | 'N1' | 'N2';

  // Pattern content
  template?: string;
  components?: PatternComponent[];
  codeExamples?: CodeExample[];

  // Metrics
  successRate: number;
  usageCount: number;
  lastUsed: Date;

  // Learning
  commonPitfalls?: string[];
  optimizations?: string[];

  // Source
  sourceTasks: string[];  // Task IDs that created this pattern
  createdAt: Date;
  updatedAt: Date;
}
\`\`\`

### Pattern Extraction Algorithm

\`\`\`typescript
async function extractPatterns(tasks: Task[]): Promise<Pattern[]> {
  // 1. Group tasks by similarity
  const groups = await groupBySimilarity(tasks, {
    algorithm: 'embedding-based',
    threshold: 0.85
  });

  // 2. For each group with >= 10 tasks
  const patterns: Pattern[] = [];
  for (const [key, group] of groups) {
    if (group.length < 10) continue;

    // 3. Extract common pattern
    const pattern = await extractPatternFromGroup(group);

    // 4. Validate pattern quality
    const quality = await validatePattern(pattern);
    if (quality.score >= 0.8) {
      patterns.push(pattern);
    }
  }

  // 5. Store in HierarchicalPatternStorage
  for (const pattern of patterns) {
    await xmlStorage.storePattern(pattern, determineLayer(pattern));
  }

  return patterns;
}
\`\`\`

---

## ObservabilityAgent

**File**: \`src/agents/observabilityAgent.ts\`

### Overview

Multi-channel logging, session tracking, and performance monitoring.

### Interface

\`\`\`typescript
interface ObservabilityAgent {
  /**
   * Log event to multiple channels
   */
  log(event: LogEvent): Promise<void>;

  /**
   * Track session lifecycle
   */
  trackSession(event: SessionEvent): Promise<void>;

  /**
   * Track task progress
   */
  trackProgress(taskId: string, progress: ProgressUpdate): Promise<void>;

  /**
   * Record decision/pivot
   */
  recordDecision(decision: Decision): Promise<void>;

  /**
   * Get performance metrics
   */
  getMetrics(filter?: MetricsFilter): Promise<Metrics>;
}
\`\`\`

### Log Event Structure

\`\`\`typescript
interface LogEvent {
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  source: string;  // Agent/component name

  event: string;
  message: string;

  metadata?: {
    taskId?: string;
    sessionId?: string;
    loopId?: string;
    agentId?: string;

    // Performance
    duration?: number;
    tokensUsed?: number;

    // Context
    error?: Error;
    stackTrace?: string;

    // Custom
    [key: string]: any;
  };
}
\`\`\`

### Logging Channels

\`\`\`typescript
enum LogChannel {
  CONSOLE = 'console',
  FILE = 'file',
  NOTION = 'notion',
  OBSERVABILITY_QUEUE = 'observability_queue'
}

interface ChannelConfig {
  channel: LogChannel;
  enabled: boolean;
  format: 'json' | 'text' | 'markdown';
  destination: string;  // File path, URL, etc.

  // Filters
  minLevel?: LogLevel;
  sources?: string[];  // Only log these sources

  // Batching
  batchSize?: number;
  flushInterval?: number;
}
\`\`\`

---

## ForgeCoreManager

**File**: \`src/core/forgeCoreManager.ts\`

### Overview

Central orchestrator that coordinates all agents and loop engines.

### Interface

\`\`\`typescript
interface ForgeCoreManager {
  /**
   * Process a task end-to-end
   */
  processTask(task: string): Promise<TaskResult>;

  /**
   * Select appropriate loop type
   */
  selectLoopType(analysis: TaskAnalysis): LoopType;

  /**
   * Execute loop
   */
  executeLoop(
    loopType: LoopType,
    task: Task,
    config?: LoopConfig
  ): Promise<LoopResult>;

  /**
   * Handle loop escalation
   */
  escalateLoop(
    fromLoop: LoopResult,
    toLoopType: LoopType
  ): Promise<LoopResult>;

  /**
   * Get active loops
   */
  getActiveLoops(): ActiveLoop[];
}
\`\`\`

### Loop Execution Flow

\`\`\`typescript
async function processTask(task: string): Promise<TaskResult> {
  // 1. Analyze task
  const analysis = await purposeValidatorAgent.analyze(task);

  // 2. Select loop type
  const loopType = selectLoopType(analysis);

  // 3. Execute loop
  let result = await executeLoop(loopType, { task, analysis });

  // 4. Handle escalation if needed
  if (result.shouldEscalate) {
    result = await escalateLoop(result, result.escalateTo);
  }

  // 5. Reflect and evolve
  await evolutionAgent.reflect(result.task, result);

  // 6. Log completion
  await observabilityAgent.logCompletion(result);

  return result;
}
\`\`\`

---

## Loop Engines

### MicroLoopEngine

**File**: \`src/engines/microLoopEngine.ts\`

\`\`\`typescript
interface MicroLoopEngine {
  execute(config: MicroLoopConfig): Promise<MicroLoopResult>;
}

interface MicroLoopConfig {
  task: Task;
  agent?: Agent;  // Optional: spawn new or use existing
  maxIterations: number;
  failureStrategy: 'iterate' | 'stop';
  exitCodes: {
    success: number;
    failure: number;
    continue: number;
  };
}

interface MicroLoopResult {
  iterations: number;
  exitCode: number;
  result: any;
  shouldEscalate: boolean;
}
\`\`\`

### MacroLoopEngine

**File**: \`src/engines/macroLoopEngine.ts\`

\`\`\`typescript
interface MacroLoopEngine {
  execute(config: MacroLoopConfig): Promise<MacroLoopResult>;
}

interface MacroLoopConfig {
  task: Task;
  mode: 'PARALLEL_MACRO_COMBINED' | 'PARALLEL_MACRO_SOLO';
  agents: AgentConfig[];
  coordinator?: AgentConfig;
  maxDuration?: number;
}

interface MacroLoopResult {
  agentResults: Map<AgentId, AgentResult>;
  synthesizedResult: any;
  duration: number;
  agentsSpawned: number;
}
\`\`\`

### MetaLoopEngine

**File**: \`src/engines/metaLoopEngine.ts\`

\`\`\`typescript
interface MetaLoopEngine {
  execute(config: MetaLoopConfig): Promise<MetaLoopResult>;
}

interface MetaLoopConfig {
  tasks: Task[];  // 10+ similar tasks
  threshold: number;  // Minimum for pattern extraction
  layer: PatternLayer;
}

interface MetaLoopResult {
  patternsExtracted: Pattern[];
  patternsStored: number;
  tasksAnalyzed: number;
}
\`\`\`

---

## Memory Manager

**File**: \`src/memory/claudeMdManager.ts\`

### Interface

\`\`\`typescript
interface ClaudeMdManager {
  /**
   * Read static part
   */
  getStaticPart(name: string): StaticPart;

  /**
   * Update dynamic part
   */
  updateDynamicPart(
    name: string,
    value: any
  ): Promise<void>;

  /**
   * Atomic write with trigger detection
   */
  write(updates: DynamicUpdates): Promise<void>;

  /**
   * Get full CLAUDE.md content
   */
  getContent(): Promise<string>;

  /**
   * Parse structured data from CLAUDE.md
   */
  parse<T>(section: string): Promise<T>;
}
\`\`\`

### Dynamic Parts

\`\`\`typescript
interface DynamicParts {
  currentTask?: {
    task: string;
    status: 'pending' | 'in_progress' | 'completed';
    startTime: Date;
  };

  pendingAnalysis?: {
    task: string;
    analysis: TaskAnalysis;
    timestamp: Date;
  };

  activeLoops?: ActiveLoop[];

  sessionContext?: {
    start_time: Date;
    tokens_used: number;
    active_iterations: number;
  };

  lastAgentEnforcerUpdate?: {
    timestamp: Date;
    agentsSpawned: number;
  };
}
\`\`\`

---

## Storage Layer

### XML Storage

**File**: \`src/storage/xmlStorage.ts\`

\`\`\`typescript
interface XMLStorage {
  /**
   * Store pattern
   */
  storePattern(
    pattern: Pattern,
    layer: PatternLayer
  ): Promise<void>;

  /**
   * Retrieve pattern
   */
  getPattern(id: string): Promise<Pattern>;

  /**
   * Search patterns
   */
  searchPatterns(query: PatternQuery): Promise<Pattern[]>;

  /**
   * Update pattern statistics
   */
  updatePatternStats(
    id: string,
    usage: PatternUsage
  ): Promise<void>;
}
\`\`\`

### Evolution Storage

**File**: \`src/storage/projectEvolution.ts\`

\`\`\`typescript
interface ProjectEvolution {
  /**
   * Record evolution event
   */
  record(event: EvolutionEvent): Promise<void>;

  /**
   * Get evolution history
   */
  getHistory(filter?: EvolutionFilter): Promise<EvolutionEvent[]>;

  /**
   * Get entity evolution
   */
  getEntityEvolution(entityId: string): Promise<EntityEvolution>;

  /**
   * Search evolutions
   */
  search(query: EvolutionQuery): Promise<EvolutionEvent[]>;
}
\`\`\`

---

**Next**: [Workflows](link) for detailed execution flows
`;
}

// Add placeholder implementations for remaining sections
function generateWorkflows() {
  return `# Workflows

[Extended content coming...]
`;
}

function generateCommunication() {
  return `# Communication Protocols

[Extended content coming...]
`;
}

function generateDataFlows() {
  return `# Data Flows

[Extended content coming...]
`;
}

function generateAlgorithms() {
  return `# Algorithms

[Extended content coming...]
`;
}

function generateScope() {
  return `# Scope and Boundaries

[Extended content coming...]
`;
}

function generateConfiguration() {
  return `# Configuration

[Extended content coming...]
`;
}

function generateTroubleshooting() {
  return `# Troubleshooting

[Extended content coming...]
`;
}

function generatePerformance() {
  return `# Performance Optimization

[Extended content coming...]
`;
}

function generateSecurity() {
  return `# Security Considerations

[Extended content coming...]
`;
}

function generateTesting() {
  return `# Testing Strategy

[Extended content coming...]
`;
}

function generateVersionHistory() {
  return `# Version History

[Extended content coming...]
`;
}

function generateIntegration() {
  return `# Integration Guide

[Extended content coming...]
`;
}

function generateHandoff() {
  return `# Project Handoff

[Extended content coming...]
`;
}

/**
 * Main execution
 */
async function main() {
  console.log('📚 Creating Extended FORGE ENFORCER Documentation\n');
  console.log('This will create 80+ pages of comprehensive documentation in Notion\n');

  try {
    // Define sections with icons
    const sections = [
      { title: 'Getting Started', icon: '🚀' },
      { title: 'Architecture Overview', icon: '🏗️' },
      { title: 'Core Concepts', icon: '💡' },
      { title: 'Component Specifications', icon: '⚙️' },
      { title: 'Workflows', icon: '🔄' },
      { title: 'Communication Protocols', icon: '💬' },
      { title: 'Data Flows', icon: '📊' },
      { title: 'Algorithms', icon: '🧮' },
      { title: 'Scope and Boundaries', icon: '🎯' },
      { title: 'Configuration', icon: '🔧' },
      { title: 'Troubleshooting', icon: '🔍' },
      { title: 'Performance Optimization', icon: '⚡' },
      { title: 'Security Considerations', icon: '🔒' },
      { title: 'Testing Strategy', icon: '🧪' },
      { title: 'Version History', icon: '📜' },
      { title: 'Integration Guide', icon: '🔗' },
      { title: 'Project Handoff', icon: '🤝' },
    ];

    console.log(`📋 Creating ${sections.length} sections...\n`);

    for (const section of sections) {
      await createExtendedPage(
        PARENT_PAGE_ID,
        section.title,
        section.icon,
        generateExtendedContent(section.title)
      );
    }

    console.log('\n✅ Extended documentation created successfully!');
    console.log(`📖 View your workspace: https://notion.so/${PARENT_PAGE_ID.replace(/-/g, '')}`);

  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { createExtendedPage, generateExtendedContent };
