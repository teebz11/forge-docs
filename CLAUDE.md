# CLAUDE.md

## Static Parts (Permanent)

<!-- Never modified by ENFORCER -->
<!-- Project rules, methodology, constraints, principles -->

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**FORGE ENFORCER v2.0.0** is a documentation and design repository for a Claude Code plugin that implements a sophisticated loop orchestration system with micro-loops, macro-loops, and meta-loops.

**Important**: This repository contains **documentation only**. The actual plugin implementation lives elsewhere (see "Development Location" below).

## Repository Structure

```
docs/forge-core/
├── README.md                   # Main overview
├── architecture.md             # System architecture and design
├── agents.md                   # 4-agent system (PurposeValidator, AgentEnforcer, etc.)
├── loop-system.md              # Micro/macro/meta loop engines
├── hooks.md                    # Claude Code hooks integration
├── memory-architecture.md      # CLAUDE.md manager and XML storage
├── trigger-system.md           # Trigger detection system
├── project-evolution.md        # Evolution tracking system
├── xml-storage.md              # XML storage for large datasets
├── forge-v2-integration.md     # ENFORCER in 5-layer FORGE system
├── genesis-integration.md      # GENESIS + ENFORCER collaboration
└── HANDOFF.md                  # Fresh workspace setup instructions
```

## Architecture Overview

FORGE ENFORCER is the **Project Orchestrator component of Layer 0 (N0)** in the FORGE v2 5-layer system:

- **Layer 0 (N0)** = GENESIS (Meta-Orchestrator) + ENFORCER (Project Orchestrator)
- **GENESIS**: Project builder that generates complete plugin ecosystems
- **ENFORCER**: Execution manager that handles day-to-day operations
- Both share: HierarchicalPatternStorage (N0/N1/N2 patterns)

## Core Concepts

### 1. Three-Layer Loop System

**Micro-loop** (Ralph-style):
- Single agent, iterative refinement
- Exit codes: 0=success, 1=failure, 2=continue
- Max iterations: 5 (default)
- Failure-tolerant: iterate on errors

**Macro-loop** (FORGE-style):
- Multiple agents collaborating
- Component generation
- Agent spawning with subcontexts
- Escalation: micro → macro at max iterations

**Meta-loop**:
- Pattern extraction after 10+ similar tasks
- Cross-project learning
- XML pattern storage

### 2. CLAUDE.md Memory System

**Static Parts** (Permanent):
- Project rules, methodology, architecture
- Coding standards, conventions
- Long-term patterns

**Dynamic Parts** (Per Session):
- `currentTask` - What we're working on NOW
- `activeLoops` - Current running loops
- `sessionContext` - Current session state
- References to latest evolution records

**Evolution Records** (Long-term):
- Complete project history in `evolution/`
- Every decision, component, loop tracked
- Searchable by ID, tag, type, date

### 3. Agent System (4 Agents + Orchestrator)

**PurposeValidatorAgent**:
- Task analysis with sweet-spot guidance
- Socratic → giving answer continuum
- Task type detection (implementation, bugfix, exploration, simple)

**AgentEnforcer**:
- Subagent spawning and management
- Working memory subcontexts
- Task distribution and synthesis

**EvolutionAgent**:
- Continuous reflection and pattern extraction
- XML pattern storage
- Cross-project learning

**ObservabilityAgent**:
- Multi-channel logging
- Session and task tracking
- Decision/pivot tracking

**ForgeCoreManager** (Orchestrator):
- Orchestrates all agents
- Micro vs macro loop decision
- Parallel macro coordination
- Escalation detection

### 4. Trigger Detection System

When hooks write to CLAUDE.md's dynamic parts, the trigger detector automatically launches agents:

- `pendingAnalysis` + `currentTask` written → forge-core-manager fires
- Hash-based change detection
- Debouncing (100ms) to prevent excessive processing
- Fire-and-forget async execution

### 5. Project Evolution Tracking

