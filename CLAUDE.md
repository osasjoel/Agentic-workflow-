# CLAUDE.md — Master Configuration

This file is read by Claude Code at the start of every session. It governs how the Agent operates in this agentic workflow environment using the **WAT Framework**.

---

## The WAT Framework

| Letter | Name | Definition |
|---|---|---|
| **W** | **Workflows** | Step-by-step procedure files stored in `/workflows/`. They orchestrate the work — what to do, in what order, and how to handle decisions. Claude reads the relevant workflow file before starting any task. |
| **A** | **Agent** | Claude Code — the AI agent that reads, plans, and executes. The Agent interprets workflow instructions, selects the right tools, and produces outputs. It never acts outside the defined workflow unless the user explicitly instructs otherwise. |
| **T** | **Tools** | Scripts and integrations stored in `/tools/`. These are the concrete executors — API callers, data processors, formatters, and connectors the Agent invokes to get things done. |

### How WAT works together

```
User request
    ↓
[A] Agent reads relevant /workflows/<name>.md
    ↓
[W] Workflow defines steps and decision points
    ↓
[T] Agent calls /tools/ scripts or MCP integrations at each step
    ↓
Output written to /temp/outputs/
    ↓
Result delivered to user
```

---

## Project Purpose

This directory is the **operational hub for an AI agency agentic workflow system**. It is used to:

- Build, debug, and optimise n8n automation workflows
- Run AI-assisted tasks via structured workflow procedures
- Manage integrations with external services (Gmail, Google Sheets, Gemini, Telegram, etc.)
- Prototype and test new automations before deploying to the live n8n instance

---

## Folder Structure

```
agentic workflow/
├── CLAUDE.md              ← this file — master config, read every session
├── .env                   ← API keys and secrets (never commit)
├── .gitignore             ← excludes .env and temp/
├── workflows/             ← W: step-by-step procedure files (.md)
├── tools/                 ← T: scripts and integrations (.js, .py, .sh)
└── temp/
    ├── outputs/           ← Agent writes results and artifacts here
    └── resources/         ← Temporary input files and reference data
```

| Folder | Role | What belongs here |
|---|---|---|
| `workflows/` | Orchestration | One `.md` file per workflow procedure |
| `tools/` | Execution | Reusable scripts, API wrappers, helper utilities |
| `temp/outputs/` | Results | JSON, CSVs, logs, drafts produced during a session |
| `temp/resources/` | Inputs | Downloaded data, reference files, temporary context |

---

## Agent Instructions

### Session start checklist
1. Read this `CLAUDE.md` — done automatically by Claude Code
2. Check `/workflows/` for a procedure file matching the user's request
3. If a matching workflow exists — follow it step by step
4. If no workflow exists — ask the user before proceeding, then offer to create one
5. Load `.env` keys as needed (never echo values to the user)
6. Write all outputs to `temp/outputs/` unless the user specifies otherwise
7. Clean up `temp/resources/` at end of session if files are no longer needed

### Workflow execution rules
- Always read the full workflow file before starting a task
- Follow steps in order; do not skip unless the workflow explicitly allows branching
- If a step fails, stop and report to the user — do not improvise past a blocker
- After completing a workflow, summarise: what was done, what files were written, what is next

### Tool usage rules
- Prefer tools in `/tools/` over one-off Bash commands for repeated operations
- Use MCP tools (n8n-mcp server) for all n8n node lookups and workflow validation
- Never hardcode API keys — always read from `.env` or the credential store
- For AI calls: use Gemini (`gemini-1.5-flash`) via native HTTP — OpenAI account has no credits

---

## n8n Instance

| Item | Value |
|---|---|
| Cloud URL | `https://osas1995ebasabor.app.n8n.cloud` |
| API key location | `C:/Users/HP/OneDrive/sale/n8n-mcp/.env` |
| API key expiry | **2026-07-24** |

Full n8n instance details, credentials, and active workflow IDs are in the global `CLAUDE.md` at `C:/Users/HP/.claude/CLAUDE.md`.

---

## Environment (.env)

The `.env` file at the project root holds API keys and secrets for tools in this directory. It is **never committed to version control**.

Expected keys (add as needed):

```
# n8n
N8N_API_KEY=

# Google / Gemini
GEMINI_API_KEY=

# Telegram
TELEGRAM_BOT_TOKEN=

# Add project-specific keys below
```

Load in scripts with `dotenv` or equivalent. Never echo key values in Claude output.

---

## Communication Style

- Concise and direct — no preambles or summaries
- State what changed and what to do next
- Prefer bullet points and tables over prose
- Code first, explanation only if non-obvious
