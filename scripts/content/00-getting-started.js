/**
 * GETTING STARTED SECTION CONTENT
 */

module.exports = {
  title: 'Getting Started',
  icon: '📖',
  description: 'Installation, quick start, and tutorials',
  children: [
    {
      title: 'Installation',
      content: `
# Installation

How to install and configure FORGE ENFORCER.

---

## Prerequisites

- Claude Code CLI installed
- Node.js 18+ installed
- GitHub account (for private repos, optional)

---

## Method 1: Install from Marketplace (Recommended)

\`\`\`bash
claude plugin install forge-enforcer@forge-marketplace
\`\`\`

This will:
- Download the plugin
- Install in Claude Code plugins directory
- Register hooks
- Create initial CLAUDE.md

---

## Method 2: Install from Source

\`\`\`bash
git clone https://github.com/your-org/forge-enforcer.git
cd forge-enforcer
npm install
npm run build
claude plugin install .
\`\`\`

---

## Verification

\`\`\`bash
# Check plugin is loaded
claude plugin list

# Should show: forge-enforcer (v2.0.0)
\`\`\`

---

## Next Steps

- [[📖 Quick Start Guide]] - Your first loop
- [[🧩 Core Concepts]] - Understanding the system
      `.trim(),
    },
    {
      title: 'Quick Start Guide',
      content: `
# Quick Start Guide

Get started with FORGE ENFORCER in 5 minutes.

---

## 🚀 Your First Loop

### 1. Start a Session

\`\`\`bash
cd your-project
claude
\`\`\`

### 2. Request a Loop

\`\`\`text
Implement a user authentication system with JWT tokens
\`\`\`

Or explicitly:

\`\`\`text
/loop Implement a user authentication system with JWT tokens
\`\`\`

### 3. Watch It Work

The system will:
1. **PurposeValidatorAgent** analyzes your request
2. **ForgeCoreManager** selects loop type (macro for this)
3. **AgentEnforcer** spawns specialists
4. **Components generated**: JWTAuthentication, TokenManager, AuthMiddleware
5. **EvolutionAgent** reflects and extracts patterns

---

## 📊 Understanding the Output

Check \`CLAUDE.md\`:

\`\`\`markdown
### Generated Components
- JWTAuthentication.ts (line 45-120)
- TokenManager.ts (line 122-200)
- AuthMiddleware.ts (line 202-280)

### Loop History
- [14:30:00] Started: "Implement JWT auth" (macro-loop)
- [14:32:15] Spawned agents: auth-specialist, security-specialist
- [14:34:30] Generated components
- [14:35:00] ✅ Completed: SUCCESS
\`\`\`

---

## 🎯 Common Tasks

\`\`\`text
# Create a new feature
Create a REST API endpoint for user management

# Fix a bug
Fix the authentication bug where tokens expire too early

# Explore code
Explain how the JWT validation works
\`\`\`

---

## 📚 Next Steps

- [[🏗️ Architecture]] - System design
- [[🧩 Core Concepts]] - Loops and agents
- [[🔄 Workflows]] - Execution flows
      `.trim(),
    },
  ],
};
