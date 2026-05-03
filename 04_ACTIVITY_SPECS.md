# Activity Specs by Tab

This file chooses the activity types that best fit the lesson and the new v2 renderer guidance.

---

## Tab 2 — Warm-Up Hook

### Activity A
- ID: `warmup_visual_quiz`
- Type: `quiz`
- Renderer: `renderQuiz`
- Reason:
  - fast opening hook,
  - image-based inference,
  - easy for teacher to control.

### Activity B
- ID: `warmup_scene_description`
- Type: `picture_description`
- Renderer: `renderPictureDescription`
- Reason:
  - this is one of the strongest new v2 additions,
  - perfect for speaking-first adult inference work,
  - maps well to modeled → guided → independent support.

---

## Tab 3 — Quantifiers

### Activity A
- ID: `quantifiers_match_scale`
- Type: `word_match`
- Renderer: `renderWordMatch`
- Reason:
  - quick form/meaning mapping,
  - good for quantifier scale.

### Activity B
- ID: `quantifiers_country_gapfill`
- Type: `gap_fill`
- Renderer: `renderGapFill`
- Reason:
  - directly matches the worksheet structure.

### Activity C
- ID: `quantifiers_opinion_ranking`
- Type: `ranking`
- Renderer: `renderRanking`
- Reason:
  - new v2 feature,
  - excellent for speaking and justification,
  - no single correct answer required.

---

## Tab 4 — These Days

### Activity A
- ID: `these_days_flashcards`
- Type: `flashcard`
- Renderer: `renderFlashcards`
- Reason:
  - fast controlled noticing,
  - good for "still / now / these days".

### Activity B
- ID: `these_days_visual_prompt`
- Type: `picture_description`
- Renderer: `renderPictureDescription`
- Reason:
  - encourages inference and continuous speaking.

### Activity C
- ID: `these_days_catchup_dialogue`
- Type: `dialogue_choice`
- Renderer: `renderDialogueChoice`
- Reason:
  - controlled branching conversation,
  - useful bridge from study to activate.

---

## Tab 5 — Habits

### Activity A
- ID: `habits_unscramble_questions`
- Type: `scramble`
- Renderer: `renderScramble`
- Reason:
  - exact fit for the worksheet question order work.

### Activity B
- ID: `habits_personal_short_answer`
- Type: `short_answer`
- Renderer: `renderShortAnswer`
- Reason:
  - allows accepted answer variants,
  - useful for frequency expressions.

### Activity C
- ID: `habits_fix_the_error`
- Type: `error_correction`
- Renderer: `renderErrorCorrection`
- Reason:
  - new v2 feature,
  - ideal for common L1 interference.

---

## Tab 6 — Sports Survey

### Activity A
- ID: `sports_build_the_survey`
- Type: `cloze_bank`
- Renderer: `renderClozeBank`
- Reason:
  - useful for rebuilding question forms.

### Activity B
- ID: `sports_quick_reaction`
- Type: `true_false`
- Renderer: `renderTrueFalse`
- Reason:
  - good short listening or reading follow-up block,
  - useful for justification.

---

## Tab 7 — Speaking Mission

### Activity A
- ID: `speaking_mission_dialogue`
- Type: `dialogue_choice`
- Renderer: `renderDialogueChoice`

### Activity B
- ID: `speaking_mission_report`
- Type: `picture_description`
- Renderer: `renderPictureDescription`

Reason:
- for a live 1-on-1 class, the final tab should be **teacher-guided speaking support**, not over-automated checking.

---

## Do not prioritize for MVP
- `crossword`
- `word_search`

Reason:
- they are explicitly not unified in v1 pipeline planning and are weak matches for this speaking-heavy lesson.
