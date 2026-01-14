/**
 * CORE CONCEPTS SECTION CONTENT
 */

module.exports = {
  title: 'Core Concepts',
  icon: '🧩',
  description: 'Fundamental concepts: loops, agents, memory, triggers, evolution',
  children: [
    {
      title: 'Loop System',
      content: `
# Loop System

Complete guide to the three-layer loop system.

---

## 🎯 Overview

FORGE ENFORCER implements a sophisticated three-layer loop system:

\`\`\`
Meta-Loop (Pattern Learning)
    ↑
    | Escalation (after 10+ similar tasks)
    |
Macro-Loop (Component Generation)
    ↑
    | Escalation (max 5 iterations or stuck)
    |
Micro-Loop (Fast Iteration)
\`\`\`

---

## 🔄 Micro-Loop (Ralph-Style)

### Purpose
Fast iterative refinement for simple tasks.

### Characteristics
- **Single Agent**: One agent works iteratively
- **Max Iterations**: 5 (default)
- **Failure-Tolerant**: Errors are learning opportunities
- **Exit Codes**: 0=SUCCESS, 1=FAILURE, 2=CONTINUE

### Execution Flow

\`\`\`
Task Assigned
    ↓
Agent Attempts Solution
    ↓
┌────────┬────────┬────────┐
│SUCCESS │FAILURE │CONTINUE│
│  (0)   │  (1)   │  (2)   │
└───┬────┴───┬────┴───┬────┘
    │        │        │
 Done    Stop   Iterate Again
\`\`\`

### Stuck Pattern Detection

After 3+ similar responses:
1. Detect stuck pattern
2. Refine guidance (NOT escalate)
3. Adjust approach
4. Continue iterations

### Example

\`\`\`text
Task: "Fix login bug"

Iteration 1: Try clearing cache → CONTINUE (2)
Iteration 2: Try checking credentials → CONTINUE (2)
Iteration 3: Try resetting session → SUCCESS (0)

Result: Fixed in 3 iterations
\`\`\`

### When to Use

✅ **Good for Micro-Loop**:
- Simple bug fixes
- Small feature additions
- Code refactoring (< 3 files)
- Documentation updates

❌ **Not for Micro-Loop**:
- Complex multi-file changes
- Requires component generation
- Needs specialized expertise
- Architecture decisions

---

## 🚀 Macro-Loop (FORGE-Style)

### Purpose
Component generation and multi-agent collaboration.

### Characteristics
- **Multiple Agents**: Parallel or sequential execution
- **Component Generation**: Creates reusable components
- **Agent Spawning**: Spawns specialized subagents
- **Subcontexts**: Each agent gets isolated context

### Execution Modes

#### 1. Parallel Macro Combined

Agents collaborate through manager:

\`\`\`text
Task: "Implement JWT auth"
    ↓
Manager spawns:
    - auth-specialist (handles tokens)
    - security-specialist (handles validation)
    - api-specialist (handles endpoints)
    ↓
Agents work in parallel, sharing via manager
    ↓
Manager synthesizes combined result
\`\`\`

#### 2. Parallel Macro Solo

Agents explore independently:

\`\`\`text
Task: "Design authentication system"
    ↓
Manager spawns:
    - Approach A: OAuth2
    - Approach B: JWT
    - Approach C: Session-based
    ↓
Agents work independently
    ↓
Manager picks best approach (or combines)
\`\`\`

### Escalation from Micro

**Triggers**:
- Max iterations reached (5)
- Stuck pattern detected
- Component needed
- Explicit escalation request

**Process**:
1. Collect micro-loop history
2. Inject into macro-loop context
3. Spawn specialized agents
4. Execute macro-loop

### Example

\`\`\`text
Task: "Build authentication system"

Micro-Loop (attempts):
1. Adds basic login
2. Adds password hashing
3. [Stuck - needs JWT, session management, OAuth]

Escalates to Macro-Loop:
- Spawns auth-specialist
- Spawns security-specialist
- Spawns api-specialist

Result: Complete auth system in 1 macro-loop
\`\`\`

### When to Use

✅ **Good for Macro-Loop**:
- Complex multi-file features
- Requires component generation
- Needs specialized expertise
- Architecture decisions

❌ **Not for Macro-Loop**:
- Simple one-line fixes
- Trivial changes
- Quick documentation updates

---

## 🧠 Meta-Loop (Pattern Learning)

### Purpose
Extract patterns after repeated similar tasks.

### Characteristics
- **Automatic**: No user intervention needed
- **Trigger**: 10+ similar tasks completed
- **Storage**: XML pattern files
- **Scope**: Cross-project learning

### Pattern Extraction Algorithm

\`\`\`typescript
if (completedSimilarTasks >= 10) {
  const tasks = getSimilarTasks();

  for (aspect of ['approach', 'structure', 'implementation']) {
    const pattern = extractPattern(tasks, aspect);

    if (pattern.successRate >= 0.8) {
      storePattern(pattern);  // XML storage
    }
  }
}
\`\`\`

### Pattern Types

1. **Approach Patterns**: How to solve certain types of problems
2. **Structure Patterns**: Common code structures
3. **Implementation Patterns**: Specific implementation techniques

### Example

\`\`\`text
After 10+ "REST API endpoint" tasks:

Pattern Extracted:
- Name: "REST API Endpoint Structure"
- Structure: Router → Controller → Service → Repository
- Success Rate: 85%
- Stored in: patterns/rest-api-endpoint.xml

Future Tasks:
When "create API endpoint" detected:
  - Apply pattern automatically
  - Skip trial-and-error
  - Generate consistent structure
\`\`\`

### Cross-Project Learning

Patterns stored in XML can be:
- **Discovered** across all projects
- **Applied** to new projects
- **Improved** over time
- **Shared** between projects

### When It Runs

- **Automatically**: After 10+ similar tasks
- **No user trigger**: Runs in background
- **After completion**: On loop completion
- **On violations**: When patterns break

---

## 📊 Loop Comparison

| Aspect | Micro-Loop | Macro-Loop | Meta-Loop |
|--------|-----------|-----------|-----------|
| **Purpose** | Fast iteration | Complex tasks | Pattern learning |
| **Agents** | 1 | Multiple | N/A (automatic) |
| **Iterations** | Max 5 | Variable | N/A |
| **Components** | None | Generated | Patterns |
| **Escalation** | To macro | To meta | N/A |
| **Trigger** | Task assignment | Stuck/max iters | 10+ similar tasks |
| **Duration** | Seconds-minutes | Minutes-hours | Background |

---

## 🎯 Choosing the Right Loop

### Decision Tree

\`\`\`
Is the task simple (1 file, < 50 lines)?
    YES → Micro-Loop
    NO
    ↓
Does it require multiple specialized skills?
    YES → Macro-Loop
    NO
    ↓
Is it similar to 10+ previous tasks?
    YES → Let Meta-Loop apply pattern
    NO → Start with Micro-Loop, escalate if needed
\`\`\`

### Examples

| Task | Loop | Reason |
|------|------|--------|
| Fix typo in README | Micro | Simple, 1 file |
| Add logging function | Micro | Simple, straightforward |
| Implement auth system | Macro | Complex, multiple components |
| Design payment flow | Macro | Architecture, security, API |
| Create REST endpoint | Pattern | Meta-Loop has pattern |

---

**See Also**:
- [[🤖 Agent System]] - How agents work in loops
- [[💾 Memory Architecture]] - How loops are tracked
- [[🔧 Component Specifications]] - Loop engine details
      `.trim(),
    },
    {
      title: 'Agent System',
      content: `
# Agent System

Complete guide to the 4-agent system + orchestrator.

---

## 🎯 Overview

FORGE ENFORCER uses a **4-agent system** orchestrated by a central manager:

\`\`\`
┌──────────────────────────────────────────────────────────┐
│           ForgeCoreManager (Orchestrator)                │
│  • Analyzes tasks                                         │
│  • Decides loop type (micro vs macro)                    │
│  • Coordinates agent execution                           │
│  • Manages escalation                                     │
└────────┬───────────┬───────────┬───────────┬────────────┘
         │           │           │           │
    ┌────▼────┐ ┌───▼────┐ ┌───▼────┐ ┌───▼─────┐
    │Purpose  │ │ Agent  │ │Evolution│ │Observ-  │
    │Validator│ │Enforcer│ │ Agent  │ │ability │
    └─────────┘ └────────┘ └────────┘ └─────────┘

┌──────────────────────────────────────────────────────────┐
│          ObservabilityAgent (Background)                  │
│  • Multi-channel logging                                 │
│  • Session tracking                                      │
│  • Decision/pivot tracking                               │
└──────────────────────────────────────────────────────────┘
\`\`\`

---

## 🤖 The Four Agents

### 1. PurposeValidatorAgent

**File**: \`.claude/agents/purpose-validator.md\`

**Mission**: Analyze tasks with sweet-spot guidance

**Capabilities**:
- Task type detection
- Complexity analysis
- Guidance generation
- Question asking

**Task Types**:
1. **Implementation** - Creating new features
2. **Bugfix** - Fixing issues
3. **Exploration** - Understanding code
4. **Simple** - Quick tasks

**Auto-Triggers**:
- When \`currentTask\` written to CLAUDE.md

**Output**:
\`\`\`typescript
{
  taskType: 'implementation' | 'bugfix' | 'exploration' | 'simple',
  complexity: 'simple' | 'complex',
  guidance: '...',  // Sweet-spot guidance
  clarificationNeeded: boolean
}
\`\`\`

**Example**:

\`\`\`text
Input: "Implement user authentication"

Output:
{
  taskType: "implementation",
  complexity: "complex",
  guidance: "Consider: JWT vs session, security best practices,
              password hashing, OAuth integration",
  clarificationNeeded: true
}
\`\`\`

### 2. AgentEnforcer

**File**: \`.claude/agents/agent-enforcer.md\`

**Mission**: Spawn and manage subagents

**Capabilities**:
- Subagent spawning
- Working memory management
- Task distribution
- Result synthesis

**Auto-Triggers**:
- When \`coordinatorPlan\` written to CLAUDE.md

**Subcontext Architecture**:
- Each subagent gets isolated subcontext
- Manager acts as information broker
- Subagents DON'T read each other directly
- Manager synthesizes results

**Output**:
\`\`\`typescript
{
  spawnedAgents: Agent[],
  workingMemoryUpdate: {
    timestamp: number,
    response: string,
    sessionState: SessionContext
  }
}
\`\`\`

**Example**:

\`\`\`text
Input: coordinatorPlan for "Build auth system"

Spawns:
- auth-specialist (JWT, tokens)
- security-specialist (validation, hashing)
- api-specialist (endpoints, routes)

Synthesizes:
Combines all agent outputs into complete auth system
\`\`\`

### 3. EvolutionAgent

**File**: \`.claude/agents/evolution-agent.md\`

**Mission**: Continuous reflection and pattern extraction

**Capabilities**:
- Pattern extraction after 10+ similar tasks
- XML pattern storage
- Cross-project learning
- Reflection on loops and decisions

**Auto-Triggers**:
- Loop completion
- Stuck pattern detection
- Violation detection
- Task completion

**Output**:
\`\`\`typescript
{
  patterns: Pattern[],
  insights: string[],
  recommendations: string[]
}
\`\`\`

**Example**:

\`\`\`text
Input: Completed 12 REST API endpoint tasks

Output:
{
  patterns: [
    {
      name: "REST API Structure",
      successRate: 0.85,
      structure: "Router → Controller → Service → Repository"
    }
  ],
  insights: [
    "Always use JWT for authentication",
    "Separate validation from business logic"
  ],
  recommendations: [
    "Create template for new endpoints",
    "Document common patterns"
  ]
}
\`\`\`

### 4. ObservabilityAgent

**File**: \`.claude/agents/observability-agent.md\`

**Mission**: Multi-channel logging and tracking

**Capabilities**:
- Session tracking
- Task tracking
- Decision tracking
- Pivot tracking
- Violation tracking

**Auto-Triggers**:
- On every event (always runs in background)

**Output**:
- Logs to multiple channels
- Updates CLAUDE.md
- Writes to evolution records
- Stores large data in XML

**Tracks**:
\`\`\`typescript
{
  session: {
    startTime: Date,
    tokensUsed: number,
    activeIterations: number
  },
  task: {
    current: string,
    progress: number
  },
  decisions: [
    {
      type: 'architectural' | 'technical' | 'strategic',
      rationale: string,
      timestamp: Date
    }
  ],
  pivots: [
    {
      from: string,
      to: string,
      reason: string,
      impact: string
    }
  ],
  violations: [
    {
      type: string,
      severity: 'critical' | 'medium' | 'low',
      description: string
    }
  ]
}
\`\`\`

---

## 🎛️ ForgeCoreManager (Orchestrator)

**File**: \`.claude/agents/forge-core-manager.md\`

**Mission**: Orchestrate all agents and loops

**Responsibilities**:
1. **Task Analysis**: Read \`pendingAnalysis\` and \`currentTask\`
2. **Loop Decision**: Decide micro vs macro vs meta
3. **Agent Coordination**: Invoke appropriate agents
4. **Escalation Management**: Detect and handle escalations

**Decision Logic**:

\`\`\`typescript
function decideLoopType(task) {
  // Simple task?
  if (task.complexity === 'simple' && task.files <= 1) {
    return 'micro';
  }

  // Complex task?
  if (task.complexity === 'complex' || task.needsComponents) {
    return 'macro';
  }

  // Similar tasks?
  if (getSimilarTasks(task) >= 10) {
    return 'meta';  // Apply patterns
  }

  // Default: start with micro, escalate if needed
  return 'micro';
}
\`\`\`

**Auto-Triggers**:
- When both \`pendingAnalysis\` and \`currentTask\` exist

**Output**:
- Writes \`coordinatorPlan\` to CLAUDE.md
- Triggers AgentEnforcer for execution

---

## 🔄 Agent Workflow

### Typical Flow

\`\`\`
1. User submits prompt
    ↓
2. UserPromptSubmit Hook writes currentTask
    ↓
3. TriggerDetector fires PurposeValidatorAgent
    ↓
4. PurposeValidatorAgent writes pendingAnalysis
    ↓
5. TriggerDetector fires ForgeCoreManager
    ↓
6. ForgeCoreManager writes coordinatorPlan
    ↓
7. TriggerDetector fires AgentEnforcer
    ↓
8. AgentEnforcer executes loop (micro or macro)
    ↓
9. TriggerDetector fires EvolutionAgent
    ↓
10. ObservabilityAgent logs everything
\`\`\`

### Parallel Execution

Multiple agents can run in parallel:

\`\`\`
ForgeCoreManager
    ├─► PurposeValidatorAgent (analysis)
    ├─► ObservabilityAgent (logging - always)
    └─► AgentEnforcer (execution)
        ├─► Subagent 1
        ├─► Subagent 2
        └─► Subagent 3
\`\`\`

---

## 🎯 Agent Capabilities

| Agent | Task Type | Complexity | Loop Type |
|-------|-----------|------------|-----------|
| **PurposeValidator** | Analysis | Any | N/A |
| **AgentEnforcer** | Execution | Complex | Macro |
| **Evolution** | Reflection | Any | Meta |
| **Observability** | Logging | Any | All |
| **ForgeCoreManager** | Orchestration | Any | All |

---

## 🔗 Agent Communication

### Via CLAUDE.md

All communication happens through CLAUDE.md:

\`\`\`
PurposeValidatorAgent
    ↓ writes pendingAnalysis
CLAUDE.md
    ↓ reads pendingAnalysis
ForgeCoreManager
    ↓ writes coordinatorPlan
CLAUDE.md
    ↓ reads coordinatorPlan
AgentEnforcer
\`\`\`

### No Direct Calls

Agents **never** call each other directly:
- Loose coupling
- Easy to test
- Can replace agents independently
- All communication auditable in CLAUDE.md

---

**See Also**:
- [[🔄 Loop System]] - How agents are used in loops
- [[💾 Memory Architecture]] - How agents use CLAUDE.md
- [[🔧 Component Specifications]] - Detailed agent specs
      `.trim(),
    },
    // Add more core concept pages...
  ],
};
