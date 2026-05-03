# Implementation Brief

## Final app goal
Build a single-page, tab-based ESL lesson web app inside `webapp/` for live 1-on-1 online teaching. The app should run the full Units 5 and 6 lesson flow from one screen, stay speaking-first, keep the teacher in control, and avoid external dependencies, build tooling, or backend services.

## Target learner and teacher context
- Teacher: live online ESL teacher running a synchronous lesson
- Learner: Brazilian adult at roughly A1-A2
- Teaching priority: maximize Student Talking Time, with click interactions used to support speaking rather than replace it
- Device priority: desktop/laptop first, mobile-safe second
- Lesson tone: adult, calm, modern, low-friction, teacher-friendly

## Recommended tab structure
Recommended official tab order:
1. Lesson Map
2. Warm-Up Hook
3. Quantifiers
4. These Days
5. Habits
6. Sports Survey
7. Speaking Mission
8. Teacher Panel

Rationale:
- This order matches the lesson arc documented in the planning pack.
- It moves from orientation to controlled study, then guided personalization, then freer speaking, then teacher reference.
- Keeping everything on one page reduces teacher tab/file switching during a live class.

## Official activity types and renderers
Chosen MVP activity set:

| Tab | Activity ID | Type | Renderer | Purpose |
| --- | --- | --- | --- | --- |
| Warm-Up Hook | `warmup_visual_quiz` | `quiz` | `renderQuiz` | Fast visual hook and inference starter |
| Warm-Up Hook | `warmup_scene_description` | `picture_description` | `renderPictureDescription` | Guided speaking from image inference |
| Quantifiers | `quantifiers_match_scale` | `word_match` | `renderWordMatch` | Form-meaning mapping for quantifiers |
| Quantifiers | `quantifiers_country_gapfill` | `gap_fill` | `renderGapFill` | Controlled grammar completion |
| Quantifiers | `quantifiers_opinion_ranking` | `ranking` | `renderRanking` | Justification and spoken comparison |
| These Days | `these_days_flashcards` | `flashcard` | `renderFlashcards` | Noticing `still / now / these days` |
| These Days | `these_days_visual_prompt` | `picture_description` | `renderPictureDescription` | Visual change description and inference |
| These Days | `these_days_catchup_dialogue` | `dialogue_choice` | `renderDialogueChoice` | Controlled catch-up conversation |
| Habits | `habits_unscramble_questions` | `scramble` | `renderScramble` | Question word-order control |
| Habits | `habits_personal_short_answer` | `short_answer` | `renderShortAnswer` | Personalized frequency answers |
| Habits | `habits_fix_the_error` | `error_correction` | `renderErrorCorrection` | Targeted L1 interference repair |
| Sports Survey | `sports_build_the_survey` | `cloze_bank` | `renderClozeBank` | Build survey question forms |
| Sports Survey | `sports_quick_reaction` | `true_false` | `renderTrueFalse` | Fast reaction and justification |
| Speaking Mission | `speaking_mission_dialogue` | `dialogue_choice` | `renderDialogueChoice` | Guided role-play support |
| Speaking Mission | `speaking_mission_report` | `picture_description` | `renderPictureDescription` | Spoken reporting and inference |

Not prioritized for MVP:
- `crossword`
- `word_search`

These are weaker pedagogic fits for a speaking-heavy adult 1-on-1 lesson and are explicitly de-prioritized in the planning pack.

## Auto-checked vs self-check
Recommended checking model:

Auto-checked or system-checked:
- `quiz`
- `word_match`
- `gap_fill`
- `scramble`
- `error_correction`
- `cloze_bank`
- `true_false`
- parts of `dialogue_choice` when selecting prepared branches

Self-check or teacher-mediated:
- `picture_description`
- `ranking`
- `flashcard`
- `short_answer` with soft validation and accepted variants
- final open follow-up turns inside `dialogue_choice`

Validation policy:
- Hard validation for fixed-form tasks such as scramble order, cloze slots, and core grammar reconstruction
- Soft validation for spoken production, image description, quantifier interpretation, and personalized frequency responses

## Needed assets
Required content and media assets:
- JSON config files for app shell, tabs, lesson metadata, activities, and answer keys
- teacher-facing validation notes
- image prompt manifest plus generated lesson images
- audio prompt manifest plus generated MP3 clips
- alt text for instructional images
- optional printable fallback styling

Planned image set:
- warm-up hook scene
- quantifiers city scene
- these-days change card
- sports survey visual
- speaking mission finale visual

Planned audio set:
- model dialogue
- question rhythm drill
- contractions pronunciation clip
- final speaking mission prompt

## Safest app architecture
Safest architecture for this project:
- Plain HTML, plain CSS, and plain JavaScript only
- Single-page app with no framework and no build step
- Build the app under `webapp/` only, leaving root planning markdown untouched
- Data-driven rendering from JSON files, with activity data kept separate from renderer code
- One renderer registry that maps activity types and renderer names to isolated renderer modules
- Accessible ARIA tabs for lesson navigation, not route-based navigation
- Native HTML elements first, including native `<audio>`
- Lightweight in-browser telemetry via `CustomEvent` (`esl:attempt`) for debugging and teacher visibility only
- Defensive handling for missing data, reset behavior, keyboard navigation, and touch-safe alternatives for drag-like interactions

Recommended directory shape should mirror the planning pack, but rooted under `webapp/`.

## Risks and ambiguities
- No separate lesson source files were found in this workspace beyond the planning pack markdown files. That means some content decisions currently rely on planning summaries rather than direct worksheet or lesson-source inspection.
- `03_DIRECTORY_STRUCTURE.md` proposes `lesson-webapp/` as the app folder, while this task requires `webapp/`. The implementation should preserve the structure but use `webapp/` as the actual root folder.
- `dialogue_choice` mixes fixed-branch checking with open speaking follow-up. The renderer should avoid presenting the whole activity as fully auto-graded.
- `short_answer` items need careful accepted-answer normalization to avoid rejecting natural A1-A2 variants.
- `error_correction` includes phrase-level deletion cases such as `Most of people`; the renderer needs a clear rule for deletion vs replacement validation.
- The planning pack mentions optional extras such as teacher event preview, transcript reveal, duplicate-tab templates, and timer cards. These should stay out of MVP unless explicitly scoped in.
- Image and audio prompts include branding and style direction, but generation is out of scope for this step and should remain placeholder-linked until assets are actually produced.
