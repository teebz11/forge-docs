const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

function createHeading(level, text) {
  const type = `heading_${level}`;
  return { type, [type]: { rich_text: [{ type: 'text', text: { content: text } }] } };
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

function generateDecisionLog() {
  return `
# Decision Log & Tracking

## Overview

FORGE ENFORCER implements a comprehensive decision tracking system that captures every decision made during project execution, enabling transparency, learning, and auditability. This document defines the decision log format and usage guidelines.

---

## Decision Record Structure

### Core Decision Interface

interface Decision {
  // Identity
  id: string;                    // Unique UUID for this decision
  timestamp: number;             // Unix timestamp when decision was made
  level: HierarchyLevel;         // N0, N1, N2, N3, N4

  // Decision Making
  decisionMaker: "N2" | "N4" | "USER";
  escalatedBy?: string;          // If escalated from lower level

  // Decision Content
  decisionType: DecisionType;
  aspectType: AspectType;
  subject: string;               // Short title
  description: string;           // Detailed description

  // Options
  options: DecisionOption[];
  selectedOption: string;

  // Rationale
  rationale: string;             // Why this option was selected

  // Execution
  automationLevel: AutomationLevel;
  status: DecisionStatus;

  // Outcome
  outcome?: "SUCCESS" | "FAILURE" | "PARTIAL";
}

### Decision Option Structure

interface DecisionOption {
  id: string;
  description: string;
  pros: string[];
  cons: string[];
  riskLevel: 'low' | 'medium' | 'high';
  estimatedEffort: string;
  confidence: number;            // 0.0 to 1.0
}

---

## Decision Types

### 1. QUESTION
**Description**: Routine decision requiring choice between options

**Examples**:
- Which testing framework to use?
- Where to place configuration files?
- Which naming convention to follow?

**Handling**: Based on automation level
- Fully Autonomous: N2/N4 decides without user input
- Semi-Autonomous: N2/N4 decides, notifies user
- Interactive: Ask user for input
- Manual: User must decide

### 2. PIVOT ⭐ (CRITICAL)
**Description**: Changing approach, strategy, or direction mid-project

**Rule**: ALWAYS suggested to user for awareness and potential override

**Examples**:
- Switching from REST to GraphQL
- Changing database architecture
- Aborting current approach for better alternative
- Re-architecting major component

**PIVOT Decision Flow**:

When N4 or N2 wants to pivot:

1. Current approach explained
   - What we're doing now
   - Why we started this way

2. Why pivot is needed
   - Problem with current approach
   - Blocker discovered
   - Better alternative identified

3. Proposed new approach
   - What we want to change to
   - Why it's better
   - Estimated impact

4. Impact assessment
   - Work completed (will be lost or adapted)
   - Work remaining (changes required)
   - Timeline impact
   - Risk assessment

5. Present to user as SUGGESTION
   - Clear explanation
   - Recommendation
   - Option to approve, reject, or discuss

6. User decides
   - Approve: Execute pivot
   - Reject: Continue with current approach
   - Discuss: Clarify concerns, decide after discussion

**Example PIVOT Decision**:

interface Decision {
  id: 'pivot-001';
  decisionType: PIVOT;
  subject: 'Switch from REST to GraphQL';
  description: 'Current REST approach cannot efficiently handle nested data requirements. GraphQL would reduce over-fetching by 60%.';

  rationale: 'After implementing 3 endpoints, we discovered that clients need 5-6 related resources per request. REST requires 6 round trips, GraphQL would need 1. Performance impact: 600ms -> 100ms per request.';

  options: [
    {
      id: 'pivot-to-graphql',
      description: 'Switch to GraphQL API',
      pros: ['Single round trip', 'Type-safe schema', 'Better developer experience'],
      cons: ['3 endpoints completed (lost)', 'Learning curve', 'New tooling required'],
      riskLevel: 'medium',
      estimatedEffort: '2 days to migrate completed work',
      confidence: 0.9
    },
    {
      id: 'stay-rest',
      description: 'Continue with REST API',
      pros: ['3 endpoints already done', 'Well-understood', 'Simpler tooling'],
      cons: ['6 round trips per request', 'Over-fetching data', 'Poorer performance'],
      riskLevel: 'low',
      estimatedEffort: '0 (no change)',
      confidence: 0.6
    }
  ],

  selectedOption: 'pivot-to-graphql';
  automationLevel: INTERACTIVE;  // MUST involve user
  status: PENDING_USER_APPROVAL;

  outcome: PENDING;  // Awaiting user decision
}

### 3. SUGGESTION
**Description**: Recommending an approach or improvement

**Examples**:
- Consider using library X instead of Y
- Suggest refactoring for better performance
- Recommend adding caching layer

**Handling**: Based on automation level
- Fully Autonomous: N2/N4 implements automatically
- Semi-Autonomous: N2/N4 implements, notifies user
- Interactive: Suggest to user, wait for approval
- Manual: Notify user, user decides

### 4. APPROVAL
**Description**: Requesting user approval for action

**Examples**:
- Install new dependency
- Delete deprecated code
- Run expensive operation

**Handling**: ALWAYS requires user approval

---

## Aspect Types

Every decision is categorized by aspect:

### STRATEGIC
**Scope**: Long-term direction, architecture, technology choices

**Examples**:
- Microservices vs monolith
- Database selection
- Framework selection
- Deployment strategy

### AESTHETIC
**Scope**: UI/UX, design, user experience

**Examples**:
- Design system choice
- Color scheme
- Layout approach
- Component library

### TECHNICAL
**Scope**: Implementation details, code structure, algorithms

**Examples**:
- Code organization
- Error handling strategy
- Testing approach
- Performance optimization

### ORGANIZATIONAL
**Scope**: Team, process, workflow

**Examples**:
- Team structure
- Development methodology
- Code review process
- Documentation approach

### BUSINESS
**Scope**: Requirements, priorities, constraints

**Examples**:
- Feature prioritization
- Timeline decisions
- Resource allocation
- Trade-off decisions

---

## Automation Levels

### FULLY_AUTONOMOUS
**Definition**: N2/N4 decides and acts without user involvement

**When to Use**:
- Low-risk decisions
- Well-established patterns
- Clear best practices
- Reversible decisions

**Examples**:
- Using ESLint for linting
- Placing tests in /tests directory
- Using standard file naming

**User Notification**: Optional (can be logged only)

### SEMI_AUTONOMOUS
**Definition**: N2/N4 decides and acts, notifies user after

**When to Use**:
- Medium-risk decisions
- Established patterns with variations
- User awareness helpful but not required

**Examples**:
- Choosing specific library (e.g., axios vs fetch)
- Refactoring approach
- Caching strategy

**User Notification**: Required (after decision made)

### INTERACTIVE
**Definition**: N2/N4 suggests, user decides

**When to Use**:
- High-risk decisions
- Multiple valid options
- User preference important
- Irreversible decisions

**Examples**:
- Architecture choice (microservices vs monolith)
- Database selection
- Major library selection

**User Notification**: Required (before decision made)

### MANUAL
**Definition**: User must decide, N2/N4 provides information only

**When to Use**:
- Critical decisions
- Business impact
- Requires domain knowledge N2/N4 lacks
- User responsibility required

**Examples**:
- Feature prioritization
- Timeline commitments
- Budget decisions
- Legal/compliance choices

**User Notification**: Required (user must decide)

---

## Decision Status Flow

### Status Values

1. **PROPOSED**
   - Decision suggested but not yet evaluated

2. **EVALUATING**
   - Options being generated and analyzed

3. **PENDING_USER_APPROVAL**
   - Decision ready, awaiting user input

4. **APPROVED**
   - Decision approved, ready to execute

5. **REJECTED**
   - Decision rejected, alternative needed

6. **EXECUTING**
   - Decision being implemented

7. **COMPLETED**
   - Decision fully implemented

8. **FAILED**
   - Implementation failed, need alternative

9. **ROLLED_BACK**
   - Decision rolled back after failure

### Status Transitions

PROPOSED → EVALUATING → PENDING_USER_APPROVAL → APPROVED → EXECUTING → COMPLETED
                                                             ↓
                                                         FAILED
                                                             ↓
                                                        ROLLED_BACK

PROPOSED → EVALUATING → REJECTED (start over with new options)

---

## Decision Tracking in Practice

### Example 1: Technical Decision (FULLY_AUTONOMOUS)

Decision: Use ESLint for code linting

{
  id: 'decision-001';
  timestamp: 1705276800000;
  level: 'N1';
  decisionMaker: 'N2';
  decisionType: 'QUESTION';
  aspectType: 'TECHNICAL';
  subject: 'Use ESLint for code linting';
  description: 'Project needs linting to maintain code quality';

  options: [
    {
      id: 'eslint',
      description: 'Use ESLint',
      pros: ['Industry standard', 'Excellent TypeScript support', 'Highly configurable'],
      cons: ['Configuration complexity'],
      riskLevel: 'low',
      estimatedEffort: '30 minutes setup',
      confidence: 0.95
    }
  ],

  selectedOption: 'eslint';
  rationale: 'ESLint is the de facto standard for JavaScript/TypeScript linting';
  automationLevel: 'FULLY_AUTONOMOUS';
  status: 'COMPLETED';
  outcome: 'SUCCESS';
}

**Result**: N2 installs and configures ESLint automatically, logs decision to evolution tracking.

### Example 2: PIVOT Decision (INTERACTIVE)

Decision: Switch from REST to GraphQL (see full example above)

**Result**:
1. N4 detects REST limitation
2. N4 escalates to N2 as PIVOT
3. N2 prepares impact assessment
4. N2 presents to user as SUGGESTION
5. User reviews options
6. User approves pivot
7. N2 coordinates N4 to implement GraphQL
8. Decision logged to evolution tracking

### Example 3: Strategic Decision (MANUAL)

Decision: Prioritize feature A over feature B

{
  id: 'decision-002';
  timestamp: 1705363200000;
  level: 'N1';
  decisionMaker: 'USER';
  decisionType: 'QUESTION';
  aspectType: 'BUSINESS';
  subject: 'Feature prioritization';
  description: 'Limited time, need to choose between Feature A and Feature B';

  options: [
    {
      id: 'feature-a',
      description: 'Implement Feature A first',
      pros: ['Higher business value', 'Requested by key customer'],
      cons: ['Takes 2x longer', 'Blocks Feature B'],
      riskLevel: 'medium',
      estimatedEffort: '2 weeks',
      confidence: 0.8
    },
    {
      id: 'feature-b',
      description: 'Implement Feature B first',
      pros: ['Faster to implement', 'Enables Feature A'],
      cons: ['Lower business value', 'Nice-to-have'],
      riskLevel: 'low',
      estimatedEffort: '1 week',
      confidence: 0.7
    }
  ],

  selectedOption: 'feature-a';
  rationale: 'Customer request drives business priority';
  automationLevel: 'MANUAL';
  status: 'COMPLETED';
  outcome: 'SUCCESS';
}

**Result**: N2 provides information, user makes decision, N2 logs to evolution tracking.

---

## Decision Storage

### Evolution Tracking Format

Decisions are stored in evolution/decision-records/:

{
  \"id\": \"decision-001\",
  \"version\": 1,
  \"type\": \"decision\",
  \"timestamp\": 1705276800000,
  \"level\": \"N1\",
  \"decisionMaker\": \"N2\",
  \"decisionType\": \"QUESTION\",
  \"aspectType\": \"TECHNICAL\",
  \"subject\": \"Use ESLint for code linting\",
  \"description\": \"Project needs linting to maintain code quality\",
  \"options\": [
    {
      \"id\": \"eslint\",
      \"description\": \"Use ESLint\",
      \"pros\": [\"Industry standard\", \"Excellent TypeScript support\"],
      \"cons\": [\"Configuration complexity\"],
      \"riskLevel\": \"low\",
      \"estimatedEffort\": \"30 minutes setup\",
      \"confidence\": 0.95
    }
  ],
  \"selectedOption\": \"eslint\",
  \"rationale\": \"ESLint is the de facto standard for JavaScript/TypeScript linting\",
  \"automationLevel\": \"FULLY_AUTONOMOUS\",
  \"status\": \"COMPLETED\",
  \"outcome\": \"SUCCESS\",
  \"relatedComponents\": [\"component-eslint-setup\"],
  \"tags\": [\"linting\", \"code-quality\", \"tooling\"]
}

### Decision Search

Find all PIVOT decisions:

// Find all pivot decisions for a project
const pivots = await evolutionTracking.query({
  type: 'decision',
  decisionType: 'PIVOT',
  level: 'N1'
});

Find all decisions by aspect:

// Find all STRATEGIC decisions
const strategicDecisions = await evolutionTracking.query({
  type: 'decision',
  aspectType: 'STRATEGIC'
});

Find all failed decisions:

// Find decisions that failed and were rolled back
const failures = await evolutionTracking.query({
  type: 'decision',
  status: 'FAILED'
});

---

## PIVOT Decision Rules ⭐

### When PIVOT is Triggered

**Automatic Triggers**:
1. Current approach blocked (no viable path forward)
2. Significant inefficiency discovered (>50% improvement possible)
3. Better alternative identified (significant advantage)
4. Requirements changed (current approach no longer valid)

**Manual Triggers**:
1. N4 specialist recommends pivot
2. User requests reconsideration
3. Observer detects stuck pattern

### PIVOT Notification Requirements

**MUST Include**:
1. Current approach summary
2. Why pivot is necessary
3. Proposed new approach
4. Impact assessment (work lost, work remaining, timeline)
5. Risk assessment
6. Clear recommendation

**Format**:

**PIVOT PROPOSAL: [Subject]**

**Current Approach**:
- What we're doing: [description]
- Work completed: [list completed items]
- Why we started this way: [original rationale]

**Why Pivot**:
- Problem discovered: [description]
- Impact: [how serious]
- Why current approach cannot continue: [explanation]

**Proposed New Approach**:
- What we change to: [description]
- Why it's better: [advantages]
- Evidence: [data, benchmarks, precedents]

**Impact Assessment**:
- Work completed that will be lost: [list]
- Work completed that can be adapted: [list]
- Remaining work changes: [description]
- Timeline impact: [estimate]
- Risk level: [assessment]

**Recommendation**:
- [APPROVE/REJECT] pivot to [new approach]
- Confidence: [0.0-1.0]

**User Action Required**:
- [ ] Approve pivot
- [ ] Reject pivot
- [ ] Discuss concerns

### PIVOT Decision Flow

1. N4 or N2 detects need for pivot
2. Escalates with PIVOT flag
3. N2 prepares impact assessment
4. N2 presents to user in formatted proposal
5. User reviews proposal
6. User decision:
   - Approve: Execute pivot
   - Reject: Continue current approach (explain why)
   - Discuss: Clarify concerns, decide after discussion
7. Decision logged to evolution tracking
8. Status tracked through implementation

---

## Decision Best Practices

### For N2/N4 (AI Agents)

✅ **DO**:
- Generate multiple options for important decisions
- Provide clear rationale for recommendations
- Assess risk levels accurately
- Estimate effort realistically
- Flag PIVOT decisions explicitly
- Respect automation levels

❌ **DON'T**:
- Make PIVOT decisions without user involvement
- Ignore user preferences
- Overestimate confidence
- Underestimate risks
- Skip impact assessment for major changes

### For Users

✅ **DO**:
- Review PIVOT proposals carefully
- Ask questions about unclear decisions
- Provide feedback on decision quality
- Document business constraints
- Learn from past decisions

❌ **DON'T**:
- Approve PIVOTs without understanding impact
- Ignore decision notifications
- Skip reviewing options
- Forget to update business context

---

## Decision Metrics

### Track These Metrics

**Decision Volume**:
- Decisions per day/week
- By type (QUESTION, PIVOT, SUGGESTION, APPROVAL)
- By level (N0, N1, N2, N3, N4)
- By aspect (STRATEGIC, AESTHETIC, TECHNICAL, ORGANIZATIONAL, BUSINESS)

**Decision Outcomes**:
- Success rate (by type, level, aspect)
- Failure rate (by type, level, aspect)
- Pivot success rate (did pivot improve things?)

**Automation Effectiveness**:
- How often Fully Autonomous decisions succeed
- How often Semi-Autonomous decisions get overridden
- How often Interactive decisions follow N2/N4 recommendation

**Decision Speed**:
- Average time from PROPOSED to COMPLETED
- By automation level
- By decision type

### Use Metrics To Improve

- **High failure rate for specific decision type** → Improve evaluation process
- **Low autonomous decision success** → Reduce autonomy level
- **Pivots failing frequently** → Improve initial approach selection
- **Slow decisions** → Streamline approval process

---

## Summary

FORGE ENFORCER decision tracking provides:

✅ **Complete Decision Audit**: Every decision recorded with UUID
✅ **4 Decision Types**: QUESTION, PIVOT, SUGGESTION, APPROVAL
✅ **5 Aspect Types**: STRATEGIC, AESTHETIC, TECHNICAL, ORGANIZATIONAL, BUSINESS
✅ **4 Automation Levels**: FULLY_AUTONOMOUS, SEMI_AUTONOMOUS, INTERACTIVE, MANUAL
✅ **PIVOT Protection**: All pivots require user approval
✅ **Outcome Tracking**: SUCCESS, FAILURE, PARTIAL outcomes tracked
✅ **Searchable**: Query by type, aspect, level, status, outcome

**Result**: Complete transparency and learnability from every project decision.
`;
}

async function findOrCreatePage(title) {
  const pages = await notion.blocks.children.list({ block_id: PARENT_PAGE_ID, page_size: 100 });
  const existing = pages.results.find(p => p.type === 'child_page' && p.child_page.title === title);

  if (existing) {
    return existing.id;
  }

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

  while (i < lines.length && blocks.length < 100) {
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
      if (blocks.length + codeBlocks.length <= 100) {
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
  console.log('📚 Creating Decision Log Documentation...\n');

  const content = generateDecisionLog();
  const pageId = await findOrCreatePage('Decision Log & Tracking');
  const blockCount = await updatePage(pageId, content);

  console.log('✅ Created "Decision Log & Tracking" with ' + blockCount + ' blocks');
}

main().catch(console.error);