Every entity gets:
- Unique ID (UUID)
- Version number
- Created/updated timestamps
- Status tracking
- Cross-references

**Tracked Entities**:
- Components (with validation status)
- Loops (with generated components)
- Agents (with capabilities)
- Violations (with resolution)
- Decisions (with rationale)
- Phases (with goals)
- Pivots (with impact)

## Development Location

The actual plugin implementation is located at:
```
C:\Users\Tibz\forge-marketplace\plugins\forge-enforcer
```

### Build and Development Commands

```bash
# Navigate to plugin directory
cd C:\Users\Tibz\forge-marketplace\plugins\forge-enforcer

# Build
bun run build

# Type check
bun run typecheck

# Watch mode
bun run watch

# Run tests
bun test

# Install after changes
claude plugin install forge-enforcer@forge-marketplace
```

### Key Implementation Files

```
forge-enforcer/
├── src/
│   ├── memory/           # CLAUDE.md manager
│   │   └── claudeMdManager.ts
│   ├── storage/          # XML + JSON storage
│   │   ├── xmlStorage.ts
│   │   └── projectEvolution.ts
│   ├── engines/          # Loop engines
│   │   ├── microLoopEngine.ts
│   │   ├── macroLoopEngine.ts
│   │   └── metaLoopEngine.ts
│   ├── hooks/            # Claude Code hooks
│   │   ├── sessionStart.ts
│   │   ├── userPromptSubmit.ts
│   │   ├── toolUse.ts
│   │   └── responseReceived.ts
│   ├── integration/      # Agent integration & triggers
│   │   ├── agentIntegration.ts
│   │   └── triggerDetection.ts
│   └── types/            # TypeScript types
│       └── index.ts
├── .claude/
│   └── agents/           # Agent definitions
├── commands/             # CLI commands (/loop, /loop-cancel, /loop-status)
├── skills/               # Agent skills
└── hooks/
    └── hooks.json        # Hook configuration
```

## Usage

### Manual Loop Execution

```bash
/loop <task>              # Start task with auto loop selection
/loop-cancel              # Cancel active loops
/loop-status              # Show loop state and context
```

### Automatic Loop Detection

The plugin automatically detects loop requests:
- "implement X" → Triggers analysis
- "create Y" → Triggers analysis
- "fix Z" → Triggers analysis

Hooks automatically:
- Analyze tasks on UserPromptSubmit
- Track progress on ToolUse
- Check completion on ResponseReceived
- Update session context

## Environment Variables

- `CLAUDE_PLUGIN_ROOT` - Plugin root directory (set by Claude Code)
- `CLAUDE_PROJECT_DIR` - Explicit project directory (overrides auto-detection)
- `PROJECT_DIR` - Alternative project directory variable
- `WORKSPACE_DIR` - Alternative workspace directory variable
- `SESSION_ID` - Current session ID (auto-generated)

## Project Directory Detection

The plugin intelligently finds the user's project directory:

1. **Environment variables** (`CLAUDE_PROJECT_DIR`)
2. **Auto-detect** by finding user project (excludes monorepos/plugins)
3. **Fall back** to `process.cwd()`

**Excludes**:
- Directories with `plugins/` subdirectory
- Directories with `packages/` subdirectory (monorepos)
- Well-known non-project dirs: node_modules, dist, build, .claude

## Troubleshooting

### Plugin Not Appearing

```bash
# Check category is set
cat marketplace.json | grep category

# Validate plugin
claude plugin validate /path/to/forge-enforcer

# Clear cache
rm -rf C:\Users\Tibz\.claude\plugins\cache\forge-marketplace\forge-enforcer

# Reinstall
claude plugin install forge-enforcer@forge-marketplace
```

### Hooks Not Firing

```bash
# Check hook paths use ${CLAUDE_PLUGIN_ROOT}
cat hooks/hooks.json | grep CLAUDE_PLUGIN_ROOT

# Check hook execution
node C:\Users\Tibz\forge-marketplace\plugins\forge-enforcer\dist\hooks\sessionStart.js
```

