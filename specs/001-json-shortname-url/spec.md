# Feature Specification: URL Hash Notes

**Feature Branch**: `001-json-shortname-url`  
**Created**: April 6, 2026  
**Status**: Draft  
**Input**: User description: "a browser based notes webite which saves note content in url hash, no backend, url stores the state"

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - Create and edit a note (Priority: P1)

As a user, I can type and edit a note in the browser and see the note state reflected in the URL so I can keep the note without a backend.

**Why this priority**: This is the core value of the app; without it there is no usable product.

**Independent Test**: Can be fully tested by creating a note and confirming the URL hash represents the note content.

**Acceptance Scenarios**:

1. **Given** a new session with an empty URL hash, **When** the user types note content, **Then** the note appears in the editor and the URL hash updates to represent the note state.
2. **Given** existing note content, **When** the user edits the note, **Then** the URL hash updates to reflect the latest note content without losing the edited text.
3. **Given** existing note content, **When** the user clears the note, **Then** the editor is empty and the URL hash is cleared.

---

### User Story 2 - Open a shared note (Priority: P2)

As a user, I can open a URL containing a note state and see the note restored so I can continue reading or editing it.

**Why this priority**: Restoring notes from the URL is required for persistence and sharing.

**Independent Test**: Can be tested by opening a URL with a known note state and confirming the editor is prefilled.

**Acceptance Scenarios**:

1. **Given** a URL with a valid encoded note state, **When** the user opens the page, **Then** the note content is restored into the editor exactly as encoded.
2. **Given** a restored note, **When** the user makes edits, **Then** the URL hash updates to match the new note content.

---

### User Story 3 - Share a note via URL (Priority: P3)

As a user, I can copy a link to the note so someone else can open the same content.

**Why this priority**: Sharing is a primary benefit of storing note state in the URL.

**Independent Test**: Can be tested by copying the URL and opening it in a fresh session to confirm the note is restored.

**Acceptance Scenarios**:

1. **Given** a note with content, **When** the user copies the URL and opens it in a new session, **Then** the note content is restored in the editor.

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

- What happens when the URL hash is missing or empty? The editor should start empty without errors.
- What happens when the URL hash is malformed or cannot be decoded? The editor should start empty and the user should be informed that the link is invalid.
- What happens when the note content is too long to fit within supported URL length limits? The user should be warned and the app should not silently truncate the note state.

## Requirements *(mandatory)*

- **FR-001**: System MUST allow users to create and edit a single plain-text note in the browser.
- **FR-002**: System MUST encode the current note state into the URL hash without using any backend storage.
- **FR-003**: System MUST restore the note content from the URL hash on page load.
- **FR-004**: System should encrypt the hash with a secret native to client.

### Functional Requirements

- **FR-001**: System MUST allow users to create and edit a single plain-text note in the browser.
- **FR-002**: System MUST encode the current note state into the URL hash without using any backend storage.
- **FR-003**: System MUST restore the note content from the URL hash on page load.
- **FR-004**: System MUST allow users to clear the note, resulting in an empty editor and empty URL hash.
- **FR-005**: System MUST inform users when a note cannot be fully represented in the URL hash and MUST avoid silent truncation.
- **FR-006**: System MUST keep the note content visible and editable even if the URL hash is removed or cleared.

### Key Entities *(include if feature involves data)*

- **Note**: The user-authored plain-text content that is displayed and edited in the app.
- **Note State**: The encoded representation of the note content stored in the URL hash for persistence and sharing.

## Success Criteria *(mandatory)*

- **SC-001**: The System should be able to scurely hash and retrive securly.
- **SC-002**: The System should handle edge cases gracefully.
- **SC-003**: No backend policy should be prevelent all through out.

### Measurable Outcomes

- **SC-001**: At least 95% of users can create a note and see a shareable URL within 1 minute on first use.
- **SC-002**: Opening a shared URL restores the exact note content for 99% of valid links in supported browsers.
- **SC-003**: Users can share and reopen notes up to 2,000 characters without data loss.
- **SC-004**: At least 90% of users report that sharing a note via URL is easy or very easy.

## Assumptions

- Users access the app in modern desktop or mobile browsers.
- The app supports a single note per URL.
- There is no authentication or user account system in scope.
- Sharing and persistence rely exclusively on the URL hash.
