/**
 * ALGORITHMS & LOGIC SECTION CONTENT
 */

module.exports = {
  title: 'Algorithms & Logic',
  icon: '🧮',
  description: 'Detection algorithms, decision logic, and computations',
  children: [
    {
      title: 'Task Type Detection',
      content: `
# Task Type Detection Algorithm

How PurposeValidatorAgent determines task type.

---

## 🧮 Algorithm

\`\`\`typescript
function detectTaskType(prompt: string): TaskType {
  const keywords = {
    implementation: ['implement', 'create', 'add', 'build', 'make'],
    bugfix: ['fix', 'broken', 'not working', 'error', 'bug'],
    exploration: ['explain', 'how does', 'where is', 'find', 'show me'],
    simple: ['what is', 'list', 'check', 'verify']
  };

  const lowerPrompt = prompt.toLowerCase();

  // Check each category
  for (const [type, words] of Object.entries(keywords)) {
    if (words.some(word => lowerPrompt.includes(word))) {
      return type;
    }
  }

  // Default: simple (direct answer)
  return 'simple';
}
\`\`\`

---

## 📊 Decision Tree

\`\`\`
┌─────────────────────┐
│  User Prompt Input  │
└──────────┬──────────┘
           │
           ↓
    Contains "implement"?
    ↓Yes              ↓No
Implementation    Contains "fix"?
                      ↓Yes        ↓No
                    Bugfix     Contains "explain"?
                                ↓Yes          ↓No
                            Exploration    Simple
\`\`\`

---

## 🎯 Complexity Assessment

\`\`\`typescript
function assessComplexity(task: string, type: TaskType): Complexity {
  let score = 0;

  // File count indicator
  const fileMatches = task.match(/file|files|component/gi);
  if (fileMatches) score += fileMatches.length * 2;

  // Step indicator
  const stepWords = ['then', 'after', 'before', 'also', 'additionally'];
  const stepCount = stepWords.filter(w => task.toLowerCase().includes(w)).length;
  score += stepCount;

  // Complexity keywords
  const complexityKeywords = {
    'system': 3,
    'architecture': 4,
    'multiple': 2,
    'integrate': 3,
    'refactor': 3
  };

  for (const [keyword, points] of Object.entries(complexityKeywords)) {
    if (task.toLowerCase().includes(keyword)) {
      score += points;
    }
  }

  // Classify
  if (score <= 5) return 'low';
  if (score <= 10) return 'medium';
  return 'high';
}
\`\`\`

---

## 📝 Examples

| Prompt | Type | Complexity | Reasoning |
|-------|------|------------|-----------|
| "Add logging function" | Implementation | Low | Single function |
| "Implement auth system" | Implementation | High | Multiple components |
| "Fix login bug" | Bugfix | Medium | Depends on bug |
| "Explain JWT tokens" | Exploration | Low | Informational |
| "What files changed?" | Simple | Low | Direct answer |

---

## 🔧 Configuration

**Thresholds**:
- Low: Score <= 5
- Medium: Score 6-10
- High: Score > 10
      `.trim(),
    },
    {
      title: 'Escalation Decision Logic',
      content: `
# Escalation Decision Logic

When and how to escalate from micro-loop to macro-loop.

---

## 🧮 Escalation Algorithm

\`\`\`typescript
function shouldEscalate(microLoop: MicroLoopState): boolean {
  // Condition 1: Max iterations reached
  if (microLoop.iterations >= 5) {
    return !microLoop.completed;
  }

  // Condition 2: Stuck pattern (3+ similar responses)
  if (detectStuckPattern(microLoop.history)) {
    return true;
  }

  // Condition 3: No progress (output doesn't change)
  if (noProgress(microLoop.history)) {
    return true;
  }

  // Condition 4: User explicitly requested macro-loop
  if (microLoop.userRequested === 'macro') {
    return true;
  }

  return false;
}
\`\`\`

---

## 🔍 Stuck Pattern Detection

\`\`\`typescript
function detectStuckPattern(history: Iteration[]): boolean {
  if (history.length < 3) return false;

  const lastThree = history.slice(-3);

  // Check if responses are similar
  const similarity = calculateSimilarity(
    lastThree[0].output,
    lastThree[1].output,
    lastThree[2].output
  );

  return similarity > 0.85;  // 85% similarity threshold
}
\`\`\`

---

## 📊 Escalation Flow

\`\`\`
Micro-Loop (Single Agent)
    ↓
┌─────────────────────────────┐
│  Iteration 5 OR Stuck       │
│  pattern detected           │
└─────────────┬───────────────┘
              ↓
         Assess situation
              ↓
    ┌─────────┴─────────┐
    │                   │
Can be fixed?      Need specialized agents?
    │                   │
   Yes                 Yes
    ↓                   ↓
Continue       Escalate to Macro-Loop
Micro          (Spawn specialists)
    ↓                   ↓
Complete         Parallel execution
\`\`\`

---

## 🎯 Escalation Record

When escalation occurs, it's recorded:

\`\`\`markdown
### Loop History
- [10:30:00] Started: "Implement auth" (micro-loop)
- [10:32:15] Iteration 3: Making progress
- [10:34:30] Iteration 5: Max iterations reached
- [10:34:31] ⚠️ Escalated to macro-loop (Reason: Max iterations)
- [10:34:32] Spawned agents: auth-specialist, security-specialist
\`\`\`

---

## 🔧 Configuration

**Thresholds**:
- \`MAX_ITERATIONS\`: 5 (default)
- \`STUCK_PATTERN_THRESHOLD\`: 0.85 (similarity)
- \`STUCK_PATTERN_MIN_ITERATIONS\`: 3

**Environment Variables**: None (uses hardcoded defaults)

---

## 📝 See Also

- [[🔄 Workflows & Procedures]] → Loop execution workflow
- [[🔧 Component Specifications]] → Loop engines
      `.trim(),
    },
  ],
};
