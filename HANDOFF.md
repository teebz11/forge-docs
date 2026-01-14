# FORGE ENFORCER v2.0.0 - Project Handoff

## 🎯 Architecture Overview

**FORGE ENFORCER** is a sophisticated project orchestration system implementing hierarchical loops (micro/macro/meta) and multi-agent collaboration for Claude Code plugins.

**Current Version**: 2.0.0
**Documentation Architecture**: **Notion-First**
**Last Updated**: 2026-01-14

---

## 📚 Documentation Architecture

### Notion-First Model

This project uses a **Notion-first documentation architecture**:

- **Git Repository**: Code only (implementation files)
- **Notion Workspace**: Single source of truth for all documentation
- **Claude (AI)**: Automatically writes documentation to Notion
- **Semantic Checker**: Validates Notion docs match actual code

### Documentation Workspace

**URL**: https://notion.so/2e862031564b81fb9656fee111a8e8bd

**Contains 17 comprehensive sections**:
1. Getting Started
2. Architecture Overview
3. Core Concepts
4. Component Specifications
5. Workflows
6. Communication Protocols
7. Data Flows
8. Algorithms
9. Scope and Boundaries
10. Configuration
11. Troubleshooting
12. Performance Optimization
13. Security Considerations
14. Testing Strategy
15. Version History
16. Integration Guide
17. Project Handoff (this file)

---

## 🏗️ Repository Structure

```
forge-enforcer/
├── src/                       # Implementation code
│   ├── engines/              # Loop execution engines
│   ├── agents/               # Agent implementations (moved to managers/)
│   ├── managers/             # N0-N4 hierarchy managers
│   ├── memory/               # CLAUDE.md memory manager
│   ├── storage/              # XML + JSON storage
│   ├── hooks/                # Claude Code hooks
│   ├── integration/          # Agent integration & triggers
│   ├── systems/              # v2.0.0 advanced systems
│   ├── config/               # Configuration
│   └── types/                # TypeScript types
│
├── commands/                 # CLI commands (/loop, /loop-cancel, etc.)
├── skills/                   # Auto-activating agent skills
├── hooks/                    # Hook configuration
├── scripts/                  # Utility scripts
├── .claude/                  # Claude Code plugin config
│   ├── agents/               # Agent definitions
│   └── skills/               # Agent skills
│
├── CLAUDE.md                 # Project memory (static + dynamic parts)
├── package.json              # Dependencies
└── HANDOFF.md                # This file
```

---

## 🔑 Key Components

### 1. Three-Layer Loop System

**Micro-Loop** (Ralph-style):
- Single agent iteration
- Max 5 iterations
- Exit codes: 0 (success), 1 (failure), 2 (continue)
- Failure-tolerant

**Macro-Loop** (FORGE-style):
- Multi-agent collaboration
- Component generation
- Agent spawning with subcontexts
- Escalates from micro at max iterations

**Meta-Loop**:
- Pattern extraction after 10+ similar tasks
- Cross-project learning
- XML pattern storage

### 2. N0-N4 Hierarchical Architecture

**Layer 0 (N0)**: GENESIS (Meta-Orchestrator) + ENFORCER (Project Orchestrator)
- N0Manager: Coordinates both systems
- Shared: HierarchicalPatternStorage

**Layer 1 (N1)**: Project-Specific Plugin
- N1Manager: Project-level coordination
- N1Registry: Component registration

**Layer 2 (N2)**: Universal Technical Plugins
- Baseline capabilities
- Common tools

**Layer 3 (N3)**: Domain Suites
- Reusable domain components
- N3Manager: Domain coordination

**Layer 4 (N4)**: Sub-Domain Plugins
- Specialized sub-components
- N4Manager: Sub-domain coordination

### 3. Agent System (4 Agents + Orchestrator)

**PurposeValidatorAgent**: Task analysis with sweet-spot guidance
**AgentEnforcer**: Subagent spawning and management
**EvolutionAgent**: Pattern extraction and learning
**ObservabilityAgent**: Multi-channel logging
**ForgeCoreManager**: Orchestrates all agents and loops

### 4. Memory Architecture

**CLAUDE.md** (Per-Project):
- Static Parts: Permanent rules, architecture, conventions
- Dynamic Parts: Session state, active loops, current task
- References: Links to evolution records

**XML Storage** (Large Datasets):
- HierarchicalPatternStorage (N0/N1/N2 patterns)
- Pattern metadata (usage, success rate, last used)
- Cross-project learning

