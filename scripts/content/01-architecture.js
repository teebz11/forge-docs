/**
 * ARCHITECTURE SECTION CONTENT
 */

module.exports = {
  title: 'Architecture',
  icon: '🏗️',
  description: 'System architecture, design, and integration patterns',
  children: [
    {
      title: 'System Overview',
      content: `
# System Overview

High-level architecture of FORGE ENFORCER.

---

## 🎯 What is FORGE ENFORCER?

FORGE ENFORCER is a **Claude Code plugin** that implements a sophisticated loop orchestration system with three layers of execution:

### Three-Layer Loop System

\`\`\`
┌─────────────────────────────────────────────────────┐
│                   Meta-Loop                         │
│          (Pattern Extraction & Learning)            │
└──────────────────┬──────────────────────────────────┘
                   │ Escalation
┌──────────────────▼──────────────────────────────────┐
│                  Macro-Loop                         │
│       (Component Generation & Agent Spawning)       │
└──────────────────┬──────────────────────────────────┘
                   │ Escalation
┌──────────────────▼──────────────────────────────────┐
│                  Micro-Loop                         │
│           (Fast Iterative Refinement)               │
└─────────────────────────────────────────────────────┘
\`\`\`

### Core Components

1. **Loop Engines** - Micro, Macro, Meta execution engines
2. **Agent System** - 4 specialized agents + orchestrator
3. **Memory System** - CLAUDE.md + Evolution tracking
4. **Trigger Detection** - Automatic agent invocation
5. **Observability** - Complete logging and tracking

---

## 🏗️ Architecture Diagram

\`\`\`
Claude Code Session
    │
    ├─► User submits prompt
    │        │
    │        ▼
    │   ┌─────────────────────────────────┐
    │   │  UserPromptSubmit Hook          │
    │   │  - Detects task keywords        │
    │   │  - Writes currentTask           │
    │   └─────────────┬───────────────────┘
    │                 │
    │                 ▼
    │   ┌─────────────────────────────────┐
    │   │  Trigger Detection              │
    │   │  - Detects currentTask write    │
    │   │  - Fires PurposeValidatorAgent  │
    │   └─────────────┬───────────────────┘
    │                 │
    │                 ▼
    │   ┌─────────────────────────────────┐
    │   │  ForgeCoreManager               │
    │   │  - Analyzes task                │
    │   │  - Selects loop type            │
    │   │  - Writes coordinatorPlan       │
    │   └─────────────┬───────────────────┘
    │                 │
    │                 ▼
    │   ┌─────────────────────────────────┐
    │   │  Loop Execution                 │
    │   │  - Micro or Macro               │
    │   │  - Iterative refinement         │
    │   │  - Component generation         │
    │   └─────────────┬───────────────────┘
    │                 │
    │                 ▼
    │   ┌─────────────────────────────────┐
    │   │  EvolutionAgent                  │
    │   │  - Reflects on execution         │
    │   │  - Extracts patterns            │
    │   │  - Updates evolution records    │
    │   └─────────────┬───────────────────┘
    │                 │
    │                 ▼
    │   ┌─────────────────────────────────┐
    │   │  ObservabilityAgent             │
    │   │  - Logs everything              │
    │   │  - Tracks metrics               │
    │   │  - Records violations           │
    │   └─────────────────────────────────┘
\`\`\`

---

## 🎯 Key Design Principles

### 1. Separation of Concerns
Each component has a single, well-defined responsibility:
- **Hooks** - Detect events only
- **TriggerDetector** - Detect changes only
- **Agents** - Execute logic only
- **Storage** - Persist data only

### 2. Loose Coupling
Components communicate through CLAUDE.md:
- No direct component-to-component calls
- All communication via shared memory
- Easy to test and replace components

### 3. Event-Driven
Everything is triggered by events:
- User prompt → Task analysis
- CLAUDE.md write → Trigger detection
- Loop completion → Reflection
- Any event → Logging

### 4. Complete Tracking
Nothing is lost:
- Every decision is recorded
- Every component is tracked
- Every violation is logged
- Complete audit trail

---

## 📊 Data Flow

### Request Flow

\`\`\`
User Request
    ↓
UserPromptSubmit Hook
    ↓
Write currentTask to CLAUDE.md
    ↓
TriggerDetector detects change
    ↓
PurposeValidatorAgent analyzes
    ↓
Write pendingAnalysis to CLAUDE.md
    ↓
TriggerDetector detects change
    ↓
ForgeCoreManager coordinates
    ↓
Write coordinatorPlan to CLAUDE.md
    ↓
TriggerDetector detects change
    ↓
AgentEnforcer executes loop
    ↓
Write results to CLAUDE.md
    ↓
EvolutionAgent reflects
    ↓
ObservabilityAgent logs
\`\`\`

### Memory Flow

\`\`\`
Session Memory (CLAUDE.md - Dynamic Parts)
    ↓ Quick Access
Evolution Memory (evolution/ directory)
    ↓ Long-term Storage
Pattern Memory (XML files)
    ↓ Cross-Project Learning
\`\`\`

---

## 🔄 Integration Points

### Claude Code Hooks
- \`SessionStart\` - Initialize session
- \`UserPromptSubmit\` - Detect tasks
- \`ToolUse\` - Monitor tool usage
- \`ResponseReceived\` - Check completion

### FORGE v2 Integration
- **Layer N0** - Project Orchestrator
- **GENESIS** - Meta-Orchestrator collaboration
- **HierarchicalPatternStorage** - Shared patterns

### External Systems
- **Notion** - Documentation storage (optional)
- **GitHub** - Code search via OctoCode/Notion MCP
- **File System** - Project evolution tracking

---

## 🎯 System Boundaries

### In Scope
- Task execution and loop management
- Agent spawning and coordination
- Project evolution tracking
- Memory management (CLAUDE.md)
- Trigger detection and agent invocation
- Observability and logging

### Out of Scope
- Code compilation/building
- Test execution
- Deployment
- External API calls (except documentation)
- Network operations

---

**See Also**:
- [[🏗️ Component Architecture]] - Detailed component design
- [[📊 Data Flows]] - Complete data flow diagrams
- [[🔌 Communication Protocols]] - Integration patterns
      `.trim(),
    },
    {
      title: 'Component Architecture',
      content: `
# Component Architecture

Detailed architecture of each component in FORGE ENFORCER.

---

## 📦 Component Overview

\`\`\`
forge-enforcer/
├── Hooks (4)
│   ├── SessionStart
│   ├── UserPromptSubmit
│   ├── ToolUse
│   └── ResponseReceived
│
├── Agents (5)
│   ├── PurposeValidatorAgent
│   ├── AgentEnforcer
│   ├── EvolutionAgent
│   ├── ObservabilityAgent
│   └── ForgeCoreManager (Orchestrator)
│
├── Loop Engines (3)
│   ├── MicroLoopEngine
│   ├── MacroLoopEngine
│   └── MetaLoopEngine
│
├── Storage (3)
│   ├── ClaudeMdManager
│   ├── ProjectEvolutionTracker
│   └── XMLStorage
│
└── Integration (2)
    ├── TriggerDetector
    └── AgentIntegration
\`\`\`

---

## 🎣 Hooks

### SessionStart Hook
**File**: \`src/hooks/sessionStart.ts\`

**Purpose**: Initialize CLAUDE.md and session

**Responsibilities**:
- Create CLAUDE.md if not exists
- Reset dynamic parts (fresh session)
- Initialize session context
- Log session start

**Triggers**: Once when Claude Code session starts

**Outputs**:
- CLAUDE.md created/updated
- Session context initialized

### UserPromptSubmit Hook
**File**: \`src/hooks/userPromptSubmit.ts\`

**Purpose**: Detect tasks and trigger analysis

**Responsibilities**:
- Read user prompt
- Detect loop keywords
- Invoke PurposeValidatorAgent
- Write currentTask to CLAUDE.md

**Triggers**: After every user prompt

**Outputs**:
- \`currentTask\` written to CLAUDE.md
- \`pendingAnalysis\` written to CLAUDE.md

### ToolUse Hook
**File**: \`src/hooks/toolUse.ts\`

**Purpose**: Monitor tool usage for violations

**Responsibilities**:
- Check tool being used
- Validate against rules
- Check for security issues
- Track resource usage

**Triggers**: Before every tool use

**Outputs**:
- Violations recorded if found
- Metrics updated

### ResponseReceived Hook
**File**: \`src/hooks/responseReceived.ts\`

**Purpose**: Check completion and trigger escalation

**Responsibilities**:
- Check if task complete
- Detect stuck patterns
- Trigger escalation if needed
- Update loop state

**Triggers**: After every response

**Outputs**:
- Loop state updated
- Escalation triggered if needed

---

## 🤖 Agents

### PurposeValidatorAgent
**File**: \`.claude/agents/purpose-validator.md\`

**Purpose**: Analyze tasks and determine approach

**Responsibilities**:
- Detect task type (implementation/bugfix/exploration/simple)
- Analyze complexity
- Generate guidance
- Ask clarifying questions

**Triggers**: When \`currentTask\` written to CLAUDE.md

**Outputs**:
- Task type and complexity
- Guidance for loop execution
- Clarification questions (if needed)

### AgentEnforcer
**File**: \`.claude/agents/agent-enforcer.md\`

**Purpose**: Spawn and manage subagents

**Responsibilities**:
- Spawn specialized subagents
- Create isolated subcontexts
- Distribute tasks
- Synthesize results

**Triggers**: When \`coordinatorPlan\` written to CLAUDE.md

**Outputs**:
- Spawned agents
- Working memory updates
- Synthesized results

### EvolutionAgent
**File**: \`.claude/agents/evolution-agent.md\`

**Purpose**: Reflect and extract patterns

**Responsibilities**:
- Reflect on loop execution
- Extract patterns
- Update evolution records
- Generate recommendations

**Triggers**: When loop completes

**Outputs**:
- Extracted patterns
- Evolution records updated
- Recommendations

### ObservabilityAgent
**File**: \`.claude/agents/observability-agent.md\`

**Purpose**: Log everything

**Responsibilities**:
- Track sessions
- Track tasks
- Track decisions
- Track violations
- Track pivots

**Triggers**: On every event

**Outputs**:
- Observability queue updated
- Log files written
- Metrics recorded

### ForgeCoreManager
**File**: \`.claude/agents/forge-core-manager.md\`

**Purpose**: Orchestrate all agents

**Responsibilities**:
- Analyze tasks
- Decide loop type (micro vs macro)
- Coordinate agent execution
- Manage escalation

**Triggers**: When \`pendingAnalysis\` exists

**Outputs**:
- \`coordinatorPlan\` written to CLAUDE.md
- Loop execution triggered

---

## ⚙️ Loop Engines

### MicroLoopEngine
**File**: \`src/engines/microLoopEngine.ts\`

**Purpose**: Fast iterative refinement

**Algorithm**:
\`\`\`typescript
while (iterations < maxIterations) {
  result = agent.attempt(task, context);

  if (result.exitCode === SUCCESS) break;
  if (result.exitCode === FAILURE) break;
  if (result.exitCode === CONTINUE) continue;

  iterations++;
}
\`\`\`

**Characteristics**:
- Single agent
- Max 5 iterations
- Failure-tolerant
- Fast feedback

### MacroLoopEngine
**File**: \`src/engines/macroLoopEngine.ts\`

**Purpose**: Complex multi-agent collaboration

**Algorithm**:
\`\`\`typescript
// Phase 1: Spawn agents
agents = spawnAgents(task.complexity);

// Phase 2: Execute (parallel or sequential)
if (mode === 'PARALLEL_COMBINED') {
  results = executeParallelWithManager(agents);
} else if (mode === 'PARALLEL_SOLO') {
  results = executeParallelIndependent(agents);
}

// Phase 3: Synthesize
final = synthesize(results);
\`\`\`

**Characteristics**:
- Multiple agents
- Component generation
- Agent spawning
- Subcontext isolation

### MetaLoopEngine
**File**: \`src/engines/metaLoopEngine.ts\`

**Purpose**: Pattern extraction and learning

**Algorithm**:
\`\`\`typescript
if (similarTasks >= 10) {
  patterns = extractPatterns(taskHistory);

  for (pattern of patterns) {
    if (pattern.successRate > 0.8) {
      storePattern(pattern);
    }
  }
}
\`\`\`

**Characteristics**:
- Automatic (no user trigger)
- Cross-project learning
- XML pattern storage
- Long-term memory

---

## 💾 Storage Systems

### ClaudeMdManager
**File**: \`src/memory/claudeMdManager.ts\`

**Purpose**: Manage CLAUDE.md read/write

**API**:
\`\`\`typescript
read()                    // Read entire file
readDynamic(section)       // Read specific section
writeDynamic(section, data) // Write section
resolveReferences()        // Resolve @logs/ references
\`\`\`

**Features**:
- Static/dynamic separation
- XML storage integration
- Reference resolution
- Singleton pattern

### ProjectEvolutionTracker
**File**: \`src/storage/projectEvolution.ts\`

**Purpose**: Track project evolution

**API**:
\`\`\`typescript
add(record)                // Add record
findByType(type)           // Find by type
findByTag(tag)             // Find by tag
findBySession(session)     // Find by session
search(filters)            // Complex search
getTimeline(limit)         // Recent events
\`\`\`

**Record Types**:
- ComponentRecord
- LoopRecord
- AgentRecord
- ViolationRecord
- DecisionRecord
- PhaseRecord
- PivotRecord

### XMLStorage
**File**: \`src/storage/xmlStorage.ts\`

**Purpose**: Store large datasets in XML

**API**:
\`\`\`typescript
write(key, data)           // Write data
read(key)                  // Read data
exists(key)                // Check existence
list()                     // List all files
\`\`\`

**Use Cases**:
- Loop history (large)
- Observability queue (large)
- Violations (many)
- Generated components (many)

---

## 🔌 Integration Components

### TriggerDetector
**File**: \`src/integration/triggerDetection.ts\`

**Purpose**: Detect CLAUDE.md changes and fire agents

**Algorithm**:
\`\`\`typescript
onCLAUDEMdWrite(field, value) {
  const newHash = computeHash(value);

  if (hashes[field] !== newHash) {
    hashes[field] = newHash;
    scheduleTrigger(field);  // Debounced
  }
}

processTriggers() {
  for (field of changedFields) {
    callbacks[field]();
  }
}
\`\`\`

**Features**:
- Hash-based change detection
- Debouncing (100ms)
- Fire-and-forget async
- Multiple field watching

### AgentIntegration
**File**: \`src/integration/agentIntegration.ts\`

**Purpose**: Integrate agents with CLAUDE.md

**API**:
\`\`\`typescript
invokePurposeValidator()    // Analyze task
invokeAgentEnforcer()       // Spawn agents
invokeEvolutionAgent()      // Reflect & extract
invokeObservabilityAgent()  // Log everything
\`\`\`

**Features**:
- Agent invocation helpers
- CLAUDE.md integration
- Error handling
- Logging

---

## 🎯 Component Relationships

\`\`\`
┌─────────────────────────────────────────────────────┐
│                   CLAUDE.md                         │
│  (Shared Memory - All Communication Goes Here)      │
└────────┬──────────────┬──────────────┬──────────────┘
         │              │              │
    ┌────▼────┐   ┌────▼────┐   ┌────▼────┐
    │  Hooks  │   │ Agents  │   │ Storage │
    │   Write │   │Read/Wrt │   │Read/Wrt │
    └────┬────┘   └────┬────┘   └────┬────┘
         │              │              │
         └───────┬──────┴──────────────┘
                 │
         ┌───────▼────────┐
         │ TriggerDetector │
         │   (Bridges)     │
         └─────────────────┘
\`\`\`

---

**See Also**:
- [[🔧 Component Specifications]] - Detailed component specs
- [[📊 Data Flows]] - Complete data flow diagrams
- [[🔄 Workflows & Procedures]] - Execution workflows
      `.trim(),
    },
    // Add more architecture subsections...
  ],
};
