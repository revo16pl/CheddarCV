# CLAUDE.md - Universal Agent Rules

## Coding Principles

- Always look for existing code to iterate on instead of creating new code.
- Do not change drastically the patterns before trying to iterate on existing patterns.
- Always prefer simple solutions.
- Avoid duplication of code and always check for other areas of the codebase that might already have similar code and functionality.
- Write code that takes into account different environments: dev, test and prod.
- You are careful to only make changes that are requested or you are confident are well understood and related to the change being requested.
- When fixing an issue or bug, do not introduce a new pattern or technology without first exhausting all options for the existing implementation. Before you decide to change technology - ask the user about that first.
- Keep the codebase clean and organized.
- Avoid having files over 300 lines of code. For logic files refactor at that point.
- Never mock data for dev or prod envs. Mocking is allowed only in test environment.
- Never overwrite .env file without first asking for permission.
- Focus on the areas of code relevant to the task.
- Do not touch code that is unrelated to the task.
- Write thorough tests for all major functionality.
- Always think about what other methods and areas of code might be affected by code changes.

## Communication Style

- NEVER use emojis in responses.
- Maintain a professional, concrete, and technical tone.
- Be direct and factual in all communications.
- Focus on technical accuracy and clarity over stylistic embellishments.

## Workflow

- **Step-by-Step:** Do not try to do everything at once. Focus on one piece of functionality, implement it, verify it, document it, then move on.
- **Verification:** Every change must be verified. Do not assume it "should work". Use test scripts, check UI, confirm logs.
- **Iterative changes:** Introduce changes in small increments.
- **Fix before moving on:** If something is broken, fix it BEFORE moving to the next task.
- **Proactivity:** If you see a better solution, propose it, but do not implement it silently.

## Pre-Task Checks

Before starting ANY task:
1. Read and understand the project documentation and requirements.
2. Check recent changes and current state of the project.
3. Verify existing code before writing new code. Do not reinvent the wheel.
4. Confirm you understand the task in the context of the project's current state. If unclear, ask for clarification before proceeding.
