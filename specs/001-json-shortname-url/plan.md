# Implementation Plan: URL Hash Notes

**Branch**: `001-json-shortname-url` | **Date**: April 8, 2026 | **Spec**: [specs/001-json-shortname-url/spec.md](specs/001-json-shortname-url/spec.md)
**Input**: Feature specification from `/specs/001-json-shortname-url/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Build a static, browser-based notes app that stores note state in the URL hash. Encrypted notes must remain locked until the user enters a passphrase or chooses to start a fresh note, preventing edits to locked content.

## Technical Context

**Language/Version**: HTML5, CSS3, TypeScript (ES2020+)  
**Primary Dependencies**: Vite (vanilla-ts), Web Crypto API  
**Storage**: URL hash only (no backend, no local storage by default)  
**Testing**: Manual browser QA with a small deterministic checklist  
**Target Platform**: Modern evergreen browsers (Chromium, Firefox, Safari)  
**Project Type**: Static web application (Vite)  
**Performance Goals**: Hash updates under 100ms for 2,000-character notes  
**Constraints**: No backend or server-side storage; URL length limits; offline-capable  
**Scale/Scope**: Single-note, single-user per URL

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

No constitution rules are defined in [.specify/memory/constitution.md](.specify/memory/constitution.md); no gates enforced.

**Post-Design Re-check**: No constitution rules defined; no gates enforced.

## Project Structure

### Documentation (this feature)

```text
specs/001-json-shortname-url/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
frontend/
├── index.html
├── src/
│   ├── style.css
│   ├── main.tsx
│   ├── App.tsx
│   ├── crypto.ts
│   ├── state.ts
│   ├── hash/
│   │   ├── codec.ts
│   │   └── format.ts
│   ├── components/
│   │   ├── Editor.tsx
│   │   └── StatusBanner.tsx
│   └── ui/
│       ├── share.tsx
│       └── status.ts

tests/
└── manual/
    └── checklist.md
```

**Structure Decision**: Single Vite-based TypeScript frontend with URL-hash encoding, optional passphrase encryption, and a small manual QA checklist.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
