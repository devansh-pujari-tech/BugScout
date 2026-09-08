# IssueLens — AI GitHub Issue Analyzer

> **From GitHub issue to implementation plan.**
> Understand the problem. Find where it lives. Know what to change.

IssueLens is a production-grade web application built for developers, software engineering teams, open-source contributors, and technical leads. It transforms any GitHub issue into an actionable, implementation-ready engineering plan (`issue-analysis.md`).

---

## 🌟 Key Features

1. **GitHub Issue Ingestion**: Validates and fetches live GitHub issues (or supports manual entry).
2. **Deep Codebase Inspection**: Maps repository tree structure, commits, and comments to determine root causes.
3. **Mantum Dark Visual Design**: Modern dark SaaS design system built with `#0B0D0F` base, `#15181B` card containers, `#292D31` borders, and `#B8F500` lime accents.
4. **Multi-Step AI Analysis Experience**: Step-by-step progress loading experience tracking context, file inspection, root cause hypothesis, and implementation steps.
5. **Comprehensive Analysis Dashboard**:
   - **Classification & Priority** with AI confidence metrics.
   - **Problem Summary & Simple Explanation**.
   - **Likely Root Cause** with supporting code evidence links.
   - **Affected Codebase Files Table** with impact levels, change rationale, and file drawer inspector.
   - **Function-Level Analysis** in JetBrains Mono typography.
   - **Numbered Implementation Steps** (01, 02, 03...).
   - **Interactive Implementation Checklist** with persistent progress state.
   - **Testing Strategy** (Unit, Integration, Edge Cases).
   - **Risk & Regression Analysis**.
   - **Related Issues & PRs**.
6. **"Ask BugScout" AI Follow-Up Assistant**: Context-aware AI chat panel for answering technical follow-up questions.
7. **Markdown Export (`issue-analysis.md`)**: One-click standardized markdown generator with instant clipboard copy or downloadable file output.
8. **Analysis History & Repositories Browser**: Search, filter, sort, and inspect connected repository codebases.

---

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS (Custom Mantum Dark Palette)
- **Fonts**: Inter (UI & Headings) & JetBrains Mono (Code, File Paths, Functions)
- **Icons**: Lucide React
- **Database**: PostgreSQL with Prisma ORM + integrated zero-config local storage fallback engine (`lib/storage.ts`)
- **AI Integration**: Google Gemini 1.5 Flash via `@google/genai` with structured JSON schema validation + smart heuristic fallback engine.

---

## 🚀 Getting Started & Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Set the following variables in `.env`:

```env
# GitHub Integration (Optional - unauthenticated rate limit applies if omitted)
GITHUB_TOKEN=ghp_your_personal_access_token

# AI Provider Credentials (Optional - built-in fallback engine available if omitted)
GEMINI_API_KEY=AIzaSy_your_gemini_key

# Database Connection (Optional - in-memory local storage engine available if omitted)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/issuelens?schema=public"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## 💻 Running Locally

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📄 Output Specification (`issue-analysis.md`)

Exported reports include standard markdown headers:

- `# GitHub Issue Analysis`
- `## Issue` & `## Repository`
- `## Classification` & `## Priority`
- `## Problem Summary` & `## Simple Explanation`
- `## Root Cause Analysis` & `## Evidence`
- `## Affected Files` & `## Relevant Functions`
- `## Recommended Implementation`
- `## Implementation Checklist`
- `## Testing Strategy` & `## Risk Analysis`
- `## Confidence Scores` & AI Disclaimer

---

## 🛡 Security & Best Practices

- All API keys (`GITHUB_TOKEN`, `GEMINI_API_KEY`, `DATABASE_URL`) remain strictly server-side.
- Accessible contrast ratios and keyboard focus navigation across dark elements.
- Strict schema validation for all incoming and outgoing AI JSON payloads.
