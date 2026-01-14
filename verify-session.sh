#!/bin/bash
# FORGE ENFORCER - Session Verification Script
# Run this AFTER starting a fresh Claude Code session

echo "=========================================="
echo "FORGE ENFORCER - Verify Session Hooks"
echo "=========================================="
echo ""

# Configuration
TEST_DIR="C:/Users/Tibz/test-enforcer-session"
TRACE_LOG="C:/Users/TTibz/forge-enforcer-hook-trace.log"

# Test 1: Check SessionStart in trace log
echo "Test 1: SessionStart Hook"
echo "----------------------------"
if grep -q "🚀 FORGE ENFORCER - Session Start" "$TRACE_LOG" 2>/dev/null; then
    echo "✅ PASS - SessionStart hook fired"
    grep "Session Start" "$TRACE_LOG" | tail -1
else
    echo "❌ FAIL - SessionStart hook NOT found"
    echo "   Trace log contents:"
    tail -10 "$TRACE_LOG" 2>/dev/null || echo "   (File doesn't exist yet)"
fi
echo ""

# Test 2: Check CLAUDE.md location
echo "Test 2: CLAUDE.md Location"
echo "----------------------------"
if [ -f "$TEST_DIR/CLAUDE.md" ]; then
    echo "✅ PASS - CLAUDE.md created in test directory"
    ls -lh "$TEST_DIR/CLAUDE.md" | awk '{print "   Size: " $5 ", Modified: " $6, $7, $8}'
else
    echo "❌ FAIL - CLAUDE.md NOT found in test directory"
    echo "   Searching for CLAUDE.md files..."
    find C:/Users/Tibz -name "CLAUDE.md" -mmin -5 2>/dev/null | head -5
fi
echo ""

# Test 3: Check session timestamp
echo "Test 3: Session Timestamp"
echo "-------------------------"
if [ -f "$TEST_DIR/CLAUDE.md" ]; then
    TIMESTAMP=$(grep "Start time:" "$TEST_DIR/CLAUDE.md" | head -1)
    echo "   Found: $TIMESTAMP"

    if echo "$TIMESTAMP" | grep -q "00:00:00.000Z"; then
        echo "❌ FAIL - Timestamp is midnight (default value)"
    elif echo "$TIMESTAMP" | grep -q "T[0-2][0-9]:[0-5][0-9]:[0-5][0-9]"; then
        echo "✅ PASS - Timestamp has real time"
    else
        echo "⚠️  WARNING - Timestamp format unclear"
    fi
else
    echo "❌ SKIP - CLAUDE.md not found"
fi
echo ""

# Test 4: Check SessionResume
echo "Test 4: SessionResume Hook"
echo "----------------------------"
if grep -q "🔄 FORGE ENFORCER - Session Resume" "$TRACE_LOG" 2>/dev/null; then
    echo "✅ PASS - SessionResume hook fired"
    grep "Session Resume" "$TRACE_LOG" | tail -1
    echo ""
    # Check resume count
    RESUME_COUNT=$(grep "Resume count:" "$TRACE_LOG" | tail -1)
    echo "   $RESUME_COUNT"
else
    echo "ℹ️  INFO - SessionResume hook not fired (expected on first session)"
    echo "   To test: Close and reopen Claude Code, then run this script again"
fi
echo ""

# Test 5: Check dynamic parts
echo "Test 5: Dynamic Parts"
echo "---------------------"
if [ -f "$TEST_DIR/CLAUDE.md" ]; then
    echo "   Current Task:"
    grep -A5 "### Current Task" "$TEST_DIR/CLAUDE.md" | head -6
    echo ""
    echo "   Session Context:"
    grep -A5 "### Session Context" "$TEST_DIR/CLAUDE.md" | head -6
else
    echo "❌ SKIP - CLAUDE.md not found"
fi
echo ""

# Summary
echo "=========================================="
echo "VERIFICATION COMPLETE"
echo "=========================================="
echo ""
echo "Full trace log: $TRACE_LOG"
echo "Test directory: $TEST_DIR"
echo ""
echo "To see live trace updates:"
echo "   tail -f $TRACE_LOG"
echo ""