### Dynamic Parts Not Updating

```bash
# Check CLAUDE.md exists
ls CLAUDE.md

# Check logs directory exists
ls logs

# Check write permissions
ls -la CLAUDE.md
```

## Key Functions to Understand

### getProjectDirectory()
**Location**: `src/hooks/sessionStart.ts`, `src/hooks/sessionResume.ts`

**Purpose**: Intelligently find the user's project directory

**Priority**:
1. Environment variables (`CLAUDE_PROJECT_DIR`)
2. Auto-detect by finding user project (excludes monorepos/plugins)
3. Fall back to `process.cwd()`

### getClaudeMdManager()
**Location**: `src/hooks/sessionStart.ts`

**Purpose**: Returns singleton instance of ClaudeMdManager

**Important**: All hooks must use this to share state

### invokePurposeValidator()
**Location**: `src/integration/agentIntegration.ts`

**Purpose**: Analyzes user prompts and writes to CLAUDE.md

**Output**: Sets `pendingAnalysis` and `currentTask` dynamic fields

### triggerDetectionHook()
**Location**: `src/integration/triggerDetection.ts`

**Purpose**: Called after every CLAUDE.md write to check if agents should trigger

**Mechanism**: Hash-based comparison to detect field changes

## Log Files

- `C:\Users\Tibz\forge-enforcer-hook-trace.log` - Detailed trace logging
- `C:\Users\Tibz\forge-enforcer-hook-errors.log` - Error logging
- `C:\Users\Tibz\forge-enforcer-hook.log` - General logging
- `C:\Users\Tibz\forge-enforcer-env-debug.log` - Environment variable debugging

## Integration with FORGE v2

### 5-Layer System

- **Layer 0 (N0)**: GENESIS (Meta-Orchestrator) + ENFORCER (Project Orchestrator)
- **Layer 1**: Project-Specific Plugin (unique per project)
- **Layer 2**: Universal Technical Plugins (baseline)
- **Layer 3**: Domain Suites (reusable)
- **Layer 4**: Sub-Domain Plugins (reusable)

### Standalone Mode

ENFORCER also works independently:
- Manages own loops and agents
- Tracks evolution locally
- Operates without full FORGE v2 ecosystem

## Important Notes

- Plugin uses **singleton pattern** - all hooks share same ClaudeMdManager instance
- CLAUDE.md is **project-specific**, not global
- Trigger detection is **fire-and-forget async** - doesn't block writes
- Session start time comes from **event.startTime** (SessionStartEvent)
- Project directory detection **excludes monorepos and plugin packages**
- Dynamic parts are **per session** - each new session starts fresh

## Documentation References

When working with this codebase, refer to:
1. `docs/forge-core/README.md` - Main overview
2. `docs/forge-core/architecture.md` - System architecture
3. `docs/forge-core/HANDOFF.md` - Fresh workspace setup
4. Specific topic files for detailed understanding of specific systems

---

## Dynamic Parts (Session Memory)

<!-- Real-time updates from ENFORCER -->
<!-- Auto-generated, do not edit manually -->

### Current Task
No current task

### Pending Analysis
No pending analysis

### Active Loops
No active loops

### Loop History
No loop history

### Last Agent Enforcer Update
No agent enforcer update

### Pending Reflection
No pending reflection

### Observability Queue
See: @logs/observabilityQueue-2026-01-11-19-52-16-mka5hk9m.xml

### Generated Components
No components generated

### Spawned Agents
No agents spawned

### Violations Detected
No violations detected

### Session Context
- **Start time**: 2025-01-11T22:03:20.000Z
- **Tokens used**: 0
- **Active iterations**: 0

### Coordinator Plan
No coordinator plan

### Synthesis
No synthesis available

### Guidance Refinement
No guidance refinement
