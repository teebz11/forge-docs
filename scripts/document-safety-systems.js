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

function generateSafetySystemsDocumentation() {
  return `
# Safety & Violation Handling

## Overview

FORGE ENFORCER v2.0.0 implements a comprehensive, multi-layered safety system that prevents system crashes, data corruption, infinite loops, resource exhaustion, and unauthorized operations. Safety systems operate across multiple abstraction layers with different responsibilities and enforcement mechanisms.

---

## Safety System Architecture

### Multi-Layer Safety Approach

**Layer 1: System Safety**
- Pre-flight checks before every operation
- Circuit breaker pattern to prevent error cascades
- Resource monitoring (disk, memory, temp directories)
- Emergency shutdown and recovery capabilities

**Layer 2: Execution Safety**
- Safe hook execution with timeout and retry
- Kill switches for automatic failure detection
- State validation and auto-repair
- Backup and restoration mechanisms

**Layer 3: Validation Safety**
- Adversarial validation at multiple hierarchy levels
- Cross-layer consistency checks
- Pattern quality validation
- Stuck loop detection

**Layer 4: Agent Safety**
- Safe agent spawning with guards
- Working memory subcontexts
- Reflection agent monitoring
- Capability routing protection

---

## System 1: Safety Rails

### Purpose

Core safety system providing pre-flight system verification, circuit breaker pattern, and resource monitoring.

### Location

src/safety/safetyRails.ts

### Pre-Flight Verification

**System Check Result Structure**

interface SystemCheckResult {
  passed: boolean;
  checks: Array<{
    name: string;
    passed: boolean;
    error?: string;
    warning?: string;
  }>;
  criticalFailures: string[];
  warnings: string[];
}

**Checks Performed**

1. **Shutdown State Check**
   - Prevents execution if system is in shutdown state
   - Blocks operations during emergency shutdown
   - Requires manual restart after shutdown

2. **Disk Space Check**
   - Validates minimum available disk space (10MB default)
   - Warning at 50MB remaining
   - Critical failure at 10MB remaining

3. **Temp Directory Check**
   - Ensures temporary directory is writable
   - Creates temp directory if missing
   - Validates file system permissions

4. **Project Directory Check**
   - Validates project directory accessibility
   - Checks for CLAUDE.md presence
   - Verifies directory structure integrity

5. **Log File Size Check**
   - Monitors log file sizes
   - Automatically rotates logs when exceeding limits
   - Prevents disk exhaustion from logs

6. **Memory Usage Check**
   - Monitors heap usage against configured limits
   - Warning at 80% of limit
   - Critical failure at 100% of limit

7. **Node.js Version Check**
   - Ensures compatibility (requires >= 18.0.0)
   - Warns on deprecated versions
   - Blocks execution on incompatible versions

### Circuit Breaker Mechanism

**Purpose**: Prevent infinite error loops and error cascades

**Configuration**

interface CircuitBreakerConfig {
  enable: boolean;
  threshold: number;           // Errors before triggering
  timeWindowMs: number;        // Time window for error counting
  autoRecovery: boolean;       // Auto-restart after cooldown
  cooldownMs: number;          // Cooldown duration
}

**Error Recording**

recordError(): void {
  if (!this.config.enableCircuitBreakers) return;

  this.errorCount++;
  this.lastErrorTime = Date.now();

  if (this.errorCount >= this.config.circuitBreakerThreshold) {
    this.shutdown = true;
    console.error('🚨 SAFETY RAILS: Too many errors, system shutting down');

    if (this.config.circuitBreakerAutoRecovery) {
      setTimeout(() => this.restart(), this.config.circuitBreakerTimeWindowMs);
    }
  }
}

**Thresholds by Environment**

| Environment | Threshold | Time Window | Auto-Recovery |
|-------------|-----------|-------------|---------------|
| Development | 100       | 60000ms     | Yes |
| Production  | 5         | 60000ms     | Optional |
| Testing     | Disabled  | N/A         | N/A |

### Emergency Controls

**emergencyShutdown(reason: string): void**
- Immediate system shutdown
- Blocks all hook execution
- Logs shutdown reason
- Triggers recovery if configured

**restart(): void**
- Clears shutdown state
- Resets error counters
- Re-enables hook execution
- Logs restart event

**isShutdown(): boolean**
- Returns current shutdown state
- Used by all hooks before execution
- Prevents execution during shutdown

---

## System 2: Mode-Aware Safety

### Purpose

Environment-based safety configuration that adapts safety rules based on execution context (development, production, testing).

### Location

src/safety/modeAwareSafety.ts

### Environment Modes

**Development Mode**
- Relaxed rules for fast iteration
- Enhanced logging with sensitive data visible
- Higher thresholds (100 errors before circuit breaker)
- Manual kill switch override allowed
- Memory limits: 1000MB
- Loop limits: 50 iterations

**Production Mode**
- Maximum safety with all features enabled
- Strict controls (5 errors before circuit breaker)
- No manual overrides allowed
- Resource limits: 500MB memory, 5MB log files
- Authentication required for operations
- Automatic backups enabled

**Testing Mode**
- Balanced approach for test execution
- Circuit breakers disabled for tests
- Fast kill switch recovery (1 second)
- Safety bypass allowed for test scenarios
- No memory limits
- Loop limits: 10 iterations

### Safety Feature Matrix

| Feature | Development | Production | Testing |
|---------|-------------|------------|---------|
| Path Validation | ✅ | ✅ | ✅ |
| Input Sanitization | ❌ | ✅ | ✅ |
| Log Sanitization | ❌ | ✅ | ❌ |
| Checksum Validation | ❌ | ✅ | ✅ |
| Rate Limiting | ❌ | ✅ | ❌ |
| Circuit Breakers | ✅ (100) | ✅ (5) | ❌ |
| Kill Switches | ✅ (override) | ✅ (no override) | ✅ (override) |
| Memory Limits | ✅ (1000MB) | ✅ (500MB) | ❌ |
| Loop Limits | ✅ (50) | ✅ (5) | ✅ (10) |
| Auto-Repair | ✅ | ✅ | ✅ |
| Backup | ❌ | ✅ | ❌ |
| File Locking | ❌ | ✅ | ❌ |

### Configuration Detection

**Environment Detection Priority**
1. FORGE_ENV environment variable
2. NODE_ENV environment variable
3. Default to 'development'

**Configuration Loading**

const mode = process.env.FORGE_ENV || process.env.NODE_ENV || 'development';
const config = SAFETY_CONFIGURATIONS[mode];

---

## System 3: Safe Hook Wrapper

### Purpose

Provides execution safety for all hooks with timeout protection, retry logic, and error handling.

### Location

src/safety/safeHookWrapper.ts

### Safe Execution Flow

export async function executeSafely<T>(
  hookFunction: () => Promise<T>,
  options: SafeHookOptions
): Promise<T | null> {
  // 1. Check shutdown state
  if (safety.isShutdown()) {
    console.error('🚨 SAFETY RAILS: Hook blocked - system is shut down');
    return null;
  }

  // 2. Run pre-flight checks
  const checkResult = await safety.preFlightCheck();
  if (!checkResult.passed) {
    console.error('🚨 SAFETY RAILS: Pre-flight checks failed');
    return null;
  }

  // 3. Execute with timeout and retry
  let attempt = 0;
  const maxRetries = options.maxRetries || 2;

  while (attempt <= maxRetries) {
    try {
      const result = await executeWithTimeout(hookFunction, timeoutMs);
      safety.resetErrors();
      return result;
    } catch (error) {
      safety.recordError();
      attempt++;

      if (attempt > maxRetries) {
        console.error('Hook execution failed after ' + maxRetries + ' retries');
        return null;
      }
    }
  }

  return null;
}

### Timeout Protection

**Purpose**: Prevent hooks from running indefinitely

function executeWithTimeout<T>(
  fn: () => Promise<T>,
  timeoutMs: number
): Promise<T> {
  return new Promise(async (resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Hook execution timeout after ' + timeoutMs + 'ms'));
    }, timeoutMs);

    try {
      const result = await fn();
      clearTimeout(timeout);
      resolve(result);
    } catch (error) {
      clearTimeout(timeout);
      reject(error);
    }
  });
}

**Timeout Configuration by Environment**

| Environment | Default Timeout | Max Retries |
|-------------|-----------------|-------------|
| Development | 30000ms (30s)   | 2 |
| Production  | 10000ms (10s)   | 3 |
| Testing     | 60000ms (60s)   | 1 |

### Error Handling

**Error Recording**
- All errors recorded in circuit breaker
- Error count tracked within time window
- Errors outside time window ignored

**Error Recovery**
- Automatic retry with exponential backoff
- Error reset on successful execution
- Max retry limit prevents infinite loops

---

## System 4: N1 Observer (Adversarial Validation)

### Purpose

Provides adversarial validation for project-level loops to detect stuck states, missing requirements, and incomplete solutions.

### Location

src/observers/n1Observer.ts

### Task Completion Validation

**Validation Checks**

1. **Exit Code Validation**
   - Exit code must be 0 (success)
   - Exit code 1 indicates failure
   - Exit code 2 indicates continue (for iteration)

2. **Solution Existence**
   - Solution must be present
   - Empty solutions rejected
   - Null solutions rejected

3. **Requirements Satisfaction**
   - All requirements must be met
   - Missing requirements detected
   - Partial solutions flagged

**Validation Implementation**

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
    action: this.determineAction(violations)
  };
}

### Stuck Pattern Detection

**Purpose**: Detect when system is stuck in a failure loop

**Detection Algorithm**

1. Track validation history
2. Analyze last 10 validations
3. Check for 5+ failures in recent history
4. Identify semantic patterns in failures
5. Flag stuck state if pattern detected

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
- Example: Exit code 1, no solution provided

**High Severity** (severity: 'high')
- Action: escalate or retry with refinement
- Example: Missing requirements, stuck loop

**Medium/Low Severity**
- Action: refine and retry
- Example: Quality issues, minor gaps

**No Violations**
- Action: accept result
- Continue to next phase

---

## System 5: Cross-Layer Validator

### Purpose

Validates decisions and patterns across the N0-N4 hierarchy to ensure consistency and quality.

### Location

src/systems/crossLayerValidator.ts

### Cross-Layer Consistency Checks

**Validation Flow**

1. **Local Validation**
   - Each layer's observer validates locally
   - N1Observer: Project-level validation
   - N3Observer: Domain-level validation
   - N4Observer: Sub-domain validation

2. **Cross-Layer Consistency**
   - Checks consistency across layers
   - Validates pattern-specific requirements
   - Ensures confidence alignment

3. **Escalation**
   - Critical violations escalate to higher layers
   - N1 → N4 → N3 → N0 escalation path
   - Automatic escalation for severe violations

### Pattern Consistency Rules

**N0 Patterns**
- Must have confidence ≥ 0.7
- Domain must be 'universal'
- Success rate must be ≥ 0.8
- Must have cross-project evidence

**N1 Patterns**
- Must specify project ID
- Confidence must be ≥ 0.5
- Should be project-specific

**N3 Patterns**
- Must specify domain
- Confidence must be ≥ 0.6
- Should be reusable across domain

**N4 Patterns**
- Must specify sub-domain
- Confidence must be ≥ 0.5
- Should be hyper-specialized

### Confidence Alignment

Expected minimum confidence by level:
- N0: 0.7
- N1: 0.5
- N2: 0.4
- N3: 0.6
- N4: 0.5

**Validation Check**

if (pattern.confidence < expectedConfidence) {
  violations.push({
    type: 'confidence_mismatch',
    description: 'Pattern confidence ' + pattern.confidence + ' below expected ' + expectedConfidence,
    severity: 'high'
  });
}

### Escalation Path

const escalationPath: HierarchyLevel[] = ['N1', 'N4', 'N3', 'N0'];

**Escalation Logic**

function escalateViolation(violation: Violation, currentLevel: HierarchyLevel) {
  const currentIndex = escalationPath.indexOf(currentLevel);

  if (currentIndex < escalationPath.length - 1) {
    const nextLevel = escalationPath[currentIndex + 1];
    return {
      action: 'escalate',
      targetLevel: nextLevel,
      reason: 'Violation severity requires escalation to ' + nextLevel
    };
  }

  return { action: 'abort', reason: 'No higher level to escalate to' };
}

---

## System 6: Agent Spawning Safety Guards

### Purpose

Ensures safe agent spawning with working memory isolation and capability routing protection.

### Task Type Detection

**Detection Logic**

function detectTaskType(prompt: string): 'implementation' | 'bugfix' | 'exploration' | 'simple' {
  const lowerPrompt = prompt.toLowerCase();

  // Implementation tasks
  if (lowerPrompt.includes('implement') || lowerPrompt.includes('create') ||
      lowerPrompt.includes('add') || lowerPrompt.includes('build')) {
    return 'implementation';
  }

  // Bug fix tasks
  if (lowerPrompt.includes('fix') || lowerPrompt.includes('bug') ||
      lowerPrompt.includes('error') || lowerPrompt.includes('broken')) {
    return 'bugfix';
  }

  // Exploration tasks
  if (lowerPrompt.includes('explore') || lowerPrompt.includes('find') ||
      lowerPrompt.includes('investigate') || lowerPrompt.includes('understand')) {
    return 'exploration';
  }

  // Simple tasks (default)
  return 'simple';
}

### Safe Agent Management

**Working Memory Subcontexts**
- Each agent gets isolated working memory
- Prevents agent interference
- Enables parallel execution

**Subagent Approach Generation**
- Follows safety guidelines
- Validates approaches before execution
- Monitors for violations

**Reflection Agent Monitoring**
- Monitors for violations and patterns
- Provides adversarial validation
- Triggers escalation when needed

### Safety Guards

**Pre-Spawn Checks**
1. Validate task type
2. Check system resources
3. Verify agent availability
4. Ensure working memory capacity

**During Execution**
1. Monitor agent behavior
2. Track resource usage
3. Enforce timeout limits
4. Detect infinite loops

**Post-Spawn Validation**
1. Validate agent output
2. Check for violations
3. Update pattern storage
4. Record metrics

---

## System 7: Component Onboarding Safety

### Purpose

8-phase onboarding system with automatic rollback on failure.

### Location

src/systems/componentOnboarding.ts

### Onboarding Phases with Safety

1. **Discovery** - Detect new component
   - Validates component type
   - Checks for duplicates

2. **Analysis** - Analyze structure
   - Validates dependencies
   - Checks for malicious patterns

3. **Pattern Extraction** - Extract patterns
   - Validates pattern quality
   - Checks for duplicates

4. **Validation** - Validate quality
   - Ensures compliance with standards
   - Identifies potential issues

5. **Integration** - Integrate with hierarchy
   - Validates integration points
   - Checks for conflicts

6. **Testing** - Test integration
   - Validates non-breaking changes
   - Checks for regressions

7. **Documentation** - Document component
   - Validates documentation completeness
   - Checks for accuracy

8. **Deployment** - Deploy to production
   - Validates deployment readiness
   - Performs final safety checks

### Rollback Mechanism

**Automatic Rollback**
- Triggered on critical failures
- Rolls back completed phases in reverse order
- Ensures system state consistency

**Rollback Implementation**

private async rollbackOnboarding(componentId: string): Promise<void> {
  const state = this.onboardingStates.get(componentId);

  // Roll back completed phases in reverse order
  for (let i = state.phasesCompleted.length - 1; i >= 0; i--) {
    const phase = state.phasesCompleted[i];
    console.log('   ↩️ Rolling back: ' + phase);
    // Actual rollback logic would go here
  }

  state.status = 'rolled_back';
  console.log('   ✓ Rollback complete');
}

---

## System 8: Trigger Detection Safety

### Purpose

Safety-aware trigger detection with kill switch and error handling.

### Location

src/integration/triggerDetection.ts

### Kill Switch Logic

**State Tracking**

interface TriggerState {
  consecutiveErrors: number;
  lastError?: Error;
  killed: boolean;
  killReason?: string;
  checkScheduled: boolean;
}

**Kill Switch Triggers**
- 5 consecutive errors
- Manual activation
- Circuit breaker triggered

**Kill Switch Behavior**

if (this.state.consecutiveErrors >= 5) {
  this.state.killed = true;
  this.state.killReason = 'Too many consecutive errors';
  console.error('🚨 Trigger detection killed: ' + this.state.killReason);

  if (this.config.autoRecovery) {
    setTimeout(() => this.restart(), this.config.recoveryTimeMs);
  }
}

### Error Handling

**Error Recording**
- Consecutive error count tracked
- Last error stored for analysis
- Error patterns detected

**Recovery**
- Automatic recovery (if configured)
- Manual restart (if not configured)
- State reset on recovery

---

## System 9: Violation Tracking

### Purpose

Comprehensive violation tracking with resolution workflow.

### Location

src/storage/projectEvolution.ts

### Violation Record Structure

interface ViolationRecord extends EntityId {
  type: 'violation';
  severity: 'error' | 'warning' | 'info';
  category: 'performance' | 'security' | 'architecture' | 'code-quality';
  message: string;
  hint?: string;
  status: 'open' | 'resolved' | 'ignored';
  resolvedAt?: number;
  resolutionNotes?: string;
  relatedComponent?: string;
  relatedLoop?: string;
}

### Violation Categories

**Performance**
- Speed issues
- Efficiency problems
- Resource usage

**Security**
- Authentication issues
- Authorization problems
- Data protection

**Architecture**
- Design pattern violations
- Structure inconsistencies
- Integration issues

**Code Quality**
- Style violations
- Best practice violations
- Maintainability issues

### Resolution Workflow

1. **Detection** - Violation detected
2. **Recording** - Violation stored in evolution tracking
3. **Analysis** - Violation analyzed for impact
4. **Resolution** - Violation resolved or ignored
5. **Verification** - Resolution verified
6. **Documentation** - Resolution documented

---

## System 10: Metrics and Monitoring

### Purpose

Comprehensive metrics collection for safety monitoring.

### Location

src/systems/metricsTracker.ts

### Safety Metrics

**Loop Metrics**
- Success rate
- Escalation rate
- Average duration
- Iteration counts

**Pattern Metrics**
- Average confidence
- Success rate
- Cross-project patterns

**Capability Metrics**
- Hit/miss rates
- Routing time
- Request count

**Feedback Metrics**
- Success/failure/escalation rates
- Feedback distribution

### Alerts and Thresholds

**Alert Configuration**
- Success rate below threshold
- Escalation rate too high
- Pattern count too low
- Average duration exceeds SLA

**Alert Actions**
- Log warnings
- Send notifications
- Trigger circuit breaker
- Initiate rollback

---

## Best Practices

### Safety Configuration

✅ DO: Use production mode in production
✅ DO: Configure appropriate thresholds for environment
✅ DO: Monitor safety metrics regularly
✅ DO: Test safety mechanisms in development

❌ DON'T: Disable safety features in production
❌ DON'T: Ignore safety warnings
❌ DON'T: Override kill switches without reason
❌ DON'T: Exceed resource limits

### Violation Handling

✅ DO: Address critical violations immediately
✅ DO: Document violation resolutions
✅ DO: Track violation patterns
✅ DO: Use escalation when needed

❌ DON'T: Ignore violations
❌ DON'T: Downplay severity
❌ DON'T: Skip resolution documentation
❌ DON'T: Repeatedly make same violations

### Recovery Procedures

✅ DO: Use automatic recovery when appropriate
✅ DO: Document manual recovery steps
✅ DO: Test recovery procedures
✅ DO: Monitor after recovery

❌ DON'T: Restart without addressing root cause
❌ DON'T: Skip rollback when needed
❌ DON'T: Forget to document recovery
❌ DON'T: Ignore repeated failures

---

## Summary

FORGE ENFORCER v2.0.0 safety systems provide comprehensive protection:

✅ **System Safety**: Pre-flight checks, circuit breakers, resource monitoring
✅ **Execution Safety**: Safe hook execution, timeout protection, retry logic
✅ **Validation Safety**: Adversarial validation, cross-layer checks, stuck loop detection
✅ **Agent Safety**: Safe spawning, working memory isolation, capability protection
✅ **Onboarding Safety**: 8-phase protocol with automatic rollback
✅ **Trigger Safety**: Kill switches, error handling, automatic recovery
✅ **Violation Tracking**: Comprehensive tracking with resolution workflow
✅ **Monitoring**: Safety metrics collection and alerting

**Environment-Aware**: Adapts safety rules based on execution context (development/production/testing)

**Multi-Layer Protection**: Safety at every layer from system to agent to validation

**Recovery-Oriented**: Multiple recovery mechanisms for different failure modes

**Result**: A robust, production-safe system that prevents failures while enabling fast iteration in development.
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
  console.log('📚 Creating Safety Systems Documentation...\n');

  const content = generateSafetySystemsDocumentation();
  const pageId = await findOrCreatePage('Safety & Violation Handling');
  const blockCount = await updatePage(pageId, content);

  console.log('✅ Created "Safety & Violation Handling" with ' + blockCount + ' blocks');
}

main().catch(console.error);
