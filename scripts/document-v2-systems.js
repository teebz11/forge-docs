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

function generateV2SystemsDocumentation() {
  return `
# v2.0.0 Advanced Systems

## Overview

FORGE ENFORCER v2.0.0 introduces four advanced systems that provide sophisticated functionality for methodology detection, cross-layer validation, component onboarding, and comprehensive metrics tracking.

These systems operate across all layers of the N0-N4 hierarchy, enabling intelligent decision-making, quality enforcement, and systematic monitoring.

---

## System 1: Methodology Detector

### Purpose

Automatically detects and applies software development methodologies (BMAD, TDD, BDD, etc.) to project execution based on project context and patterns.

### Location

src/systems/methodologyDetector.ts

### Supported Methodologies

**BMAD** (Benchmark-Driven Architecture Development)
- Focus: Architecture benchmarks and performance
- Requires: Tests, Specs, Documentation
- Iteration: Incremental

**TDD** (Test-Driven Development)
- Focus: Test-first development
- Requires: Tests mandatory
- Iteration: Iterative

**BDD** (Behavior-Driven Development)
- Focus: Behavior specifications
- Requires: Specs mandatory (.feature files)
- Iteration: Iterative

**Spec-Driven Development**
- Focus: Specification-first
- Requires: Specs mandatory
- Iteration: Big-bang

**Feature-Driven Development**
- Focus: Feature-centric development
- Requires: Documentation mandatory
- Iteration: Incremental

**Agile/Scrum**
- Focus: Iterative delivery
- Requires: Documentation, Review
- Iteration: Iterative

**Waterfall**
- Focus: Sequential phases
- Requires: All artifacts mandatory
- Iteration: Big-bang

### Detection Strategies

**1. Marker Detection**
Looks for specific file patterns:
- .feature files → BDD
- .spec. files → TDD
- 'architecture' files → BMAD
- ADR (Architecture Decision Records) → Spec-driven

**2. Testing Pattern Detection**
Analyzes dependencies for testing frameworks:
- jest, vitest, mocha → TDD likely
- cucumber, behave → BDD likely
- No test framework → Likely no methodology

**3. Documentation Pattern Detection**
Checks for project artifacts:
- sprint backlogs, user stories → Agile
- requirements documents → Waterfall
- README only → No formal methodology

### Methodology Configuration

interface MethodologyConfig {
  type: MethodologyType;
  requiresTests: boolean;
  requiresSpecs: boolean;
  requiresDocumentation: boolean;
  requiresReview: boolean;
  iterationApproach: 'incremental' | 'iterative' | 'big_bang';
  validationCriteria: string[];
}

### Key Functions

**detectMethodology(context: ProjectContext): MethodologyConfig**

Detects methodology from project context and returns configured methodology settings.

const methodology = detector.detectMethodology({
  hasTests: true,
  hasSpecs: false,
  hasDocs: true,
  files: ['app.test.ts', 'component.test.ts'],
  framework: 'react'
});
// Returns TDD configuration

**applyMethodology(context: LoopContext, methodology: MethodologyConfig): LoopContext**

Applies methodology constraints to loop execution (currently placeholder for future workflow injection).

**validateMethodology(result: LoopResult, methodology: MethodologyConfig)**

Validates results against methodology requirements and returns compliance status.

### Integration with Hierarchy

| Layer | Role |
|-------|------|
| **N0** | Global methodology standards |
| **N1** | Project-specific methodology enforcement |
| **N3** | Domain-specific methodology preferences |
| **N4** | Sub-domain methodology adaptations |

### Usage Example

const detector = getMethodologyDetector();

// Auto-detect from project
const methodology = detector.detectMethodology(projectContext);

// Apply to loop execution
const enhancedContext = detector.applyMethodology(loopContext, methodology);

// Validate results
const compliance = detector.validateMethodology(result, methodology);

if (!compliance.isCompliant) {
  console.log('Methodology violations:', compliance.violations);
}

---

## System 2: Cross-Layer Validator

### Purpose

Validates decisions and patterns across the N0-N4 hierarchy to ensure consistency, quality, and proper layer-specific requirements.

### Location

src/systems/crossLayerValidator.ts

### Validation Flow

**1. Local Validation**
Each layer's observer validates locally:
- N1Observer: Project-level validation
- N3Observer: Domain-level validation
- N4Observer: Sub-domain validation

**2. Cross-Layer Consistency**
Checks consistency across layers:
- Pattern consistency across hierarchy levels
- Confidence alignment per layer
- Requirement satisfaction at each level

**3. Escalation**
Critical violations escalate to higher layers:
- N1 → N4 → N3 → N0 escalation path
- Automatic escalation for severe violations
- Manual escalation for ambiguous cases

### Validation Request Structure

interface CrossLayerValidationRequest {
  level: HierarchyLevel; // 'N0' | 'N1' | 'N2' | 'N3' | 'N4'
  pattern?: Pattern;
  decision?: string;
  context: Record<string, unknown>;
}

### Validation Result Structure

interface CrossLayerValidationResult {
  isValid: boolean;
  violations: Violation[];
  crossLayerViolations: Violation[];
  action: 'accept' | 'retry' | 'escalate' | 'abort';
  confidence: number;
  timestamp: number;
}

### Key Functions

**validateAcrossLayers(request: CrossLayerValidationRequest): Promise<CrossLayerValidationResult>**

Performs complete cross-layer validation:
- Runs local validation at current level
- Checks cross-layer consistency
- Determines appropriate action

const result = await validator.validateAcrossLayers({
  level: 'N0',
  pattern: {
    id: 'pattern-1',
    level: 'N0',
    domain: 'universal',
    capability: 'auth',
    approach: 'JWT',
    successRate: 0.8,
    confidence: 0.8,
    timestamp: Date.now()
  },
  context: {}
});

if (result.action === 'accept') {
  // Pattern is valid
} else if (result.action === 'escalate') {
  // Escalate to higher layer
}

**checkPatternConsistency(pattern: Pattern, level: HierarchyLevel): Violation[]**

Validates pattern-specific requirements per hierarchy level:
- **N0**: Requires confidence ≥ 0.7, domain = 'universal'
- **N1**: Requires project specification
- **N3**: Requires domain specification
- **N4**: Requires sub-domain specification

**checkConfidenceAlignment(pattern: Pattern, level: HierarchyLevel): Violation[]**

Ensures confidence thresholds per hierarchy level:
- N0: 0.7 minimum
- N1: 0.5 minimum
- N2: 0.4 minimum
- N3: 0.6 minimum
- N4: 0.5 minimum

**escalateViolation(violation: Violation, currentLevel: HierarchyLevel)**

Escalates critical violations to higher layers following N1 → N4 → N3 → N0 path.

### Validation Rules by Layer

**N0 (Global)**
- Patterns must be universal (domain = 'universal')
- Confidence must be ≥ 0.7
- Success rate must be ≥ 0.8
- Must have cross-project evidence

**N1 (Project)**
- Must specify project ID
- Confidence must be ≥ 0.5
- Must be project-specific

**N3 (Domain)**
- Must specify domain
- Confidence must be ≥ 0.6
- Patterns should be reusable across domain

**N4 (Sub-domain)**
- Must specify sub-domain
- Confidence must be ≥ 0.5
- Patterns should be hyper-specialized

### Integration Points

- **Observer Pattern**: Each hierarchy level has an observer
- **Pattern Storage**: Validates patterns before storage
- **Decision Making**: Influences accept/reject/escalate decisions
- **Evolution Tracking**: Records validation outcomes

---

## System 3: Component Onboarding Protocol

### Purpose

8-phase onboarding system for new components, ensuring quality integration with the FORGE hierarchy and proper pattern extraction.

### Location

src/systems/componentOnboarding.ts

### Onboarding Phases

**Phase 1: Discovery**
- Detect new component in project
- Identify component type and scope
- Initialize onboarding state

**Phase 2: Analysis**
- Analyze component structure
- Identify dependencies
- Determine integration points

**Phase 3: Pattern Extraction**
- Extract reusable patterns
- Identify best practices
- Create pattern metadata

**Phase 4: Validation**
- Validate component quality
- Check compliance with standards
- Identify potential issues

**Phase 5: Integration**
- Integrate with N0-N4 hierarchy
- Register patterns at appropriate level
- Establish communication paths

**Phase 6: Testing**
- Test component integration
- Validate pattern effectiveness
- Verify non-breaking changes

**Phase 7: Documentation**
- Document component usage
- Create pattern documentation
- Update CLAUDE.md

**Phase 8: Deployment**
- Deploy to production
- Update registries
- Notify observers

### Onboarding State Structure

interface ComponentOnboardingState {
  componentId: string;
  componentName: string;
  currentPhase: OnboardingPhase;
  status: OnboardingStatus; // 'pending' | 'in_progress' | 'completed' | 'failed' | 'rolled_back'
  phasesCompleted: OnboardingPhase[];
  patternsExtracted: Pattern[];
  validationResults: Record<OnboardingPhase, any>;
  startTime: number;
  endTime?: number;
  error?: string;
}

### Onboarding Result Structure

interface OnboardingResult {
  success: boolean;
  componentId: string;
  phasesCompleted: OnboardingPhase[];
  patternsExtracted: number;
  duration: number;
  error?: string;
}

### Key Functions

**startOnboarding(componentId: string, componentName: string): Promise<void>**

Initiates 8-phase onboarding process:
- Runs phases sequentially
- Handles success/failure states
- Automatically rolls back on critical failures

const protocol = getComponentOnboardingProtocol();
await protocol.startOnboarding('comp-1', 'MyComponent');

**getOnboardingResult(componentId: string): OnboardingResult | undefined**

Returns the onboarding result for a component.

const result = protocol.getOnboardingResult('comp-1');
console.log('Phases completed:', result.phasesCompleted);
console.log('Patterns extracted:', result.patternsExtracted);

**rollbackOnboarding(componentId: string): Promise<void>**

Rolls back completed phases in reverse order:
- Ensures system state consistency
- Sets status to 'rolled_back'
- Cleans up partial state

### Phase Implementation

Each phase is implemented as a private method:

- runPhaseDiscovery(): Component detection
- runPhaseAnalysis(): Structure analysis
- runPhasePatternExtraction(): Pattern extraction
- runPhaseValidation(): Quality validation
- runPhaseIntegration(): Hierarchy integration
- runPhaseTesting(): Integration testing
- runPhaseDocumentation(): Documentation creation
- runPhaseDeployment(): Production deployment

### Integration with Hierarchy

**Pattern Storage by Level**:

| Phase | N0 | N1 | N3 | N4 |
|-------|----|----|----|-----|
| Pattern Extraction | Universal patterns | Project patterns | Domain patterns | Sub-domain patterns |
| Integration | Global registry | Project registry | Domain registry | Sub-domain registry |
| Validation | Global standards | Project standards | Domain standards | Sub-domain standards |

### Usage Example

const protocol = getComponentOnboardingProtocol();

// Start onboarding
await protocol.startOnboarding('comp-1', 'AuthenticationComponent');

// Check status during onboarding
const state = protocol.getOnboardingState('comp-1');
console.log('Current phase:', state.currentPhase);
console.log('Status:', state.status);

// Get final result
const result = protocol.getOnboardingResult('comp-1');
if (result.success) {
  console.log('Onboarding completed successfully');
  console.log('Patterns extracted:', result.patternsExtracted);
} else {
  console.error('Onboarding failed:', result.error);
}

---

## System 4: Metrics Tracker

### Purpose

Comprehensive metrics and monitoring system across all hierarchy levels (N0-N4), providing real-time insights into loop execution, pattern performance, capability routing, and feedback quality.

### Location

src/systems/metricsTracker.ts

### Metrics Categories

**1. Loop Metrics**
- executionCount: Number of loop executions
- totalDuration: Total time spent in loops
- averageDuration: Average loop duration
- totalIterations: Total iterations across loops
- averageIterations: Average iterations per loop
- successRate: Ratio of successful loops
- escalationRate: Frequency of escalations to macro loop

**2. Pattern Metrics**
- patternCount: Total patterns stored
- averageConfidence: Average pattern confidence score
- averageSuccessRate: Average pattern success rate
- crossProjectPatterns: Count of patterns used across projects

**3. Capability Metrics**
- requestCount: Total capability requests
- hitRate: Requests that found patterns locally
- missRate: Requests that escalated to higher layers
- averageRoutingTime: Average time for capability routing

**4. Feedback Metrics**
- feedbackCount: Total feedback received
- successRate: Successful execution feedback
- failureRate: Failed execution feedback
- escalationRate: Escalated to higher layer feedback

### Metrics Structure by Level

interface AggregatedMetrics {
  loops: {
    N0: LoopMetrics;
    N1: LoopMetrics;
    N2: LoopMetrics;
    N3: LoopMetrics;
    N4: LoopMetrics;
  };
  patterns: {
    N0: PatternMetrics;
    N1: PatternMetrics;
    N3: PatternMetrics;
    N4: PatternMetrics;
  };
  capabilities: {
    N1: CapabilityMetrics;
    N3: CapabilityMetrics;
    N4: CapabilityMetrics;
  };
  feedback: {
    N1: FeedbackMetrics;
    N3: FeedbackMetrics;
    N4: FeedbackMetrics;
  };
}

### Key Functions

**trackLoopExecution(level: HierarchyLevel, duration: number, iterations: number, success: boolean, escalated: boolean): void**

Records loop execution metrics and updates averages.

const tracker = getMetricsTracker();

tracker.trackLoopExecution('N1', 1500, 3, true, false);
// Tracks 1.5s execution, 3 iterations, successful, no escalation

**trackPatternCreation(level: HierarchyLevel, confidence: number): void**

Records pattern creation events and updates average confidence.

tracker.trackPatternCreation('N4', 0.85);
// Tracks pattern creation with 85% confidence at N4

**trackCapabilityRequest(level: HierarchyLevel, hit: boolean, routingTime: number): void**

Records capability routing requests and calculates hit/miss rates.

tracker.trackCapabilityRequest('N1', true, 75);
// Tracks capability request that hit local patterns in 75ms

**trackFeedback(level: HierarchyLevel, type: 'SUCCESS' | 'FAILURE' | 'ESCALATION'): void**

Records feedback events and updates success/failure/escalation rates.

tracker.trackFeedback('N1', 'SUCCESS');
// Tracks successful execution feedback

**getAllMetrics(): AggregatedMetrics**

Returns complete metrics snapshot aggregated across all hierarchy levels.

const metrics = tracker.getAllMetrics();
console.log('N1 loop success rate:', metrics.loops.N1.successRate);
console.log('N4 pattern count:', metrics.patterns.N4.patternCount);

**getMetricsSummary(): string**

Returns human-readable summary of all metrics.

console.log(tracker.getMetricsSummary());
// Prints formatted metrics summary

**snapshotMetrics(): void**

Stores current metrics in history for trend analysis:
- Maintains rolling window (max 100 entries)
- Enables time-series analysis
- Tracks metrics evolution over time

**getMetricsHistory(): MetricsSnapshot[]**

Returns historical metrics snapshots for trend analysis.

const history = tracker.getMetricsHistory();
// Analyze metrics trends over time

### Integration with Hierarchy

| Metric Category | N0 (Global) | N1 (Project) | N3 (Domain) | N4 (Sub-domain) |
|-----------------|-------------|--------------|-------------|-----------------|
| **Loops** | Global loop stats | Project loops | Domain loops | Sub-domain loops |
| **Patterns** | Universal patterns | Project patterns | Domain patterns | Sub-domain patterns |
| **Capabilities** | N/A | Project requests | Domain requests | Sub-domain requests |
| **Feedback** | N/A | Project feedback | Domain feedback | Sub-domain feedback |

### Observability

The metrics tracker integrates with the ObservabilityAgent to provide real-time monitoring:

**Real-Time Metrics Display**

const tracker = getMetricsTracker();

// Get current metrics
const metrics = tracker.getAllMetrics();

// Display in observability dashboard
observabilityAgent.displayMetrics(metrics);

**Alerts and Thresholds**

Configure alerts for specific metrics:
- Success rate below threshold
- Escalation rate too high
- Pattern count too low
- Average duration exceeds SLA

**Trend Analysis**

Use metrics history to identify trends:
- Improving success rates
- Increasing pattern reuse
- Better routing efficiency
- Reduced escalation rates

### Usage Example

const tracker = getMetricsTracker();

// Track various events
tracker.trackLoopExecution('N1', 1500, 3, true, false);
tracker.trackLoopExecution('N1', 2000, 5, true, true);  // Escalated
tracker.trackPatternCreation('N4', 0.85);
tracker.trackPatternCreation('N4', 0.90);
tracker.trackCapabilityRequest('N1', true, 75);
tracker.trackCapabilityRequest('N1', false, 150);  // Miss
tracker.trackFeedback('N1', 'SUCCESS');
tracker.trackFeedback('N1', 'FAILURE');

// Get complete metrics
const metrics = tracker.getAllMetrics();
console.log('N1 Loop Success Rate:', metrics.loops.N1.successRate);
console.log('N4 Pattern Count:', metrics.patterns.N4.patternCount);
console.log('N1 Capability Hit Rate:', metrics.capabilities.N1.hitRate);

// Get human-readable summary
console.log(tracker.getMetricsSummary());

// Snapshot for trend analysis
tracker.snapshotMetrics();
const history = tracker.getMetricsHistory();
console.log('History entries:', history.length);

---

## System Integration

### Combined Workflow Example

// 1. Detect methodology for project
const methodologyDetector = getMethodologyDetector();
const methodology = methodologyDetector.detectMethodology(projectContext);

// 2. Onboard new component
const onboarding = getComponentOnboardingProtocol();
await onboarding.startOnboarding('comp-1', 'MyComponent');

// 3. Validate pattern across layers
const validator = getCrossLayerValidator();
const validationResult = await validator.validateAcrossLayers({
  level: 'N4',
  pattern: extractedPattern,
  context: { methodology }
});

// 4. Track metrics
const tracker = getMetricsTracker();
tracker.trackLoopExecution('N1', duration, iterations, success, escalated);
tracker.trackPatternCreation('N4', pattern.confidence);
tracker.trackCapabilityRequest('N1', hit, routingTime);

// 5. Get observability
const metrics = tracker.getAllMetrics();
const summary = tracker.getMetricsSummary();
console.log(summary);

### Cross-System Benefits

**Quality Enforcement**
- Methodology detector ensures proper development practices
- Cross-layer validator maintains consistency across hierarchy
- Component onboarding enforces quality standards
- Metrics tracker monitors quality metrics

**Intelligence**
- Methodology detection adapts to project context
- Cross-layer validation prevents inconsistent decisions
- Component onboarding extracts reusable patterns
- Metrics tracker identifies improvement areas

**Observability**
- Metrics tracker provides comprehensive monitoring
- All systems contribute to metrics
- Historical analysis enables trend detection
- Real-time alerts for critical issues

**Automation**
- Methodology automatically detected and applied
- Validation automatically enforced across layers
- Onboarding automatically extracts and stores patterns
- Metrics automatically collected and aggregated

---

## Best Practices

### Methodology Detection

✅ DO: Let methodology detector auto-detect from project context
✅ DO: Override with explicit methodology if needed
✅ DO: Validate methodology compliance after execution

❌ DON'T: Ignore methodology violations
❌ DON'T: Switch methodologies mid-project without validation

### Cross-Layer Validation

✅ DO: Always validate patterns before storage
✅ DO: Escalate critical violations to higher layers
✅ DO: Use validation results to guide decisions

❌ DON'T: Skip validation for speed
❌ DON'T: Ignore cross-layer inconsistencies
❌ DON'T: Store patterns that fail validation

### Component Onboarding

✅ DO: Always onboard new components through the protocol
✅ DO: Let onboarding extract patterns automatically
✅ DO: Roll back failed onboarding attempts

❌ DON'T: Manually register components without onboarding
❌ DON'T: Skip onboarding phases
❌ DON'T: Ignore onboarding validation results

### Metrics Tracking

✅ DO: Track all relevant events (loops, patterns, capabilities, feedback)
✅ DO: Snapshot metrics periodically for trend analysis
✅ DO: Use metrics to identify improvement areas

❌ DON'T: Track only successful events (track failures too)
❌ DON'T: Ignore metrics trends
❌ DON'T: Forget to track feedback

---

## Summary

FORGE ENFORCER v2.0.0 advanced systems provide:

✅ **Methodology Detector**: Auto-detects and applies software development methodologies
✅ **Cross-Layer Validator**: Ensures consistency across N0-N4 hierarchy
✅ **Component Onboarding**: 8-phase protocol for quality component integration
✅ **Metrics Tracker**: Comprehensive monitoring across all hierarchy levels

**Integration**: All systems work together across the N0-N4 hierarchy to provide intelligent, validated, monitored, and automated project execution.

**Benefits**:
- Quality enforcement through methodology and validation
- Consistency through cross-layer checks
- Intelligence through pattern extraction and metrics
- Automation through protocol-driven workflows

**Result**: A sophisticated, self-improving system that learns from every project execution while maintaining quality and consistency across the entire hierarchy.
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
  console.log('📚 Creating v2.0.0 Advanced Systems Documentation...\n');

  const content = generateV2SystemsDocumentation();
  const pageId = await findOrCreatePage('v2.0.0 Advanced Systems');
  const blockCount = await updatePage(pageId, content);

  console.log('✅ Created "v2.0.0 Advanced Systems" with ' + blockCount + ' blocks');
}

main().catch(console.error);
