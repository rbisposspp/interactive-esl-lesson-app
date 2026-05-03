# ESL Web App Planning Pack — Units 5 + 6

This pack turns the existing two-part lesson into a **tab-based HTML/CSS/JS web app plan** for a live 1-on-1 online class.

## What this pack is for
Use these files to:
1. organize the project directory,
2. prepare the lesson content and assets,
3. brief Codex CLI step by step,
4. keep the app aligned with the ESL Spark Pipeline v2 conventions.

## Core design decision
Yes — the granular markdown approach is the strongest one here.

Why:
- it separates pedagogy from implementation,
- it lets Codex build the app in phases instead of guessing everything at once,
- it keeps assets, answers, prompts, and renderer decisions traceable,
- it makes later edits much safer.

## What the final app should feel like
- adult, clean, calm, modern,
- tab-based and teacher-friendly,
- optimized for live 1-on-1 use,
- speaking-first, checking-second,
- low-friction for the teacher,
- no external dependencies required.

## Recommended tabs
1. Lesson Map
2. Warm-Up Hook
3. Quantifiers
4. These Days
5. Habits
6. Sports Survey
7. Speaking Mission
8. Teacher Panel

## Recommended build strategy
Build the shell first, then the render registry, then the activities, then teacher tools, then polish.

See:
- `01_PRODUCT_BRIEF.md`
- `02_TABS_AND_USER_FLOW.md`
- `03_DIRECTORY_STRUCTURE.md`
- `09_CODEX_CLI_PROMPTS.md`
