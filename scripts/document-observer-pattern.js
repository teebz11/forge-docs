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

function generateObserverPatternDocumentation() {
  return `
# Observer Pattern Implementation

## Overview

The FORGE ENFORCER v2.0.0 implements an **adversarial observer pattern** across all hierarchy levels (N1, N3, N4) to provide independent validation that finds issues rather than confirming success. Unlike traditional confirmation bias, observers actively look for problems, ensuring quality and preventing stuck states.

---

## Adversarial Observer Principle

### Core Philosophy

**Traditional Observer**: "Did everything go well?" → Confirmation bias

**Adversarial Observer**: "What went wrong?" → Critical thinking

### Key Principles

1. **External Perspective**: Observers see what executors miss
2. **Issue-Focused**: Job is to FIND problems, not confirm success
3. **Failure Memory**: Tracks patterns of failures to detect stuck states
4. **Severity-Based Response**: Different actions based on violation severity
5. **Independence**: Observers operate independently from executors

### Observer Types

| Observer | Level | Focus |
|----------|-------|-------|
| **N1Observer** | Project (N1) | Loop completion, task requirements, stuck patterns |
| **N3Observer** | Domain (N3) | Domain pattern quality, cross-domain consistency |
| **N4Observer** | Sub-domain (N4) | Sub-domain specialization, capability validation |

---

## N1 Observer (Project Level)

### Purpose

Provides adversarial validation for project-level loops, detecting incomplete solutions, missing requirements, and stuck execution patterns.

### Location

src/observers/n1Observer.ts

### Responsibilities

**1. Task Completion Validation**
- Exit code validation (must be 0)
- Solution existence check
- Requirements satisfaction verification

**2. Stuck Pattern Detection**
- Semantic analysis of failure patterns
- Frequency analysis (5+ failures in 10 attempts)
- Pattern identification and escalation

**3. Requirement Definition**
- Analyze task to derive requirements
- Check for implicit requirements
- Validate requirement satisfaction

### Validation Implementation

**Completion Validation**

async validateCompletion(result: LoopResult, task: string): Promise<CompletionValidationResponse> {
  const requirements = this.defineRequirements(task, result);
  const violations: Violation[] = [];

  // Check exit code (must be 0)
  if (result.exitCode !== 0) {
    violations.push({
      type: 'error_present',
      description: 'Task failed with exit code ' + result.exitCode,
      severity: 'critical'
    });
  }

  // Check solution exists
  if (!result.solution) {
    violations.push({
      type: 'incomplete',
      description: 'No solution provided',
      severity: 'critical'
    });
  }

  // Check requirements met
  for (const requirement of requirements) {
    if (!this.checkRequirement(result, requirement)) {
      violations.push({
        type: 'missing_requirement',
        description: 'Requirement not met: ' + requirement,
        severity: 'high'
      });
    }
  }

  return {
    isValid: violations.filter(v => v.severity === 'critical').length === 0,
    violations,
    action: this.determineAction(violations),
    confidence: this.calculateConfidence(violations)
  };
}

### Stuck Pattern Detection

**Detection Algorithm**

1. Track validation history (last 10 validations)
2. Count failures in recent history
3. Analyze semantic patterns in failures
4. Flag stuck state if 5+ failures detected

**Pattern Detection**

async detectPattern(context: Record<string, unknown>): Promise<PatternDetectionResponse> {
  const history = this.state.validationHistory;

  if (history.length < 10) {
    return { isValid: true, action: 'accept', confidence: 1.0 };
  }

  const recentHistory = history.slice(-10);
  const failures = recentHistory.filter(h => !h.isValid);

  // Semantic stuck pattern detection
  if (failures.length >= 5) {
    const pattern = this.analyzeFailurePattern(failures);
    return {
      isValid: false,
      pattern: {
        type: 'stuck_loop',
        description: 'Semantic stuck pattern detected',
        evidence: failures.map(f => f.taskId),
        frequency: failures.length
      },
      violations: [{
        type: 'stuck_loop',
        description: 'Stuck in pattern: ' + pattern,
        severity: 'high'
      }],
      action: 'escalate',
      confidence: 0.8
    };
  }

  return { isValid: true, action: 'accept', confidence: 1.0 };
}

### Violation Response Strategy

**Critical Violations** (severity: 'critical')
- Action: abort or retry (if recoverable)
- Examples: Exit code 1, no solution provided
- Response: Immediate intervention required

**High Severity** (severity: 'high')
- Action: escalate or retry with refinement
- Examples: Missing requirements, stuck loop
- Response: Escalate to higher-level intervention

**Medium/Low Severity**
- Action: refine and retry
- Examples: Quality issues, minor gaps
- Response: Iterative improvement

**No Violations**
- Action: accept result
- Confidence: High (≥ 0.8)
- Response: Continue to next phase

### Integration with Loop Execution

**Pre-Execution**
- Define requirements from task
- Establish success criteria
- Set up validation checkpoints

**During Execution**
- Monitor progress
- Track intermediate results
- Detect deviation patterns

**Post-Execution**
- Validate completion
- Check requirements met
- Detect stuck patterns
- Determine next action

---

## N3 Observer (Domain Level)

### Purpose

Provides adversarial validation for domain-level patterns, ensuring quality, consistency, and cross-domain compatibility.

### Responsibilities

**1. Domain Pattern Validation**
- Pattern completeness check
- Domain specification validation
- Confidence threshold verification (≥ 0.6)

**2. Cross-Domain Consistency**
- Check for conflicts with other domains
- Validate pattern reusability
- Ensure domain boundaries respected

**3. Pattern Quality Assessment**
- Success rate validation
- Cross-project usage verification
- Pattern maturity assessment

### Validation Implementation

**Pattern Validation**

async validatePattern(pattern: Pattern, domain: string): Promise<ValidationResponse> {
  const violations: Violation[] = [];

  // Check domain specification
  if (pattern.domain !== domain) {
    violations.push({
      type: 'domain_mismatch',
      description: 'Pattern domain ' + pattern.domain + ' does not match expected ' + domain,
      severity: 'critical'
    });
  }

  // Check confidence threshold
  if (pattern.confidence < 0.6) {
    violations.push({
      type: 'low_confidence',
      description: 'Pattern confidence ' + pattern.confidence + ' below domain threshold 0.6',
      severity: 'high'
    });
  }

  // Check success rate
  if (pattern.successRate < 0.7) {
    violations.push({
      type: 'low_success_rate',
      description: 'Pattern success rate ' + pattern.successRate + ' below minimum 0.7',
      severity: 'medium'
    });
  }

  return {
    isValid: violations.filter(v => v.severity === 'critical').length === 0,
    violations,
    action: this.determineAction(violations)
  };
}

**Cross-Domain Consistency Check**

async checkCrossDomainConsistency(pattern: Pattern, allDomains: string[]): Promise<CrossDomainResponse> {
  const conflicts: string[] = [];

  for (const domain of allDomains) {
    if (domain === pattern.domain) continue;

    const domainPatterns = await this.getPatternsForDomain(domain);
    const conflictsInDomain = domainPatterns.filter(p =>
      this.isConflicting(pattern, p)
    );

    if (conflictsInDomain.length > 0) {
      conflicts.push(domain);
    }
  }

  return {
    hasConflicts: conflicts.length > 0,
    conflictingDomains: conflicts,
    recommendation: conflicts.length > 0 ? 'resolve_conflicts' : 'accept'
  };
}

### Integration with Domain Manager

**Pattern Storage**
- Validates all patterns before storage
- Rejects patterns failing validation
- Returns detailed violation reports

**Pattern Retrieval**
- Validates pattern relevance
- Checks for updated versions
- Ensures pattern applicability

**Pattern Promotion**
- Validates N3 → N0 promotion candidates
- Checks cross-domain applicability
- Ensures universal pattern criteria met

---

## N4 Observer (Sub-Domain Level)

### Purpose

Provides adversarial validation for sub-domain patterns, ensuring hyper-specialization quality and capability validity.

### Responsibilities

**1. Sub-Domain Pattern Validation**
- Sub-domain specification validation
- Confidence threshold verification (≥ 0.5)
- Specialization completeness check

**2. Capability Validation**
- Capability existence verification
- Capability quality assessment
- Capability routing validation

**3. Pattern Provenance Validation**
- Project usage tracking
- Success rate calculation
- Cross-project pattern detection

### Validation Implementation

**Sub-Domain Pattern Validation**

async validateSubDomainPattern(pattern: Pattern, subDomain: string): Promise<ValidationResponse> {
  const violations: Violation[] = [];

  // Check sub-domain specification
  if (pattern.subDomain !== subDomain) {
    violations.push({
      type: 'subdomain_mismatch',
      description: 'Pattern sub-domain ' + pattern.subDomain + ' does not match expected ' + subDomain,
      severity: 'critical'
    });
  }

  // Check confidence threshold
  if (pattern.confidence < 0.5) {
    violations.push({
      type: 'low_confidence',
      description: 'Pattern confidence ' + pattern.confidence + ' below sub-domain threshold 0.5',
      severity: 'high'
    });
  }

  // Check specialization completeness
  if (!this.isSpecializedEnough(pattern)) {
    violations.push({
      type: 'insufficient_specialization',
      description: 'Pattern lacks required sub-domain specialization',
      severity: 'medium'
    });
  }

  return {
    isValid: violations.filter(v => v.severity === 'critical').length === 0,
    violations,
    action: this.determineAction(violations)
  };
}

**Capability Validation**

async validateCapability(capability: string, subDomain: string): Promise<CapabilityValidationResponse> {
  const violations: Violation[] = [];

  // Check capability existence
  if (!this.hasCapability(capability)) {
    violations.push({
      type: 'capability_not_found',
      description: 'Capability ' + capability + ' not found in sub-domain ' + subDomain,
      severity: 'critical'
    });
  }

  // Check capability quality
  const quality = this.assessCapabilityQuality(capability);
  if (quality.score < 0.7) {
    violations.push({
      type: 'low_capability_quality',
      description: 'Capability quality ' + quality.score + ' below minimum 0.7',
      severity: 'high'
    });
  }

  return {
    isValid: violations.filter(v => v.severity === 'critical').length === 0,
    violations,
    quality,
    action: this.determineAction(violations)
  };
}

### Pattern Provenance Tracking

**Provenance Record**

interface PatternProvenance {
  patternId: string;
  subDomain: string;
  projectUsage: ProjectUsage[];
  firstUsed: Date;
  lastUsed: Date;
  usageCount: number;
  successRate: number;
  crossProjectCandidate: boolean;
}

**Cross-Project Pattern Detection**

getCrossProjectPatterns(): Pattern[] {
  return this.patterns.filter(pattern => {
    const uniqueProjects = new Set(
      pattern.provenance.map(p => p.projectId)
    );
    return uniqueProjects.size >= 3; // Used in 3+ projects
  });
}

### Integration with Sub-Domain Manager

**Pattern Storage**
- Validates all patterns before storage
- Tracks provenance metadata
- Identifies cross-project candidates

**Capability Routing**
- Validates capability requests
- Checks routing efficiency
- Monitors hit/miss rates

**Feedback Aggregation**
- Validates feedback quality
- Aggregates success metrics
- Updates pattern statistics

---

## Observer Communication

### Inter-Observer Communication

**N1 → N3 → N0 Escalation**
- N1 detects stuck pattern → Escalates to N3
- N3 detects cross-domain issue → Escalates to N0
- N0 provides global perspective

**N4 → N3 → N0 Escalation**
- N4 detects specialization issue → Escalates to N3
- N3 detects domain-wide issue → Escalates to N0
- N0 decides on universal pattern promotion

### Observer State Management

**Shared State**
- Validation history
- Violation tracking
- Pattern statistics

**Isolated State**
- Observer-specific configuration
- Level-specific validation rules
- Independent failure tracking

### Observer Triggers

**Automatic Triggers**
- After every loop execution (N1)
- Before pattern storage (N3, N4)
- On pattern promotion (N3)
- On capability request (N4)

**Manual Triggers**
- User-initiated validation
- Health check requests
- Diagnostic validation

---

## Violation Handling

### Violation Categories

**Type Categories**
- error_present: Execution failed
- incomplete: Missing solution
- missing_requirement: Requirement not met
- stuck_loop: Repeated failure pattern
- domain_mismatch: Wrong domain
- subdomain_mismatch: Wrong sub-domain
- low_confidence: Confidence below threshold
- low_success_rate: Success rate below minimum
- capability_not_found: Capability doesn't exist

**Severity Levels**
- critical: Immediate attention required
- high: Escalation or retry needed
- medium: Refinement needed
- low: Minor issue, can be deferred

### Violation Response Actions

**accept**
- No violations or only low severity
- Continue with execution
- High confidence

**retry**
- Recoverable violations
- Attempt with refinement
- Limited retry count

**escalate**
- High severity violations
- Cross-layer issues
- Stuck patterns

**abort**
- Critical violations
- Unrecoverable errors
- System safety concerns

### Violation Recovery

**Automatic Recovery**
- Retry with refinement
- Escalate to higher layer
- Circuit breaker recovery

**Manual Recovery**
- User intervention
- Configuration adjustment
- System restart

---

## Best Practices

### Observer Implementation

✅ DO: Make observers independent from executors
✅ DO: Focus on finding problems, not confirming success
✅ DO: Track failure patterns for stuck detection
✅ DO: Use severity-based response strategies

❌ DON'T: Let observers influence execution (only validate)
❌ DON'T: Ignore low-severity violations
❌ DON'T: Confirm success without thorough validation
❌ DON'T: Skip observer validation for speed

### Validation Design

✅ DO: Validate at appropriate abstraction level
✅ DO: Provide clear violation messages
✅ DO: Use confidence scores for ambiguity
✅ DO: Track validation history

❌ DON'T: Over-validate (block legitimate work)
❌ DON'T: Under-validate (miss critical issues)
❌ DON'T: Use arbitrary thresholds
❌ DON'T: Ignore validation context

### Escalation Strategy

✅ DO: Escalate when unable to resolve locally
✅ DO: Provide context when escalating
✅ DO: Follow defined escalation paths
✅ DO: Document escalation reasons

❌ DON'T: Escalate prematurely
❌ DON'T: Skip escalation levels
❌ DON'T: Escalate without context
❌ DON'T: Forget to follow up

---

## Summary

The FORGE ENFORCER observer pattern provides:

✅ **Adversarial Validation**: Independent observers find issues, don't confirm success
✅ **Multi-Level Coverage**: N1 (project), N3 (domain), N4 (sub-domain) observers
✅ **Stuck Pattern Detection**: Semantic analysis of failure patterns
✅ **Severity-Based Response**: Different actions for different violation levels
✅ **Cross-Layer Escalation**: N1 → N3 → N0 escalation path
✅ **Pattern Quality**: Ensures high-quality patterns at all levels
✅ **Provenance Tracking**: Tracks pattern usage across projects

**Key Principles**:
1. Observers are independent from executors
2. Focus is on finding problems, not confirming success
3. Severity determines response action
4. Escalation follows defined paths
5. Failure memory enables stuck pattern detection

**Result**: A robust validation system that prevents poor quality patterns, detects stuck states early, and ensures continuous improvement through adversarial feedback.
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
  console.log('📚 Creating Observer Pattern Documentation...\n');

  const content = generateObserverPatternDocumentation();
  const pageId = await findOrCreatePage('Observer Pattern Implementation');
  const blockCount = await updatePage(pageId, content);

  console.log('✅ Created "Observer Pattern Implementation" with ' + blockCount + ' blocks');
}

main().catch(console.error);