**Evolution Tracking** (Long-term):
- evolution/ directory (now managed via XML)
- UUID-based entity tracking
- Complete project history

---

## ⚙️ Configuration

### MCP Servers (Global)

**Location**: `~/.claude/mcp.json`

**Servers**:
- **Notion MCP**: Documentation workspace access
- **GitHub MCP**: Code search and repository access
- **OctoCode MCP**: Semantic code search

### Environment Variables

**Required**:
```bash
NOTION_API_KEY=ntn_xxx
GITHUB_TOKEN=ghp_xxx
```

**Optional**:
```bash
NOTION_PARENT_PAGE_ID=xxx
PROJECT_NAME=forge-enforcer
```

### Project-Specific Configuration

**File**: `.claude-project.env` (created per-project)

**Purpose**: Configure Notion workspace for each project

**Creation**:
```bash
node scripts/setup-project-notion.js
```

---

## 🚀 Usage

### Starting a Loop

**Automatic**:
> "Implement a user authentication system"
> "Build a complete REST API"
> "Fix the login bug"

**Manual**:
```bash
/loop <task>              # Start with auto loop selection
/loop-status              # Show loop state
/loop-cancel              # Cancel active loops
```

### Project Setup

For any new project:
```bash
# 1. Navigate to project
cd /path/to/project

# 2. Configure Notion workspace
node C:\Users\Tibz\Documents\APPS\forge\2.0.0\scripts\setup-project-notion.js

# 3. Start working
claude
```

---

## 📊 Monitoring & Observability

### Log Files

**Location**: `logs/` directory

**Files**:
- `observabilityQueue-*.xml` - Real-time observability data
- `forge-enforcer-hook-*.log` - Hook execution logs
- `forge-enforcer-hook-errors.log` - Error logs

### Session State

**View current state**:
```bash
/loop-status
```

**Check CLAUDE.md**:
```bash
cat CLAUDE.md | grep -A 20 "Dynamic Parts"
```

---

## 🔄 Version 2.0.0 Changes

### New Features

1. **N0-N4 Hierarchy**: Complete 5-layer architecture
2. **Registry System**: Singleton access for all layers
3. **Observer System**: N1/N3/N4 observers
4. **Advanced Systems**: methodologyDetector, crossLayerValidator, componentOnboarding, metricsTracker
5. **Safety Systems**: Violation detection, escalation controls

### Migration from v1.x

**Breaking Changes**:
- Environment variables renamed
- CLAUDE.md format updated
- Configuration moved to `~/.claude/mcp.json`

**Migration Guide**:
1. Backup existing configuration
2. Update MCP configuration to global `~/.claude/mcp.json`
3. Refresh API tokens
4. Run setup-project-notion.js for each project

---

## 🛠️ Development

### Build

```bash
cd C:\Users\Tibz\forge-marketplace\plugins\forge-enforcer
bun install
bun run build
```

### Type Check

```bash
bun run typecheck
```

### Watch Mode

```bash
bun run watch
```

### Installation

```bash
claude plugin install forge-enforcer@forge-marketplace
```

---

## 📈 Known Issues & Future Work

### Documentation Gaps

See: `DOCUMENTATION_GAP_ANALYSIS.md`

**Critical gaps**:
- N0-N4 Hierarchy needs comprehensive documentation
- v2.0.0 advanced systems not documented
- Safety systems need more detail
- Observer system completely missing

### Future Enhancements

1. **Enhanced pattern extraction**: Better ML-based pattern recognition
2. **Distributed execution**: Multi-machine support
3. **Web UI**: Real-time progress monitoring
4. **Plugin system**: Custom agent definitions

---

## 📞 Support

### Documentation
- **Notion Workspace**: https://notion.so/2e862031564b81fb9656fee111a8e8bd
- **GitHub Issues**: Report bugs and feature requests

### Troubleshooting

See "Troubleshooting" section in Notion workspace.

### Getting Help

1. Check Notion documentation first
2. Review logs in `logs/` directory
3. Run health check: `node scripts/health-check.js`
4. Enable debug mode in CLAUDE.md

---

## ✅ Checklist

For new developers joining the project:

- [ ] Read Notion workspace (all documentation)
- [ ] Understand Notion-first architecture
- [ ] Set up global MCP configuration
- [ ] Configure project-specific Notion workspace
- [ ] Review CLAUDE.md structure
- [ ] Try basic `/loop` command
- [ ] Explore hooks and skills
- [ ] Build and test locally

---

**Last Updated**: 2026-01-14
**Maintained By**: @teebz11
**License**: See LICENSE file
