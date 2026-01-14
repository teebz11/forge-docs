/**
 * COMMUNICATION PROTOCOLS SECTION CONTENT
 */

module.exports = {
  title: 'Communication Protocols',
  icon: '🔌',
  description: 'Inter-component communication and integration patterns',
  children: [
    {
      title: 'Agent Communication',
      content: `
# Agent Communication

How agents communicate with each other and the system.

---

## 🎯 Overview

All agent communication happens through **CLAUDE.md** - no direct agent-to-agent calls.

---

## 📊 Communication Model

### Shared Memory Architecture

\`\`\`
┌─────────────────────────────────────────┐
│           CLAUDE.md                     │
│  (Shared Communication Bus)             │
└────────┬───────────────┬────────────────┘
         │               │
    ┌────▼────┐    ┌────▼────┐    ┌────▼────┐
    │  Hook   │    │  Agent  │    │ Storage │
    │  Writes │    │Read/Wrt │    │Read/Wrt │
    └─────────┘    └─────────┘    └─────────┘
\`\`\`

**Key Principles**:
1. **No direct calls** - All communication via CLAUDE.md
2. **Loose coupling** - Components don't know about each other
3. **Event-driven** - Writes trigger next action
4. **Hash-based detection** - Changes detected via hash comparison

---

## 🔧 Communication Patterns

### Pattern 1: Hook → CLAUDE.md → Agent

\`\`\`
UserPromptSubmit Hook
    ↓ (write)
CLAUDE.md: currentTask = "Implement auth"
    ↓ (trigger detected)
PurposeValidatorAgent
    ↓ (read + write)
CLAUDE.md: pendingAnalysis = {...}
    ↓ (trigger detected)
ForgeCoreManager
    ↓ (read + write)
CLAUDE.md: coordinatorPlan = {...}
\`\`\`

### Pattern 2: Agent → CLAUDE.md → Agent

\`\`\`
AgentEnforcer (macro-loop)
    ↓ (write)
CLAUDE.md: spawnedAgents = [...]
    ↓ (trigger detected)
Subagent 1 reads context → executes → writes results
Subagent 2 reads context → executes → writes results
    ↓ (write)
CLAUDE.md: synthesis = {...}
\`\`\`

### Pattern 3: Loop → CLAUDE.md → Evolution

\`\`\`
Loop completes
    ↓ (write)
CLAUDE.md: loopHistory updated
    ↓ (trigger detected)
EvolutionAgent
    ↓ (read + write)
evolution/ + logs/
\`\`\`

---

## 🔌 Data Structures

### currentTask Structure

\`\`\`markdown
### Current Task
**Type**: implementation
**Complexity**: high
**User Prompt**: Implement JWT authentication system
**Detected At**: 2026-01-14T10:30:00Z
\`\`\`

### pendingAnalysis Structure

\`\`\`markdown
### Pending Analysis
**Task Type**: Implementation
**Complexity**: High
**Recommended Loop**: Macro
**Reasoning**: Multiple components needed (tokens, middleware, routes)
**Clarification Questions**:
- Token storage method?
- Refresh token support?
- Expiration time?

**Guidance**:
This is a complex authentication task requiring:
1. JWT token generation/validation
2. Authentication middleware
3. Protected route setup
4. Login/logout endpoints

Approach: Spawn specialized agents for each component.
\`\`\`

### coordinatorPlan Structure

\`\`\`markdown
### Coordinator Plan
**Loop Type**: Macro
**Execution Mode**: PARALLEL_COMBINED
**Estimated Duration**: 5-10 minutes

**Phases**:
1. **Token System** (auth-specialist)
   - Generate JWT tokens
   - Validate tokens
   - Handle refresh logic

2. **Security** (security-specialist)
   - Add password hashing
   - Implement secure storage
   - Add rate limiting

3. **API Endpoints** (api-specialist)
   - Create /login endpoint
   - Create /logout endpoint
   - Add auth middleware to routes

**Synthesis Strategy**: Combine all components into working auth system
\`\`\`

---

## 🔧 Trigger Detection

### Hash-Based Change Detection

\`\`\`typescript
class TriggerDetector {
  private hashes: Map<string, string> = new Map();

  onCLAUDEMdWrite(field: string, value: any) {
    const newHash = computeHash(value);

    if (this.hashes.get(field) !== newHash) {
      this.hashes.set(field, newHash);
      this.scheduleTrigger(field);  // Debounced
    }
  }

  private computeHash(value: any): string {
    return crypto
      .createHash('md5')
      .update(JSON.stringify(value))
      .digest('hex');
  }
}
\`\`\`

### Trigger Mapping

| Field Changed | Agent Fired |
|---------------|-------------|
| \`currentTask\` | PurposeValidatorAgent |
| \`pendingAnalysis\` | ForgeCoreManager |
| \`coordinatorPlan\` | AgentEnforcer |
| Loop completes | EvolutionAgent |
| Any event | ObservabilityAgent |

---

## 🔧 Configuration

**Debounce Delay**: 100ms (default)

**Trigger Fields**:
- \`currentTask\`
- \`pendingAnalysis\`
- \`coordinatorPlan\`
- \`activeLoops\`
- \`spawnedAgents\`

---

## 📝 See Also

- [[🔧 Component Specifications]] → TriggerDetector
- [[🧮 Algorithms & Logic]] → Hash computation
- [[📊 Data Flow Diagrams]] → Complete data flows
      `.trim(),
    },
    {
      title: 'Data Structures',
      content: `
# Data Structures

Complete reference for all data structures used in FORGE ENFORCER.

---

## 📊 CLAUDE.md Structures

### Static Parts (Permanent)

\`\`\`markdown
# CLAUDE.md

## Static Parts (Permanent)

<!-- Project Rules -->
<!-- Architecture Decisions -->
<!-- Coding Standards -->
<!-- Workflow Patterns -->
\`\`\`

**Characteristics**:
- Never modified by ENFORCER
- Human-written
- Project-specific
- Version controlled

### Dynamic Parts (Session Memory)

\`\`\`markdown
## Dynamic Parts (Session Memory)

### Current Task
\`\`\`

**Schema**:
\`\`\`typescript
interface CurrentTask {
  type: 'implementation' | 'bugfix' | 'exploration' | 'simple';
  complexity: 'low' | 'medium' | 'high';
  userPrompt: string;
  detectedAt: string;  // ISO timestamp
}
\`\`\`

---

\`\`\`markdown
### Pending Analysis
\`\`\`

**Schema**:
\`\`\`typescript
interface PendingAnalysis {
  taskType: string;
  complexity: string;
  recommendedLoop: 'micro' | 'macro';
  reasoning: string;
  clarificationQuestions?: string[];
  guidance?: string;
}
\`\`\`

---

\`\`\`markdown
### Active Loops
\`\`\`

**Schema**:
\`\`\`typescript
interface ActiveLoop {
  taskId: string;
  task: string;
  layer: 'micro' | 'macro' | 'meta';
  iteration: number;
  startTime: string;
  agent?: string;
  exitCode?: number;
}
\`\`\`

---

\`\`\`markdown
### Loop History
\`\`\`

**Schema**:
\`\`\`typescript
interface LoopHistoryEntry {
  timestamp: string;
  event: 'started' | 'iteration' | 'escalated' | 'completed';
  details: {
    layer?: string;
    iteration?: number;
    exitCode?: number;
    agent?: string;
    reason?: string;
  };
}
\`\`\`

---

\`\`\`markdown
### Generated Components
\`\`\`

**Schema**:
\`\`\`typescript
interface GeneratedComponent {
  name: string;
  file: string;
  lines: [number, number];  // [start, end]
  generatedAt: string;
  validation?: {
    status: 'valid' | 'invalid' | 'pending';
    checkedAt: string;
    issues?: string[];
  };
}
\`\`\`

---

\`\`\`markdown
### Spawned Agents
\`\`\`

**Schema**:
\`\`\`typescript
interface SpawnedAgent {
  name: string;
  capabilities: string[];
  subtask: string;
  startedAt: string;
  completedAt?: string;
  output?: string;
}
\`\`\`

---

## 📊 Evolution Record Structures

### ComponentRecord

\`\`\`typescript
interface ComponentRecord {
  id: string;  // UUID
  type: 'component';
  name: string;
  file: string;
  lines: [number, number];
  createdBy: string;  // loop ID
  createdAt: string;  // ISO timestamp
  updatedAt: string;
  validation: {
    status: 'valid' | 'invalid' | 'pending';
    checkedAt: string;
    issues: string[];
  };
  crossReferences: {
    usedIn: string[];  // component IDs
    dependsOn: string[];  // component IDs
  };
  tags: string[];
}
\`\`\`

### LoopRecord

\`\`\`typescript
interface LoopRecord {
  id: string;
  type: 'loop';
  task: string;
  layer: 'micro' | 'macro' | 'meta';
  startedAt: string;
  completedAt: string;
  iterations: number;
  exitCode: number;
  generated: string[];  // component IDs
  spawnedAgents: string[];  // agent names
  escalation?: {
    from: string;
    to: string;
    reason: string;
    at: string;
  };
}
\`\`\`

### AgentRecord

\`\`\`typescript
interface AgentRecord {
  id: string;
  type: 'agent';
  name: string;
  capabilities: string[];
  spawnedAt: string;
  context: {
    subtask: string;
    mode: 'PARALLEL_COMBINED' | 'PARALLEL_SOLO' | 'SEQUENTIAL';
  };
  completedAt: string;
  output: string;
}
\`\`\`

### ViolationRecord

\`\`\`typescript
interface ViolationRecord {
  id: string;
  type: 'violation';
  severity: 'error' | 'warning' | 'info';
  category: string;
  message: string;
  detectedAt: string;
  resolvedAt?: string;
  resolution?: string;
}
\`\`\`

### DecisionRecord

\`\`\`typescript
interface DecisionRecord {
  id: string;
  type: 'decision';
  topic: string;
  decision: string;
  rationale: string;
  alternatives: string[];
  madeAt: string;
  impact: string;
}
\`\`\`

---

## 📊 XML Storage Structures

### Pattern XML

\`\`\`xml
<?xml version="1.0" encoding="UTF-8"?>
<patterns>
  <pattern>
    <id>rest-endpoint-impl-v1</id>
    <type>implementation</type>
    <successRate>0.917</successRate>
    <occurrences>12</occurrences>
    <lastUsed>2026-01-14T10:30:00Z</lastUsed>
    <steps>
      <step order="1">Define route with Express router</step>
      <step order="2">Add request validation middleware</step>
      <step order="3">Implement controller logic</step>
      <step order="4">Add error handling</step>
      <step order="5">Write unit tests</step>
    </steps>
    <examples>
      <example file="src/api/users/createUser.ts" />
      <example file="src/api/products/updateProduct.ts" />
    </examples>
    <tags>
      <tag>express</tag>
      <tag>rest</tag>
      <tag>api</tag>
    </tags>
  </pattern>
</patterns>
\`\`\`

### LoopHistory XML

\`\`\`xml
<?xml version="1.0" encoding="UTF-8"?>
<loopHistory>
  <entry id="loop-uuid-1">
    <timestamp>2026-01-14T10:30:00Z</timestamp>
    <event>started</event>
    <task>Implement JWT authentication</task>
    <layer>macro</layer>
    <agent>AgentEnforcer</agent>
  </entry>
  <entry id="loop-uuid-1-iter-1">
    <timestamp>2026-01-14T10:31:00Z</timestamp>
    <event>iteration</event>
    <iteration>1</iteration>
    <agent>auth-specialist</agent>
    <output>Generated token logic</output>
  </entry>
</loopHistory>
\`\`\`

---

## 📝 See Also

- [[💾 Storage Systems]] → ProjectEvolutionTracker
- [[💾 Storage Systems]] → XMLStorage
- [[🔧 Component Specifications]] → ClaudeMdManager
      `.trim(),
    },
  ],
};
