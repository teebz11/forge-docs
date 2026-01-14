# FORGE ENFORCER - Notion Workspace Setup

Complete setup script for creating a comprehensive Notion documentation workspace.

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run the setup script
npm run setup

# 3. Check the output for your workspace URL
```

## 📋 What Gets Created

### Main Sections (17 total)
1. 🏠 Home - Dashboard and navigation
2. 📖 Getting Started - Installation and tutorials
3. 🏗️ Architecture - System design and components
4. 🧩 Core Concepts - Loops, agents, memory, triggers
5. 🔧 Component Specifications - Detailed component docs
6. 🔄 Workflows & Procedures - Complete execution flows
7. 🔌 Communication Protocols - Integration patterns
8. 📊 Data Flow Diagrams - Complete data flows
9. 🧮 Algorithms & Logic - Detection and decision algorithms
10. 🎯 System Scope - Boundaries and limitations
11. ⚙️ Configuration - Environment variables and settings
12. 🔍 Troubleshooting - Common issues and solutions
13. ⚡ Performance - Characteristics and optimization
14. 🔒 Security - Security model and best practices
15. 🧪 Testing - Test strategy and validation
16. 📅 Version History - Versions and changes
17. 🆘 Handoff & Session Context - Session management

### Databases (3 total)
1. **Doc Claims Verification** - Track validation of documentation claims
2. **Conflicts Tracker** - Track conflicts between docs and code
3. **Session Handoff** - Preserve context between sessions

## 🔧 Configuration

Create a `.env` file in the project root:

```bash
# Required
NOTION_API_KEY=ntn_your_token_here

# Optional: Create under existing parent page
NOTION_PARENT_PAGE_ID=your_parent_page_id_here
```

## 📝 Notes

- The script creates a **new root page** in Notion
- All sections and sub-pages are created automatically
- Content is loaded from `content/` directory
- Databases are created with proper schemas
- Cross-references between pages are maintained

## 🛠️ Development

### Adding New Content

1. Create a new content file in `content/` directory
2. Export a module with `title`, `icon`, `description`, and `children`
3. Import and register in `setup-notion-workspace.js`
4. Run `npm run setup` to recreate

### Content Structure

Each content module exports:

```javascript
module.exports = {
  title: 'Section Title',
  icon: '🎯',
  description: 'Section description',
  children: [
    {
      title: 'Page Title',
      content: `# Markdown Content`
    },
    // ... more pages
  ]
};
```

## 📚 Progress

Currently implemented:
- ✅ Home section (3 pages)
- ✅ Getting Started section (5 pages)
- ✅ Architecture section (2 pages)
- ✅ Core Concepts section (2 pages)
- ✅ Databases (3 databases)

Remaining sections need content files created in `content/` directory.

## 🐛 Troubleshooting

### "unauthorized" Error
Make sure `NOTION_API_KEY` is set in `.env` file.

### "parent_not_found" Error
Make sure `NOTION_PARENT_PAGE_ID` is valid (or omit to create in workspace root).

### Rate Limiting
If you hit rate limits, wait a moment and run again. The script is idempotent.

## 📄 License

MIT

---

**Generated**: 2026-01-14
**Version**: 1.0.0
