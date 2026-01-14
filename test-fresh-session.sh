#!/bin/bash
# FORGE ENFORCER - Fresh Session Test Script
# Run this script BEFORE starting a fresh Claude Code session

echo "=========================================="
echo "FORGE ENFORCER - Session Test Script"
echo "=========================================="
echo ""

# Configuration
TEST_DIR="C:/Users/Tibz/test-enforcer-session"
TRACE_LOG="C:/Users/Tibz/forge-enforcer-hook-trace.log"
PLUGIN_CACHE="C:/Users/Tibz/.claude/plugins/cache/forge-marketplace/forge-enforcer/2.0.0"

echo "📋 Test Configuration:"
echo "   Test Directory: $TEST_DIR"
echo "   Trace Log: $TRACE_LOG"
echo "   Plugin Cache: $PLUGIN_CACHE"
echo ""

# Check if plugin is installed
echo "🔍 Step 1: Checking plugin installation..."
if [ -f "$PLUGIN_CACHE/dist/hooks/sessionStart.js" ]; then
    echo "   ✅ Plugin installed"
    echo "   SessionStart hook: $(ls -lh "$PLUGIN_CACHE/dist/hooks/sessionStart.js" | awk '{print $6, $7, $8}')"
else
    echo "   ❌ Plugin NOT found - reinstalling..."
    claude plugin uninstall forge-enforcer@forge-marketplace
    claude plugin install forge-enforcer@forge-marketplace
fi
echo ""

# Clear trace log for fresh start
echo "🧹 Step 2: Clearing trace log for fresh test..."
if [ -f "$TRACE_LOG" ]; then
    cp "$TRACE_LOG" "${TRACE_LOG}.backup-$(date +%s)"
    > "$TRACE_LOG"
    echo "   ✅ Trace log cleared (backup created)"
else
    echo "   ℹ️  No trace log found (will create on first hook fire)"
fi
echo ""

# Create test project
echo "📁 Step 3: Creating test project..."
if [ -d "$TEST_DIR" ]; then
    echo "   ℹ️  Test directory exists, cleaning..."
    rm -rf "$TEST_DIR"
fi

mkdir -p "$TEST_DIR"
cd "$TEST_DIR"

# Initialize npm project
npm init -y > /dev/null 2>&1
echo "   ✅ Test project created at: $TEST_DIR"
echo ""

# Display instructions
echo "=========================================="
echo "📝 INSTRUCTIONS - READ CAREFULLY"
echo "=========================================="
echo ""
echo "STEP A: Start FRESH Claude Code session"
echo "---------------------------------------"
echo "1. CLOSE this Claude Code session completely"
echo "2. OPEN a new terminal/command prompt"
echo "3. CD to test directory:"
echo "   cd $TEST_DIR"
echo "4. START Claude Code:"
echo "   claude"
echo ""
echo "STEP B: Verify SessionStart Hook"
echo "---------------------------------"
echo "Once Claude starts, IMMEDIATELY run:"
echo "   tail -20 $TRACE_LOG"
echo ""
echo "✅ SUCCESS if you see:"
echo "   🚀 FORGE ENFORCER - Session Start"
echo ""
echo "❌ FAIL if you see:"
echo "   - No SessionStart entries"
echo "   - Or file doesn't exist yet"
echo ""
echo "STEP C: Verify CLAUDE.md Created"
echo "----------------------------------"
echo "Check CLAUDE.md location:"
echo "   ls $TEST_DIR/CLAUDE.md"
echo ""
echo "✅ SUCCESS if file exists"
echo "❌ FAIL if file missing or in wrong location"
echo ""
echo "STEP D: Check Session Timestamp"
echo "--------------------------------"
echo "   cat $TEST_DIR/CLAUDE.md | grep 'Start time'"
echo ""
echo "✅ SUCCESS if you see real time (e.g., 2026-01-11T20:15:30.123Z)"
echo "❌ FAIL if you see midnight (00:00:00.000Z)"
echo ""
echo "STEP E: Test SessionResume Hook"
echo "--------------------------------"
echo "1. CLOSE Claude Code"
echo "2. REOPEN in same test directory"
echo "3. Run: tail -20 $TRACE_LOG"
echo ""
echo "✅ SUCCESS if you see:"
echo "   🔄 FORGE ENFORCER - Session Resume"
echo ""
echo "=========================================="
echo ""
echo "📊 Ready to test? Press Ctrl+C to cancel, or follow instructions above."
echo ""

# Wait in test directory
echo "Waiting for you to start Claude Code in test directory..."
echo "(Press Ctrl+C to exit this script)"
echo ""

# Keep script running
tail -f "$TRACE_LOG" 2>/dev/null || echo "Waiting for trace log to be created..."
