/**
 * COMPONENT SPECIFICATIONS SECTION CONTENT
 */

module.exports = {
  title: 'Component Specifications',
  icon: '🔧',
  description: 'Detailed specifications for every system component',
  children: [
    {
      title: 'PurposeValidatorAgent',
      content: `
# PurposeValidatorAgent

**File**: \`.claude/agents/purpose-validator.md\`
**Type**: Agent
**Trigger**: When \`currentTask\` written to CLAUDE.md
**Output**: Task analysis + guidance

---

## 🎯 Purpose

Analyze user prompts to determine:
- Task type (implementation/bugfix/exploration/simple)
- Complexity level
- Required approach (sweet spot guidance vs direct answer)
- Clarification questions needed

---

## 🔧 Inputs

From CLAUDE.md:
- \`currentTask\` - User's prompt/task

From event:
- Full prompt context
- Session history
- Previous iterations

---

## 📤 Outputs

Writes to CLAUDE.md:
- \`pendingAnalysis\` - Analysis results
- \`guidance\` - Sweet spot guidance (if applicable)

---

## 🧮 Algorithm

\`\`\`
1. Parse user prompt
2. Detect task type:
   - Implementation: "implement", "create", "add", "build"
   - Bugfix: "fix", "broken", "not working", "error"
   - Exploration: "explain", "how does", "where is"
   - Simple: Quick questions, file checks

3. Assess complexity:
   - Simple: 1-3 steps, single file, straightforward
   - Medium: 3-10 steps, few files, some complexity
   - Complex: 10+ steps, multiple files, high complexity

4. Generate guidance:
   - For implementation/bugfix: Sweet spot → answer continuum
   - For exploration: Depth of research needed
   - For simple: Direct answer approach

5. Check if clarification needed:
   - Ambiguous requirements?
   - Multiple valid approaches?
   - Missing context?

6. Write pendingAnalysis + guidance
\`\`\`

---

## 📊 Decision Matrix

| Task Type | Complexity | Approach | Loop Type |
|-----------|------------|----------|-----------|
| Implementation | Low/Med | Guidance | Micro |
| Implementation | High | Component-based | Macro |
| Bugfix | Any | Debugging | Micro |
| Exploration | Any | Research | Macro |
| Simple | Low | Direct | None |

---

## 🔍 Example Analyses

### Example 1: Simple Implementation
**Prompt**: "Add a logging function"

**Analysis**:
- Type: Implementation
- Complexity: Low (1 function)
- Approach: Direct implementation
- Clarification: None needed
- Loop: Micro (single agent, 1-2 iterations)

### Example 2: Complex Feature
**Prompt**: "Implement JWT authentication system"

**Analysis**:
- Type: Implementation
- Complexity: High (multiple files, security)
- Approach: Component-based (tokens, middleware, routes)
- Clarification: Token storage? Refresh tokens? Expiration?
- Loop: Macro (spawn auth-specialist, security-specialist)

### Example 3: Bugfix
**Prompt**: "Fix the login bug"

**Analysis**:
- Type: Bugfix
- Complexity: Unknown (depends on bug)
- Approach: Systematic debugging
- Clarification: What error? When does it happen?
- Loop: Micro (debugging agent)

---

## 🎯 Sweet Spot Guidance

The agent operates on a continuum:

**Socratic** ←--------------------------→ **Direct Answer**
(More guidance)                           (Less guidance)

### When to use Socratic:
- User learning opportunity
- Multiple valid approaches
- Design decision needed

### When to use Direct Answer:
- Time-sensitive (production bug)
- Single correct answer
- User explicitly asked for answer

---

## 🔧 Configuration

**Environment Variables**: None

**Settings**: None (uses CLAUDE.md static parts for rules)

---

## 📝 See Also

- [[🤝 Agent System]] - All agents overview
- [[🔄 Workflows & Procedures]] - How PurposeValidator fits in workflow
- [[🧮 Algorithms & Logic]] - Task type detection algorithm
      `.trim(),
    },
    {
      title: 'AgentEnforcer',
      content: `
# AgentEnforcer

**File**: \`.claude/agents/agent-enforcer.md\`
**Type**: Agent
**Trigger**: When \`coordinatorPlan\` written to CLAUDE.md
**Purpose**: Spawn and manage specialized subagents

---

## 🎯 Purpose

Execute complex tasks by:
1. Spawning specialized agents with subcontexts
2. Distributing work among agents
3. Managing agent lifecycles
4. Synthesizing results

---

## 🔧 Inputs

From CLAUDE.md:
- \`coordinatorPlan\` - Execution plan from ForgeCoreManager
- \`currentTask\` - Original task

From coordinatorPlan:
- Phases to execute
- Agents needed
- Execution mode (PARALLEL_COMBINED, PARALLEL_SOLO, SEQUENTIAL)

---

## 📤 Outputs

Writes to CLAUDE.md:
- \`spawnedAgents\` - List of spawned agents
- \`synthesis\` - Combined results from all agents

Creates:
- Subdirectories for each agent's working memory
- Context files for each agent

---

## 🧮 Algorithm

\`\`\`
1. Read coordinatorPlan
2. For each phase:
   a. Determine agents needed
   b. For each agent:
      - Create subcontext directory
      - Spawn agent with isolated context
      - Assign specific subtask
   c. Execute based on mode:

   if (mode === PARALLEL_COMBINED) {
     // All agents work together with shared context
     results = executeParallelWithSharedContext(agents);
   } else if (mode === PARALLEL_SOLO) {
     // Agents work independently
     results = executeParallelIndependent(agents);
   } else if (mode === SEQUENTIAL) {
     // Agents work one after another
     results = executeSequential(agents);
   }

3. Synthesize results
4. Write synthesis to CLAUDE.md
\`\`\`

---

## 📊 Execution Modes

### PARALLEL_COMBINED
**Use when**: Agents need to collaborate

\`\`\`
Agent 1 ──┐
           ├──→ Shared Working Memory ──→ Synthesis
Agent 2 ──┘
\`\`\`

**Example**: Building authentication system
- Agent 1: Token specialist
- Agent 2: Security specialist
- Both see each other's work

### PARALLEL_SOLO
**Use when**: Agents work independently

\`\`\`
Agent 1 ──→ Result 1 ──┐
                       ├──→ Synthesis
Agent 2 ──→ Result 2 ──┘
\`\`\`

**Example**: Writing separate documentation pages
- Agent 1: API docs
- Agent 2: Tutorial docs
- No overlap, no collaboration needed

### SEQUENTIAL
**Use when**: Output of one agent feeds into next

\`\`\`
Agent 1 ──→ Output 1 ──→ Agent 2 ──→ Output 2 ──→ Synthesis
\`\`\`

**Example**: Design → Implement → Test
- Agent 1: Design architecture
- Agent 2: Implement from design
- Agent 3: Test implementation

---

## 🔧 Working Memory Structure

Each spawned agent gets:

\`\`\`
claude-contexts/
├── agent-{timestamp}-{agent-name}/
│   ├── context.md          # Agent's isolated context
│   ├── task.md             # Specific subtask
│   └── working-memory.md   # Agent's working state
\`\`\`

---

## 🎯 Agent Capabilities

Agents are spawned with specific capabilities:

\`\`\`
{
  "agentName": "auth-specialist",
  "capabilities": [
    "jwt",
    "oauth2",
    "token-management",
    "session-handling"
  ],
  "context": {
    "relatedFiles": ["src/auth/*"],
    "documentation": ["docs/auth.md"],
    "examples": ["examples/auth-example.ts"]
  }
}
\`\`\`

---

## 📝 Synthesis Process

After agents complete:

1. **Collect all outputs**
2. **Merge related changes**
3. **Resolve conflicts** (if any)
4. **Validate consistency**
5. **Write final synthesis**

---

## 🔧 Configuration

**Environment Variables**:
- \`CLAUDE_CONTEXT_DIR\` - Where to store agent contexts (default: \`claude-contexts/\`)

**Settings**: None

---

## 📝 See Also

- [[🤝 Agent System]] - All agents overview
- [[🔄 Workflows & Procedures]] - Agent spawning workflow
- [[🔌 Communication Protocols]] - Agent communication patterns
      `.trim(),
    },
    {
      title: 'EvolutionAgent',
      content: `
# EvolutionAgent

**File**: \`.claude/agents/evolution-agent.md\`
**Type**: Agent
**Trigger**: When loop completes
**Purpose**: Reflect and extract patterns

---

## 🎯 Purpose

After task completion:
1. Reflect on what was done
2. Extract reusable patterns
3. Update evolution records
4. Generate recommendations

---

## 🔧 Inputs

From CLAUDE.md:
- \`currentTask\` - Completed task
- \`generatedComponents\` - Components created
- \`loopHistory\` - Execution history

From file system:
- \`evolution/\` - Previous evolution records

---

## 📤 Outputs

Writes to:
- \`evolution/\` directory - New/updated records
- \`logs/*.xml\` - Large datasets (patterns, observations)

---

## 🧮 Algorithm

\`\`\`
1. Read loop history + components
2. Analyze for patterns:
   - What worked well?
   - What didn't work?
   - What could be reused?

3. If pattern found (similar tasks >= 10):
   a. Extract pattern structure
   b. Store in XML (patterns.xml)
   c. Mark as reusable

4. Create/update evolution records:
   - ComponentRecord for each component
   - LoopRecord for completed loop
   - DecisionRecord for key decisions

5. Generate recommendations:
   - What to improve?
   - What to watch out for?
   - What to document?

6. Write to evolution/ and logs/
\`\``

---

## 📊 Pattern Extraction

### When Patterns Extracted

Pattern extraction triggers after **10+ similar tasks** with **>80% success rate**:

\`\`\`
Task History Analysis:
├── Task Type: "Implement REST endpoint"
├── Occurrences: 12
├── Success Rate: 91.7%
├── Common Steps:
│   1. Define route
│   2. Add validation
│   3. Implement controller
│   4. Add error handling
│   5. Write tests
└── → Extract as reusable pattern
\`\``

### Pattern Storage

Patterns stored in XML:

\`\`\`xml
<pattern>
  <id>rest-endpoint-impl-v1</id>
  <type>implementation</type>
  <successRate>0.917</successRate>
  <occurrences>12</occurrences>
  <steps>
    <step order="1">Define route with Express router</step>
    <step order="2">Add request validation middleware</step>
    <step order="3">Implement controller logic</step>
    <step order="4">Add error handling</step>
    <step order="5">Write unit tests</step>
  </steps>
  <examples>
    <example>src/api/users/createUser.ts</example>
    <example>src/api/products/updateProduct.ts</example>
  </examples>
</pattern>
\`\`\`

---

## 📝 Evolution Records

### ComponentRecord

\`\`\`json
{
  "id": "comp-uuid",
  "type": "component",
  "name": "JWTAuthentication",
  "file": "src/auth/JWTAuthentication.ts",
  "createdBy": "loop-uuid",
  "createdAt": "2026-01-14T10:30:00Z",
  "validation": {
    "status": "valid",
    "checkedAt": "2026-01-14T10:35:00Z",
    "issues": []
  },
  "crossReferences": {
    "usedIn": ["login-endpoint", "protected-routes"],
    "dependsOn": ["TokenManager", "Config"]
  }
}
\`\`\`

### LoopRecord

\`\`\`json
{
  "id": "loop-uuid",
  "type": "loop",
  "task": "Implement JWT authentication",
  "layer": "macro",
  "startedAt": "2026-01-14T10:30:00Z",
  "completedAt": "2026-01-14T10:45:00Z",
  "iterations": 3,
  "exitCode": 0,
  "generated": ["comp-uuid-1", "comp-uuid-2"],
  "spawnedAgents": ["auth-specialist", "security-specialist"]
}
\`\`\`

---

## 🔧 Configuration

**Environment Variables**:
- \`EVOLUTION_DIR\` - Evolution records directory (default: \`evolution/\`)
- \`PATTERNS_FILE\` - Patterns XML file (default: \`logs/patterns.xml\`)

**Settings**:
- \`PATTERN_EXTRACTION_THRESHOLD\` - Min similar tasks (default: 10)
- \`PATTERN_SUCCESS_RATE\` - Min success rate (default: 0.8)

---

## 📝 See Also

- [[🧩 Core Concepts]] → Evolution Tracking
- [[💾 Storage Systems]] → ProjectEvolutionTracker
- [[🧮 Algorithms & Logic]] → Pattern extraction algorithm
      `.trim(),
    },
  ],
};
