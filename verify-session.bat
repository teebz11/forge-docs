@echo off
REM FORGE ENFORCER - Session Verification Script (Windows)
REM Run this AFTER starting a fresh Claude Code session

setlocal

set TEST_DIR=C:\Users\Tibz\test-enforcer-session
set TRACE_LOG=C:\Users\Tibz\forge-enforcer-hook-trace.log

echo ==========================================
echo FORGE ENFORCER - Verify Session Hooks
echo ==========================================
echo.

REM Test 1: Check SessionStart in trace log
echo Test 1: SessionStart Hook
echo ----------------------------
findstr /C:"FORGE ENFORCER - Session Start" "%TRACE_LOG%" >nul 2>&1
if %errorlevel% equ 0 (
    echo [PASS] SessionStart hook fired
    findstr /C:"Session Start" "%TRACE_LOG%" | more +0
) else (
    echo [FAIL] SessionStart hook NOT found
    echo Trace log contents:
    type "%TRACE_LOG%" 2>nul | more +0
    if %errorlevel% neq 0 echo (File doesn't exist yet)
)
echo.

REM Test 2: Check CLAUDE.md location
echo Test 2: CLAUDE.md Location
echo ----------------------------
if exist "%TEST_DIR%\CLAUDE.md" (
    echo [PASS] CLAUDE.md created in test directory
    dir "%TEST_DIR%\CLAUDE.md" | find "CLAUDE.md"
) else (
    echo [FAIL] CLAUDE.md NOT found in test directory
    echo Searching for CLAUDE.md files modified recently...
    for /r C:\Users\Tibz %%f in (CLAUDE.md) do (
        echo %%f
    )
)
echo.

REM Test 3: Check session timestamp
echo Test 3: Session Timestamp
echo -------------------------
if exist "%TEST_DIR%\CLAUDE.md" (
    findstr /C:"Start time:" "%TEST_DIR%\CLAUDE.md" | more +0
    echo.
    findstr /C:"00:00:00.000Z" "%TEST_DIR%\CLAUDE.md" >nul 2>&1
    if %errorlevel% equ 0 (
        echo [FAIL] Timestamp is midnight (default value)
    ) else (
        findstr /C:"T[0-2][0-9]:" "%TEST_DIR%\CLAUDE.md" >nul 2>&1
        if %errorlevel% equ 0 (
            echo [PASS] Timestamp has real time
        ) else (
            echo [WARN] Timestamp format unclear
        )
    )
) else (
    echo [SKIP] CLAUDE.md not found
)
echo.

REM Test 4: Check SessionResume
echo Test 4: SessionResume Hook
echo ----------------------------
findstr /C:"FORGE ENFORCER - Session Resume" "%TRACE_LOG%" >nul 2>&1
if %errorlevel% equ 0 (
    echo [PASS] SessionResume hook fired
    findstr /C:"Session Resume" "%TRACE_LOG%" | more +0
    echo.
    findstr /C:"Resume count:" "%TRACE_LOG%" | more +0
) else (
    echo [INFO] SessionResume hook not fired (expected on first session)
    echo To test: Close and reopen Claude Code, then run this script again
)
echo.

REM Test 5: Show dynamic parts
echo Test 5: Dynamic Parts
echo ---------------------
if exist "%TEST_DIR%\CLAUDE.md" (
    echo Current Task:
    findstr /A:10 "### Current Task" "%TEST_DIR%\CLAUDE.md" | more +0
    echo.
    echo Session Context:
    findstr /A:10 "### Session Context" "%TEST_DIR%\CLAUDE.md" | more +0
) else (
    echo [SKIP] CLAUDE.md not found
)
echo.

echo ==========================================
echo VERIFICATION COMPLETE
echo ==========================================
echo.
echo Full trace log: %TRACE_LOG%
echo Test directory: %TEST_DIR%
echo.
echo To see live trace updates in PowerShell:
echo    Get-Content %TRACE_LOG% -Wait -Tail 20
echo.
echo Or in Git Bash:
echo    tail -f %TRACE_LOG%
echo.

pause
