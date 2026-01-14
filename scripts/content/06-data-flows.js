module.exports = {
  title: 'Data Flow Diagrams',
  icon: '📊',
  description: 'Complete data flow and state transition diagrams',
  children: [
    {
      title: 'Request Lifecycle',
      content: `
# Request Lifecycle

Complete data flow from user request to final result.

---

## 🎯 Full Request Flow

\`\`\`
User Prompt
    ↓
┌──────────────────────────────────┐
│  SessionStart / UserPromptSubmit │
│  Hook                            │
└────────────┬─────────────────────┘
             │ Write currentTask
             ↓
┌──────────────────────────────────┐
│  CLAUDE.md                        │
│  - currentTask: "Implement X"    │
└────────────┬─────────────────────┘
             │ Change detected
             ↓
┌──────────────────────────────────┐
│  TriggerDetector                 │
│  - Detects currentTask change    │
│  - Fires PurposeValidatorAgent   │
└────────────┬─────────────────────┘
             ↓
┌──────────────────────────────────┐
│  PurposeValidatorAgent           │
│  - Analyzes task                 │
│  - Writes pendingAnalysis        │
└────────────┬─────────────────────┘
             │ Write pendingAnalysis
             ↓
┌──────────────────────────────────┐
│  CLAUDE.md                        │
│  - pendingAnalysis updated       │
└────────────┬─────────────────────┘
             │ Change detected
             ↓
┌──────────────────────────────────┐
│  ForgeCoreManager                │
│  - Decides loop type             │
│  - Writes coordinatorPlan        │
└────────────┬─────────────────────┘
             │ Write coordinatorPlan
             ↓
┌──────────────────────────────────┐
│  CLAUDE.md                        │
│  - coordinatorPlan updated       │
└────────────┬─────────────────────┘
             │ Change detected
             ↓
┌──────────────────────────────────┐
│  AgentEnforcer                   │
│  - Spawns agents                 │
│  - Executes loop                 │
└────────────┬─────────────────────┘
             │ Iterations
             ↓
┌──────────────────────────────────┐
│  Loop Execution                  │
│  - Agent attempts                │
│  - Refines approach              │
│  - Generates components          │
└────────────┬─────────────────────┘
             │ Complete
             ↓
┌──────────────────────────────────┐
│  EvolutionAgent                  │
│  - Reflects                      │
│  - Extracts patterns            │
│  - Updates evolution/           │
└────────────┬─────────────────────┘
             │
┌──────────────────────────────────┐
│  ObservabilityAgent              │
│  - Logs everything              │
│  - Updates metrics              │
└────────────┬─────────────────────┘
             ↓
┌──────────────────────────────────┐
│  CLAUDE.md                        │
│  - All sections updated          │
│  - Results displayed            │
└──────────────────────────────────┘
\`\`\`

---

## 📊 State Transitions

\`\`\`
IDLE → ANALYZING → PLANNING → EXECUTING → COMPLETED
  ↑                                       ↓
  └─────────────────┐─────────────────────┘
                    │
                  IDLE
\`\`\`

### States

- **IDLE**: No active task
- **ANALYZING**: PurposeValidatorAgent working
- **PLANNING**: ForgeCoreManager planning
- **EXECUTING**: Loop running
- **COMPLETED**: Task done

---

## 🔍 Data Structures in Motion

### currentTask Object

\`\`\`javascript
{
  type: "implementation",
  complexity: "high",
  userPrompt: "Implement JWT auth",
  detectedAt: "2026-01-14T10:30:00Z"
}
\`\`\`

**Flows**:
1. Created by: UserPromptSubmit Hook
2. Read by: PurposeValidatorAgent
3. Triggers: pendingAnalysis creation

### pendingAnalysis Object

\`\`\`javascript
{
  taskType: "Implementation",
  complexity: "High",
  recommendedLoop: "macro",
  reasoning: "Multiple components needed",
  clarificationQuestions: ["Token storage?"],
  guidance: "Spawn auth-specialist, security-specialist"
}
\`\`\`

**Flows**:
1. Created by: PurposeValidatorAgent
2. Read by: ForgeCoreManager
3. Triggers: coordinatorPlan creation

---

## 📝 See Also

- [[🔄 Workflows & Procedures]] → Loop execution workflow
- [[🔌 Communication Protocols]] → Agent communication
      `.trim(),
    },
  ],
};
