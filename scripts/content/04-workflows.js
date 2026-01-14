/**
 * WORKFLOWS & PROCEDURES SECTION CONTENT
 */

module.exports = {
  title: 'Workflows & Procedures',
  icon: '🔄',
  description: 'Complete execution workflows and procedures',
  children: [
    {
      title: 'Loop Execution Workflow',
      content: `
# Loop Execution Workflow

Complete workflow from user request to loop completion.

---

## 🎯 Overview

\`\`\`
User Prompt → Hook → Trigger → Agent → Loop → Result
\`\`\`

---

## 📊 Complete Workflow

### Phase 1: Request Detection

\`\`\`
User submits prompt
    ↓
UserPromptSubmit Hook
    ↓
Detect keywords: /loop, implement, create, fix
    ↓
Write currentTask to CLAUDE.md
\`\`\`

**Time**: < 1 second
**Output**: \`currentTask\` in CLAUDE.md

### Phase 2: Task Analysis

\`\`\`
TriggerDetector detects currentTask write
    ↓
PurposeValidatorAgent invoked
    ↓
Analyze task type + complexity
    ↓
Write pendingAnalysis + guidance to CLAUDE.md
\`\`\`

**Time**: 2-5 seconds
**Output**: \`pendingAnalysis\` in CLAUDE.md

### Phase 3: Loop Selection

\`\`\`
TriggerDetector detects pendingAnalysis write
    ↓
ForgeCoreManager invoked
    ↓
Decide loop type (micro/macro)
    ↓
Write coordinatorPlan to CLAUDE.md
\`\`\`

**Time**: 1-3 seconds
**Output**: \`coordinatorPlan\` in CLAUDE.md

### Phase 4: Loop Execution

#### Micro-Loop Path

\`\`\`
AgentEnforcer starts micro-loop
    ↓
┌─────────────────────────────┐
│  Single agent attempts task │
│  - Iteration 1              │
│  - Iteration 2 (if needed)  │
│  - Iteration 3 (if needed)  │
│  - Exit on SUCCESS/FAILURE   │
└─────────────┬───────────────┘
              ↓
         Write results to CLAUDE.md
\`\`\`

**Time**: 30 seconds - 5 minutes
**Max iterations**: 5

#### Macro-Loop Path

\`\`\`
AgentEnforcer starts macro-loop
    ↓
Spawn specialized agents
    ↓
┌──────────────────────────────┐
│  Agent 1: Task A             │
│  Agent 2: Task B             │
│  Agent 3: Task C             │
│  (Parallel or Sequential)     │
└─────────────┬────────────────┘
              ↓
         Synthesize results
              ↓
         Write results to CLAUDE.md
\`\`\`

**Time**: 2-10 minutes
**Agents**: 2-5 specialized agents

### Phase 5: Reflection

\`\`\`
TriggerDetector detects loop completion
    ↓
EvolutionAgent invoked
    ↓
Reflect on execution
    ↓
Extract patterns (if applicable)
    ↓
Update evolution records
\`\`\`

**Time**: 5-10 seconds
**Output**: Records in \`evolution/\`

### Phase 6: Logging

\`\`\`
ObservabilityAgent logs everything
    ↓
Update logs/
    ↓
Update CLAUDE.md dynamic parts
    ↓
Update metrics
\`\`\`

**Time**: < 1 second
**Output**: Complete audit trail

---

## 🎯 Exit Conditions

### SUCCESS (Exit Code 0)
- Task completed successfully
- All requirements met
- Components validated

### FAILURE (Exit Code 1)
- Unrecoverable error
- Max iterations reached without progress
- User cancelled

### CONTINUE (Exit Code 2)
- Partial progress
- Needs more iterations
- Stuck pattern detected (escalate)

---

## 🔧 Decision Points

### Micro vs Macro Decision

\`\`\`
IF task complexity <= medium AND
   estimated steps <= 10 AND
   no component generation needed
THEN
   Use Micro-Loop
ELSE
   Use Macro-Loop
\`\`\`

### Escalation Decision

\`\`\`
IF (micro-loop reaches 5 iterations OR
    stuck pattern detected (3+ similar responses)) AND
    not complete
THEN
   Escalate to Macro-Loop
\`\`\`

---

## 📝 See Also

- [[🏗️ Architecture]] → System Overview
- [[🔧 Component Specifications]] → Agent specifications
- [[📊 Data Flow Diagrams]] → Complete data flows
      `.trim(),
    },
    {
      title: 'Agent Spawning Workflow',
      content: `
# Agent Spawning Workflow

How agents are spawned and managed during macro-loop execution.

---

## 🎯 Overview

Agent spawning enables parallel execution of specialized tasks.

---

## 📊 Workflow

### Phase 1: Agent Planning

\`\`\`
ForgeCoreManager analyzes task
    ↓
Identify subtasks requiring specialization
    ↓
Determine execution mode:
  - PARALLEL_COMBINED (agents collaborate)
  - PARALLEL_SOLO (agents independent)
  - SEQUENTIAL (agents feed into each other)
    ↓
Create coordinatorPlan
\`\`\`

### Phase 2: Agent Creation

\`\`\`
AgentEnforcer reads coordinatorPlan
    ↓
For each phase:
  For each required agent:
    1. Create agent context directory
    2. Initialize context.md with:
       - Specific subtask
       - Required capabilities
       - Related files/docs
       - Examples to reference
    3. Spawn agent with subcontext
    4. Track in spawnedAgents list
\`\`\`

**Directory Structure**:
\`\`\`
claude-contexts/
├── agent-1705220000-auth-specialist/
│   ├── context.md
│   ├── task.md
│   └── working-memory.md
├── agent-1705220001-security-specialist/
│   ├── context.md
│   ├── task.md
│   └── working-memory.md
\�── agent-1705220002-api-specialist/
    ├── context.md
    ├── task.md
    └── working-memory.md
\`\`\`

### Phase 3: Agent Execution

#### PARALLEL_COMBINED Mode

\`\`\`
All agents start simultaneously
    ↓
Agents share working memory
    ↓
Agents see each other's updates
    ↓
Collaborative execution
    ↓
Wait for all to complete
\`\`\`

**Example**: Building authentication system
- Auth-specialist implements JWT logic
- Security-specialist reviews and adds validation
- API-specialist creates endpoints using both

#### PARALLEL_SOLO Mode

\`\`\`
All agents start simultaneously
    ↓
Agents work in isolation
    ↓
No shared state
    ↓
Independent execution
    ↓
Wait for all to complete
\`\`\`

**Example**: Writing documentation
- API docs agent writes API reference
- Tutorial agent writes tutorial
- No overlap, no collaboration

#### SEQUENTIAL Mode

\`\`\`
Agent 1 starts
    ↓
Agent 1 completes
    ↓
Output passed to Agent 2
    ↓
Agent 2 starts
    ↓
Agent 2 completes
    ↓
Output passed to Agent 3
    ↓
...
\`\`\`

**Example**: Design → Build → Test
- Design agent creates architecture
- Implementation agent builds from design
- Test agent tests implementation

### Phase 4: Synthesis

\`\`\`
All agents complete
    ↓
Collect all outputs
    ↓
Merge related changes
    ↓
Resolve conflicts (if any)
    ↓
Validate consistency
    ↓
Write synthesis to CLAUDE.md
    ↓
Clean up agent contexts
\`\`\`

---

## 🔧 Agent Capabilities

Each spawned agent has specific capabilities:

\`\`\`
{
  "agentName": "auth-specialist",
  "capabilities": [
    "jwt",
    "oauth2",
    "session-management",
    "token-validation"
  ],
  "context": {
    "subtask": "Implement JWT token generation",
    "relatedFiles": ["src/auth/tokens.ts"],
    "documentation": ["docs/auth.md"],
    "constraints": [
      "Use RS256 algorithm",
      "Include kid in header",
      "Store in HTTP-only cookies"
    ]
  }
}
\`\`\`

---

## 📝 See Also

- [[🔧 Component Specifications]] → AgentEnforcer
- [[🔌 Communication Protocols]] → Agent communication
- [[📊 Data Flow Diagrams]] → Agent data flows
      `.trim(),
    },
  ],
};
