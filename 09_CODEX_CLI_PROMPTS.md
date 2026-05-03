# Codex CLI Prompt Sequence

Feed these prompts in order.

---

## Prompt 1 — Build the shell
Create a single-page HTML/CSS/JS web app for a live 1-on-1 ESL lesson. Do not use external libraries. Build a clean, adult, tab-based interface with semantic HTML, CSS custom properties, and separate files for HTML, CSS, JS, data, and renderers. All interactive content must be data-driven from JSON configs. Include a print stylesheet. Do not implement activities yet — only scaffold the app shell, global layout, tab navigation, teacher panel container, asset folders, and file structure exactly as described in `03_DIRECTORY_STRUCTURE.md`.

---

## Prompt 2 — Implement accessible tabs
Implement the tabs system using semantic HTML and ARIA best practices. Use a `tablist`, `tab`, and `tabpanel` structure with proper labeling, keyboard support, focus management, and a default active tab. The tabs are lesson-order tabs, not app subroutes. The panels should stay lightweight and instantly switchable. Read `02_TABS_AND_USER_FLOW.md` and wire the tabs to the planned lesson sequence.

---

## Prompt 3 — Build the render registry and data loading
Create a renderer registry in vanilla JS that maps `activity_type` and `renderer` names to rendering functions. Load tab configs and activity configs from the `data/` folder. Add a lightweight event system using `CustomEvent` for `esl:attempt`, with event detail driven by the activity config and user actions. No analytics backend — console logging only.

---

## Prompt 4 — Implement the core renderers first
Implement these renderers first:
- `renderQuiz`
- `renderWordMatch`
- `renderGapFill`
- `renderFlashcards`
- `renderScramble`

Follow the activity expectations documented in `04_ACTIVITY_SPECS.md`, `08_CONTENT_JSON_BLUEPRINTS.md`, and the ESL Spark Pipeline v2 notes. Use CSS custom properties, no dependencies, reset support, mobile-safe interactions, and teacher-readable feedback.

---

## Prompt 5 — Implement the speaking-support renderers
Now implement:
- `renderPictureDescription`
- `renderDialogueChoice`
- `renderShortAnswer`
- `renderErrorCorrection`
- `renderRanking`
- `renderClozeBank`
- `renderTrueFalse`

Important:
This is a live 1-on-1 class app, so the UI must remain speaking-first. Never over-automate free production tasks. For self-check tasks, support modeled, guided, and independent scaffolding where specified.

---

## Prompt 6 — Teacher panel and answer key
Build the Teacher Panel tab. It must display:
- answer key,
- validation notes,
- image prompt references,
- TTS prompt references,
- target language,
- optional event log preview from `esl:attempt`,
- quick reset buttons per activity.

Use `05_ANSWER_KEY_AND_VALIDATION.md`, `06_IMAGE_PROMPTS.md`, and `07_TTS_PROMPTS.md`.

---

## Prompt 7 — Lesson polish
Polish the UI for adult online teaching:
- calm layout,
- clear spacing,
- minimal visual noise,
- responsive but desktop-first,
- no childish game aesthetics,
- teacher-friendly labels,
- visible feedback states,
- support for native audio playback.

Add empty-state handling, robust reset behavior, and defensive checks for missing data.

---

## Prompt 8 — Final refactor pass
Refactor for maintainability:
- keep renderers isolated,
- keep config parsing clean,
- avoid duplicate logic,
- verify tab keyboard navigation,
- verify reset behavior,
- verify event payload shape,
- verify mobile fallback for drag-like interactions,
- verify print output does not break layout.
