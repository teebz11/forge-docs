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

function generatePRDAndDevStyles() {
  return `
# Product Requirements Document (PRD)

## Version & Status

**Version**: 2.0.0
**Last Updated**: 2025-01-14
**Status**: Active Development
**Next Review**: 2025-02-01

---

## Executive Summary

FORGE ENFORCER is a sophisticated AI-powered project orchestration system that implements autonomous loop execution, hierarchical pattern learning, and cross-project knowledge sharing. It serves as the **Project Orchestrator component of Layer 0 (N0)** in the FORGE v2 5-layer system.

### Problem Statement

Current AI-assisted development tools lack:
1. **Context awareness** across multiple projects and domains
2. **Learning from past decisions** and patterns
3. **Quality enforcement** through adversarial validation
4. **Systematic approach** to software development methodologies

### Solution

FORGE ENFORCER provides:
1. **Three-layer loop system** (micro, macro, meta) for autonomous execution
2. **N0-N4 hierarchical architecture** for pattern organization
3. **Adversarial observer pattern** for quality validation
4. **Methodology detection and enforcement** (TDD, BDD, BMAD, etc.)
5. **Cross-project learning** through pattern promotion

---

## Product Vision

### Aspirational State (v3.0.0+)

FORGE ENFORCER aims to be a **fully autonomous project orchestrator** that:

1. **Understands project context** automatically
2. **Applies appropriate methodologies** based on project needs
3. **Learns from every decision** across all projects
4. **Collaborates with GENESIS** to generate complete project ecosystems
5. **Ensures quality** through adversarial validation
6. **Scales to any domain** through hierarchical pattern storage

### Target Users

- **Solo developers**: Need AI assistance that learns from their work
- **Small teams**: Require consistent quality and methodology
- **Agencies**: Need cross-project pattern sharing
- **Enterprise**: Require audit trails and decision tracking

---

## Core Requirements

### Functional Requirements

#### FR1: Loop Execution System [MUST HAVE]
- **FR1.1**: Implement micro-loop (Ralph-style iterative refinement)
- **FR1.2**: Implement macro-loop (multi-agent collaboration)
- **FR1.3**: Implement meta-loop (pattern extraction after 10+ similar tasks)
- **FR1.4**: Automatic escalation from micro to macro at max iterations
- **FR1.5**: Exit codes: 0 (success), 1 (failure), 2 (continue)

#### FR2: N0-N4 Hierarchical Architecture [MUST HAVE]
- **FR2.1**: N0 (Global) - Cross-project pattern storage
- **FR2.2**: N1 (Project) - Per-project execution and memory
- **FR2.3**: N2 (Universal) - Manager and single point of contact with user
- **FR2.4**: N3 (Domain) - Reusable domain expertise
- **FR2.5**: N4 (Sub-domain) - Hyper-specialized patterns

#### FR3: Methodology Detection & Enforcement [MUST HAVE]
- **FR3.1**: Auto-detect methodology from project context (TDD, BDD, BMAD, etc.)
- **FR3.2**: Apply methodology-specific validation criteria
- **FR3.3**: Enforce methodology compliance through observers
- **FR3.4**: Support 8 methodologies: BMAD, TDD, BDD, Spec-Driven, Feature-Driven, Agile, Waterfall, None

#### FR4: Adversarial Observer Pattern [MUST HAVE]
- **FR4.1**: N1 Observer for project-level validation
- **FR4.2**: N3 Observer for domain-level validation
- **FR4.3**: N4 Observer for sub-domain validation
- **FR4.4**: Stuck pattern detection (5+ failures in 10 attempts)
- **FR4.5**: Severity-based response (accept, retry, escalate, abort)

#### FR5: CLAUDE.md Memory System [MUST HAVE]
- **FR5.1**: Static parts (permanent: rules, methodology, architecture)
- **FR5.2**: Dynamic parts (per session: current task, active loops, session context)
- **FR5.3**: Automatic updates from hooks
- **FR5.4**: Real-time session state tracking

#### FR6: Safety Systems [MUST HAVE]
- **FR6.1**: Pre-flight checks before every operation
- **FR6.2**: Circuit breaker pattern (5 errors in production, 100 in dev)
- **FR6.3**: Environment-based safety (dev/production/testing modes)
- **FR6.4**: Emergency shutdown and recovery
- **FR6.5**: Agent spawning safety guards

#### FR7: Pattern Storage & Promotion [SHOULD HAVE]
- **FR7.1**: N4 patterns with provenance tracking
- **FR7.2**: N3 patterns aggregated from N4
- **FR7.3**: N0 universal patterns (3+ projects, >80% success rate)
- **FR7.4**: Automatic promotion based on criteria
- **FR7.5**: Cross-project pattern detection

#### FR8: Decision Tracking [SHOULD HAVE]
- **FR8.1**: 5 aspect types (Strategic, Aesthetic, Technical, Organizational, Business)
- **FR8.2**: 4 automation levels (Fully Autonomous, Semi-Autonomous, Interactive, Manual)
- **FR8.3**: PIVOT decision tracking (always notify user)
- **FR8.4**: UUID-based tracking with timestamps
- **FR8.5**: Outcome tracking (SUCCESS, FAILURE, PARTIAL)

#### FR9: Metrics & Monitoring [NICE TO HAVE]
- **FR9.1**: Loop metrics (execution count, success rate, escalation rate)
- **FR9.2**: Pattern metrics (count, confidence, success rate)
- **FR9.3**: Capability metrics (hit/miss rate, routing time)
- **FR9.4**: Historical metrics with trend analysis
- **FR9.5**: Real-time observability dashboard

#### FR10: Component Onboarding [NICE TO HAVE]
- **FR10.1**: 8-phase onboarding protocol
- **FR10.2**: Automatic rollback on failure
- **FR10.3**: Pattern extraction from components
- **FR10.4**: Quality validation at each phase

### Non-Functional Requirements

#### NFR1: Performance
- Micro-loop execution: < 30 seconds (average)
- Pattern retrieval: < 100ms
- Observer validation: < 500ms
- Memory footprint: < 500MB (production)

#### NFR2: Reliability
- 99.9% uptime for critical operations
- Automatic recovery from failures
- Graceful degradation on errors
- No data loss (persistent storage)

#### NFR3: Scalability
- Support 100+ concurrent projects
- 10,000+ patterns per domain
- Cross-project pattern search < 1 second

#### NFR4: Security
- No unauthorized code execution
- Sandboxed agent spawning
- Input sanitization in production
- Audit trail for all decisions

#### NFR5: Maintainability
- Modular architecture
- Comprehensive test coverage
- Clear separation of concerns
- Well-documented codebase

---

## Implementation Status

### Completed ✅

- [x] Micro-loop engine (Ralph-style iterative refinement)
- [x] Macro-loop engine (multi-agent collaboration)
- [x] Meta-loop engine (pattern extraction)
- [x] N0, N1, N3, N4 registries and managers
- [x] Methodology detector (8 methodologies)
- [x] N1 Observer (adversarial validation)
- [x] Safety Rails (pre-flight checks, circuit breakers)
- [x] Mode-Aware Safety (dev/production/testing)
- [x] Safe Hook Wrapper (timeout, retry)
- [x] Trigger Detection (hash-based change detection)
- [x] CLAUDE.md Manager (static + dynamic parts)
- [x] Project Evolution Tracking (UUID-based entities)
- [x] XML Storage for large datasets
- [x] Metrics Tracker (comprehensive monitoring)
- [x] Cross-Layer Validator (consistency checks)
- [x] Component Onboarding Protocol (8-phase)

### In Progress 🚧

- [ ] N3 Observer implementation (domain-level validation)
- [ ] N4 Observer implementation (sub-domain validation)
- [ ] Decision enforcement system (N2 manager role)
- [ ] Pattern promotion automation (N4 → N3 → N0)
- [ ] Cross-project pattern learning

### Planned 📋

- [ ] N2 Manager/Coordinator implementation (v3.0.0)
- [ ] GENESIS integration (autonomous project generation)
- [ ] Advanced pattern matching (semantic similarity)
- [ ] Predictive pattern suggestion
- [ ] Multi-project orchestration
- [ ] Real-time collaboration between projects

### Future 🔮

- [ ] Natural language interface for pattern queries
- [ ] Visual pattern explorer
- [ ] Automated refactoring suggestions
- [ ] Cross-project dependency management
- [ ] Self-optimizing system

---

## Success Metrics

### Technical Metrics

- **Loop Success Rate**: > 85% (micro-loop), > 95% (macro-loop)
- **Pattern Reuse**: > 30% of patterns used across multiple projects
- **Observer Accuracy**: > 90% violation detection rate
- **Escalation Rate**: < 15% (micro to macro)
- **System Uptime**: > 99.9%

### User Metrics

- **Time to First Success**: < 5 minutes for new users
- **Methodology Compliance**: > 80% automatic detection accuracy
- **Decision Transparency**: 100% of PIVOT decisions notified
- **User Satisfaction**: > 4.5/5.0 average rating

---

# Development Styles & Methodologies

## Overview

FORGE ENFORCER supports 8 software development methodologies, each with specific validation criteria, iteration approaches, and enforcement mechanisms. The system automatically detects the methodology from project context and enforces compliance through adversarial observers.

---

## Supported Methodologies

### 1. BMAD (Build-Measure-Analyze-Design)

**Also Known As**: Benchmark-Driven Architecture Development

**Philosophy**: Iterative cycles of building, measuring performance against benchmarks, analyzing results, and designing improvements.

**When to Use**:
- Performance-critical applications
- Data-driven optimization needed
- Architectural decisions require validation
- Benchmarking is essential

**Requirements**:
- Tests: ✅ Required
- Specs: ✅ Required
- Documentation: ✅ Required
- Review: ✅ Required
- Iteration: Iterative

**Validation Criteria**:
1. Architecture validated against benchmarks
2. Benchmarks defined and measurable
3. Performance measured and recorded
4. Analysis completed before next iteration

**Example Flow**:

// Phase 1: Build
architecture = define_initial_architecture();
implement_basics(architecture);

// Phase 2: Measure
benchmarks = establish_benchmarks();
metrics = run_performance_tests(benchmarks);
results = measure_performance(metrics);

// Phase 3: Analyze
analysis = analyze_results(results);
gaps = identify_gaps(analysis, benchmarks);
bottlenecks = find_bottlenecks(results);

// Phase 4: Design
refined_architecture = redesign_architecture(analysis, gaps, bottlenecks);
optimizations = propose_optimizations(bottlenecks);

// Repeat cycle with refined architecture
implement_optimizations(optimizations);

**Detection Markers**:
- Files: 'architecture', 'benchmark', 'perf'
- Test frameworks: Performance testing tools
- Documentation: ADR (Architecture Decision Records)

---

### 2. TDD (Test-Driven Development)

**Philosophy**: Write tests before code, ensuring all tests pass, and maintain adequate coverage.

**When to Use**:
- Critical business logic
- Requires high reliability
- Complex algorithms
- Refactoring projects

**Requirements**:
- Tests: ✅ Required (mandatory)
- Specs: ❌ Not required
- Documentation: ❌ Not required
- Review: ❌ Not required
- Iteration: Incremental

**Validation Criteria**:
1. Test written FIRST (before implementation)
2. All tests pass
3. Code coverage adequate (> 80%)
4. No production code without tests

**Example Flow**:

// Step 1: Write failing test
describe('User authentication', () => {
  it('should authenticate user with valid credentials', () => {
    const result = authenticate('user@example.com', 'password');
    expect(result.success).toBe(true);
    expect(result.token).toBeDefined();
  });
});

// Step 2: Run test (FAILS - expected)
// Test fails because authenticate() doesn't exist yet

// Step 3: Write minimal implementation
function authenticate(email, password) {
  if (email && password) {
    return { success: true, token: generateToken() };
  }
  return { success: false };
}

// Step 4: Run test (PASSES)
// Test passes with minimal implementation

// Step 5: Refactor
// Improve code quality while keeping tests green

// Repeat for next feature
describe('User authentication', () => {
  it('should reject invalid credentials', () => {
    // Write next test
  });
});

**Detection Markers**:
- Files: .test.ts, .test.js, .spec.ts, .spec.js
- Test frameworks: jest, vitest, mocha, jasmine
- Pattern: Test files present, implementation follows

---

### 3. BDD (Behavior-Driven Development)

**Philosophy**: Define behavior through scenarios in Gherkin syntax, ensuring all scenarios are covered and features are complete.

**When to Use**:
- User-facing features
- Complex business rules
- Requirements need clarification
- Stakeholder collaboration needed

**Requirements**:
- Tests: ✅ Required
- Specs: ✅ Required (Gherkin scenarios)
- Documentation: ❌ Not required
- Review: ❌ Not required
- Iteration: Incremental

**Validation Criteria**:
1. Gherkin syntax correct (Given-When-Then)
2. Scenarios cover all requirements
3. Feature complete (all scenarios pass)
4. Behavior clearly defined

**Example Flow**:

// Step 1: Define feature file (Gherkin)
Feature: User authentication

  Scenario: Successful login
    Given a registered user with email "user@example.com"
    And the user has password "password123"
    When the user submits login credentials
    Then the user should be authenticated
    And the user should receive an authentication token

  Scenario: Failed login with invalid password
    Given a registered user with email "user@example.com"
    And the user has password "password123"
    When the user submits wrong password "wrongpass"
    Then the user should not be authenticated
    And the user should receive an error message

// Step 2: Implement step definitions
const { Given, When, Then } = require('@cucumber/cucumber');

Given('a registered user with email {string}', (email) => {
  this.user = createTestUser({ email });
});

Given('the user has password {string}', (password) => {
  this.user.password = password;
});

When('the user submits login credentials', () => {
  this.result = authenticate(this.user.email, this.user.password);
});

Then('the user should be authenticated', () => {
  assert(this.result.success === true);
});

Then('the user should receive an authentication token', () => {
  assert(this.result.token !== undefined);
});

// Step 3: Run scenarios (FAIL - expected)
// Scenarios fail because implementation doesn't exist

// Step 4: Implement feature
// Write code to make scenarios pass

// Step 5: Run scenarios (PASS)
// All scenarios pass

**Detection Markers**:
- Files: .feature, *.feature
- Test frameworks: cucumber, behave, rspec
- Pattern: Gherkin syntax present

---

### 4. Spec-Driven Development

**Philosophy**: Write detailed specifications first, then implement to match the spec exactly.

**When to Use**:
- Complex systems requiring precision
- Contract-first development
- API design
- Integrations between teams

**Requirements**:
- Tests: ✅ Required
- Specs: ✅ Required (detailed specs)
- Documentation: ❌ Not required
- Review: ❌ Not required
- Iteration: Big-bang

**Validation Criteria**:
1. Specification written first
2. Implementation matches spec
3. All spec requirements met
4. No deviation from spec

**Example Flow**:

// Step 1: Write detailed specification
specification: {
  name: 'User Authentication API',
  version: '1.0.0',

  endpoints: [
    {
      path: '/api/auth/login',
      method: 'POST',
      request: {
        body: {
          email: { type: 'string', format: 'email', required: true },
          password: { type: 'string', minLength: 8, required: true }
        }
      },
      response: {
        200: {
          token: { type: 'string', description: 'JWT token' },
          user: { type: 'object', properties: ['id', 'email', 'name'] }
        },
        401: {
          error: { type: 'string', description: 'Authentication failed' }
        }
      }
    }
  ],

  security: {
    authentication: 'JWT',
    rateLimiting: '10 requests per minute'
  }
}

// Step 2: Implement to match spec
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  // Validate request matches spec
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  // Authenticate
  const user = await authenticateUser(email, password);
  if (!user) {
    return res.status(401).json({ error: 'Authentication failed' });
  }

  // Return response matching spec
  const token = generateJWT(user);
  res.status(200).json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

// Step 3: Validate against spec
// Run tests to ensure implementation matches spec

**Detection Markers**:
- Files: 'spec', 'specification', 'api-spec', OpenAPI/Swagger
- Pattern: Formal specification documents

---

### 5. Feature-Driven Development (FDD)

**Philosophy**: Feature-centric development with iterative delivery and documentation.

**When to Use**:
- Large projects with clear features
- Incremental delivery needed
- Stakeholders need visibility
- Documentation is critical

**Requirements**:
- Tests: ✅ Required
- Specs: ❌ Not required
- Documentation: ✅ Required
- Review: ❌ Not required
- Iteration: Incremental

**Validation Criteria**:
1. Feature defined and documented
2. Feature implemented end-to-end
3. Feature tested and working
4. Documentation updated

**Example Flow**:

// Phase 1: Define feature
feature: {
  name: 'User Password Reset',
  description: 'Allow users to reset their password via email',
  priority: 'high',
  estimated: '3 days',

  userStories: [
    'As a user, I want to reset my password via email',
    'As a user, I want to set a new password using a reset token',
    'As a system, I want expired tokens to be rejected'
  ],

  acceptanceCriteria: [
    'User receives reset email within 1 minute',
    'Reset token expires after 1 hour',
    'New password must be different from old password',
    'User is notified of successful password reset'
  ]
}

// Phase 2: Implement feature
// Build all components for password reset

// Phase 3: Test feature
// Test all acceptance criteria

// Phase 4: Document feature
// Update API docs, user guides, runbooks

// Phase 5: Deliver feature
// Release feature to production

// Repeat for next feature

**Detection Markers**:
- Files: User stories, feature documents, sprint backlogs
- Pattern: Feature-centric organization

---

### 6. Agile / Scrum

**Philosophy**: Iterative delivery in sprints with regular reviews and retrospectives.

**When to Use**:
- Teams using Scrum framework
- Regular stakeholder feedback needed
- Adaptive planning required
- Team collaboration essential

**Requirements**:
- Tests: ✅ Required
- Specs: ❌ Not required
- Documentation: ✅ Required (sprint artifacts)
- Review: ✅ Required (sprint review)
- Iteration: Iterative

**Validation Criteria**:
1. Sprint backlog defined
2. Sprint goal achieved
3. Working software delivered
4. Sprint review completed
5. Retrospective action items identified

**Example Flow**:

// Sprint Planning (Day 1)
sprint: {
  number: 12,
  duration: '2 weeks',
  goal: 'Complete user authentication and authorization',

  backlog: [
    { story: 'Login page', estimate: 3, status: 'todo' },
    { story: 'Password reset', estimate: 5, status: 'todo' },
    { story: 'Role-based access', estimate: 8, status: 'todo' }
  ]
}

// Sprint Execution (Days 2-9)
// Work through backlog items
// Daily standups
// Update task board

// Sprint Review (Day 10)
review: {
  completed: ['Login page', 'Password reset'],
  notCompleted: ['Role-based access'],
  demo: 'Show login and password reset to stakeholders'
}

// Sprint Retrospective (Day 10)
retrospective: {
  wentWell: ['Team collaboration improved', 'Code quality high'],
  improvements: ['Better time estimates needed', 'More testing required'],
  actionItems: ['Implement time tracking', 'Add QA to sprint']
}

// Next Sprint Planning
// Plan Sprint 13 based on retrospective

**Detection Markers**:
- Files: sprint backlog, user stories, retrospective notes
- Pattern: Agile artifacts, sprint planning documents

---

### 7. Waterfall

**Philosophy**: Sequential phases with comprehensive documentation and gate reviews.

**When to Use**:
- Regulatory compliance required
- Fixed scope and timeline
- Stakeholders require predictability
- High cost of changes

**Requirements**:
- Tests: ✅ Required
- Specs: ✅ Required
- Documentation: ✅ Required (all phases)
- Review: ✅ Required (gate reviews)
- Iteration: Big-bang

**Validation Criteria**:
1. Requirements complete and approved
2. Design complete and approved
3. Implementation complete and tested
4. Testing complete with sign-off
5. Deployment complete with documentation

**Example Flow**:

// Phase 1: Requirements
requirements: {
  functional: ['User login', 'Password reset', 'Profile management'],
  nonFunctional: ['Response time < 200ms', '99.9% uptime'],
  constraints: ['Budget $100k', 'Timeline 6 months']
}

// Gate Review 1: Requirements Approval ✅

// Phase 2: Design
design: {
  architecture: 'Microservices',
  database: 'PostgreSQL',
  frontend: 'React',
  api: 'REST'
}

// Gate Review 2: Design Approval ✅

// Phase 3: Implementation
// Implement all features according to design

// Gate Review 3: Implementation Complete ✅

// Phase 4: Testing
testing: {
  unit: 'All tests pass',
  integration: 'All integrations working',
  uat: 'User acceptance testing passed'
}

// Gate Review 4: Testing Complete ✅

// Phase 5: Deployment
deployment: {
  production: 'Deployed to production',
  documentation: 'All docs complete',
  training: 'Team trained'
}

// Gate Review 5: Project Complete ✅

**Detection Markers**:
- Files: Requirements documents, design docs, test plans
- Pattern: Sequential phase documents with gate approvals

---

### 8. None (No Formal Methodology)

**Philosophy**: Flexible development without formal methodology constraints.

**When to Use**:
- Prototypes and MVPs
- Exploratory projects
- Proof of concepts
- Very small projects

**Requirements**:
- Tests: ❌ Not required
- Specs: ❌ Not required
- Documentation: ❌ Not required
- Review: ❌ Not required
- Iteration: None (ad-hoc)

**Validation Criteria**:
1. Code works
2. No critical bugs

**Example Flow**:

// Ad-hoc development
// Write code as needed
// Test manually if desired
// No formal process

function buildPrototype() {
  // Build whatever works
  // No tests required
  // No documentation required
  // Just make it work
}

**Detection Markers**:
- No methodology markers detected
- Ad-hoc file structure
- Minimal documentation

---

## Methodology Detection Algorithm

### Detection Priority

1. **Explicit Markers** (Highest Priority)
   - .feature files → BDD
   - .spec.ts/.test.ts → TDD
   - architecture/benchmark files → BMAD
   - OpenAPI/Swagger → Spec-driven

2. **Testing Frameworks**
   - cucumber/behave → BDD
   - jest/vitest/mocha → TDD
   - Performance tools → BMAD

3. **Documentation Patterns**
   - Sprint backlogs, user stories → Agile
   - Requirements documents → Waterfall
   - Feature documents → FDD

4. **Project Context**
   - Framework detected
   - File structure analyzed
   - Dependencies checked

### Detection Code

function detectMethodology(context) {
  // Check explicit markers first
  if (context.files.includes('.feature')) {
    return methodologies.bdd;
  }

  if (context.files.includes('.spec.ts') || context.files.includes('.test.ts')) {
    if (context.framework === 'jest' || context.framework === 'vitest') {
      return methodologies.tdd;
    }
  }

  if (context.files.includes('architecture') || context.files.includes('benchmark')) {
    return methodologies.bmad;
  }

  if (context.files.includes('openapi.json') || context.files.includes('swagger.json')) {
    return methodologies.spec_driven;
  }

  // Check testing patterns
  if (context.testFramework === 'cucumber') {
    return methodologies.bdd;
  }

  // Check documentation patterns
  if (context.hasSprintBacklog && context.hasUserStories) {
    return methodologies.agile;
  }

  if (context.hasRequirementsDoc && context.hasDesignDoc) {
    return methodologies.waterfall;
  }

  if (context.hasFeatureDocuments) {
    return methodologies.feature_driven;
  }

  // Default: no formal methodology
  return methodologies.none;
}

---

## Methodology Enforcement

### Observer-Based Validation

For each methodology, the observer validates:

**TDD Validation**:
1. Check if test written before implementation
2. Verify all tests pass
3. Check code coverage > 80%
4. Flag violations if criteria not met

**BDD Validation**:
1. Verify Gherkin syntax correct
2. Check all scenarios covered
3. Ensure feature complete
4. Flag violations if scenarios missing

**BMAD Validation**:
1. Verify architecture validated
2. Check benchmarks defined
3. Ensure performance measured
4. Flag violations if analysis incomplete

And so on for each methodology...

### Violation Response

**Critical Violations**:
- TDD: No tests for critical code
- BDD: Scenarios missing for core features
- BMAD: No benchmarks for performance-critical code
- Action: Abort or require fixes

**High Severity**:
- TDD: Low code coverage
- BDD: Incomplete scenarios
- BMAD: Incomplete analysis
- Action: Retry with refinement

**Medium Severity**:
- Missing documentation
- Incomplete specs
- Action: Refine and continue

---

## Best Practices

### Choosing a Methodology

**Use TDD when**:
- Writing critical business logic
- Code will be maintained long-term
- High reliability required

**Use BDD when**:
- Requirements need clarification
- Stakeholders need to understand behavior
- Complex user interactions

**Use BMAD when**:
- Performance is critical
- Architectural decisions need validation
- Data-driven optimization needed

**Use Agile when**:
- Team collaboration essential
- Adaptive planning required
- Regular stakeholder feedback

**Use Waterfall when**:
- Regulatory compliance required
- Fixed scope and timeline
- Stakeholders require predictability

### Switching Methodologies

✅ **DO**: Switch methodologies when project needs change
✅ **DO**: Document the switch and rationale
✅ **DO**: Re-validate with new methodology criteria

❌ **DON'T**: Switch methodologies mid-sprint (Agile)
❌ **DON'T**: Skip methodology validation
❌ **DON'T**: Ignore methodology violations

---

## Summary

FORGE ENFORCER provides comprehensive methodology support:

✅ **8 Methodologies**: BMAD, TDD, BDD, Spec-Driven, FDD, Agile, Waterfall, None
✅ **Auto-Detection**: From project context and markers
✅ **Validation**: Observer-based enforcement
✅ **Flows**: Detailed example flows for each methodology
✅ **Flexibility**: Can switch methodologies as needed

**Result**: Development teams get intelligent methodology detection and enforcement, ensuring quality while maintaining flexibility.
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
  console.log('📚 Creating PRD & Development Styles Documentation...\n');

  const content = generatePRDAndDevStyles();
  const pageId = await findOrCreatePage('PRD & Development Styles');
  const blockCount = await updatePage(pageId, content);

  console.log('✅ Created "PRD & Development Styles" with ' + blockCount + ' blocks');
}

main().catch(console.error);
