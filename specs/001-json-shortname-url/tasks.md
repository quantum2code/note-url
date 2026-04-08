# Tasks: URL Hash Notes

**Input**: Design documents from `/specs/001-json-shortname-url/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are OPTIONAL. This plan uses a manual checklist only (no automated tests requested).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Initialize a basic Vite app in frontend/ (vanilla TypeScript template)
- [x] T002 Create the base HTML shell in frontend/index.html
- [x] T003 Create base styles in frontend/src/style.css
- [x] T004 Create the app entrypoint in frontend/src/main.tsx

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T005 [P] Implement base64url helpers and hash version constants in frontend/src/hash/codec.ts
- [x] T006 [P] Implement hash parse/serialize logic per contract in frontend/src/hash/format.ts
- [x] T007 [P] Implement Web Crypto helpers (PBKDF2 + AES-GCM) in frontend/src/crypto.ts
- [x] T008 Implement hash state store and URL sync driver in frontend/src/state.ts
- [x] T009 Implement in-memory passphrase storage and helpers in frontend/src/state.ts
- [x] T010 [P] Implement status and error banner UI in frontend/src/ui/status.ts
- [x] T011 Implement the main layout shell and view mounting in frontend/src/App.tsx

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Create and edit a note (Priority: P1) 🎯 MVP

**Goal**: Let users type, edit, and clear a note while keeping the URL hash in sync.

**Independent Test**: Type into the editor, confirm the hash updates, and clearing the note clears the hash.

### Implementation for User Story 1

- [x] T012 [P] [US1] Implement the editor UI (textarea + clear action) in frontend/src/components/Editor.tsx
- [x] T013 [US1] Wire editor input to state updates and hash writes in frontend/src/App.tsx
- [x] T014 [US1] Implement clear-note behavior and hash clearing in frontend/src/state.ts
- [x] T015 [US1] Add passphrase set/clear controls and encryption toggle behavior in frontend/src/App.tsx
- [x] T016 [US1] When passphrase is cleared, re-serialize as a public hash in frontend/src/state.ts
- [x] T017 [US1] Add URL length warning behavior in frontend/src/ui/status.ts

**Checkpoint**: User Story 1 is fully functional and testable independently

---

## Phase 4: User Story 2 - Open a shared note (Priority: P2)

**Goal**: Restore note content from the URL hash on load, including encrypted notes that remain locked until unlocked.

**Independent Test**: Open an encrypted link, confirm the editor is locked, unlock with the passphrase or start a fresh note, and verify the hash updates.

### Implementation for User Story 2

- [x] T018 [US2] Restore state from the URL hash during app startup in frontend/src/state.ts
- [x] T019 [US2] Handle invalid or unknown hash versions with user-facing errors in frontend/src/ui/status.ts
- [x] T020 [US2] Implement passphrase prompt and decrypt flow for encrypted notes in frontend/src/App.tsx
- [ ] T021 [US2] Add locked-note state and fresh-note reset helper in frontend/src/state.ts
- [ ] T022 [US2] Add editor locked UI (disable input + message) in frontend/src/components/Editor.tsx
- [ ] T023 [US2] Wire locked-note banner with "Unlock" + "Start fresh note" actions in frontend/src/App.tsx

**Checkpoint**: User Story 2 is independently functional

---

## Phase 5: User Story 3 - Share a note via URL (Priority: P3)

**Goal**: Make sharing a note via the URL easy and explicit.

**Independent Test**: Copy the URL and open it in a new session to restore the note.

### Implementation for User Story 3

- [x] T024 [P] [US3] Implement share UI (copy button + URL preview) in frontend/src/ui/share.tsx
- [x] T025 [US3] Wire share UI to current hash updates in frontend/src/App.tsx

**Checkpoint**: User Story 3 is independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T026 [P] Add a manual QA checklist in tests/manual/checklist.md
- [ ] T027 Debounce hash writes to avoid excessive updates in frontend/src/state.ts
- [x] T028 Update quickstart instructions in specs/001-json-shortname-url/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phases 3-5)**: All depend on Foundational phase completion
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2)
- **User Story 2 (P2)**: Can start after Foundational (Phase 2)
- **User Story 3 (P3)**: Can start after Foundational (Phase 2)

### Parallel Opportunities

- T005, T006, T007, T010 can be implemented in parallel (separate files)
- T012 and T024 can be implemented in parallel (separate UI files)
- T026 can run in parallel with implementation tasks (documentation only)

---

## Parallel Example: User Story 1

```bash
Task: "Implement the editor UI (textarea + clear action) in frontend/src/components/Editor.tsx"
Task: "Add URL length warning behavior in frontend/src/ui/status.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Validate User Story 1 independently

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Validate
3. Add User Story 2 → Validate
4. Add User Story 3 → Validate
5. Polish and finalize
