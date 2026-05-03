# Proposed Directory Structure

```text
lesson-webapp/
├── index.html
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── layout.css
│   ├── tabs.css
│   ├── activities.css
│   ├── teacher-panel.css
│   └── print.css
├── js/
│   ├── app.js
│   ├── tabs.js
│   ├── registry.js
│   ├── data-loader.js
│   ├── teacher-panel.js
│   ├── telemetry.js
│   ├── utils/
│   │   ├── dom.js
│   │   ├── normalize.js
│   │   ├── shuffle.js
│   │   ├── word-count.js
│   │   └── accessibility.js
│   └── renderers/
│       ├── renderQuiz.js
│       ├── renderWordMatch.js
│       ├── renderGapFill.js
│       ├── renderRanking.js
│       ├── renderFlashcards.js
│       ├── renderPictureDescription.js
│       ├── renderDialogueChoice.js
│       ├── renderScramble.js
│       ├── renderShortAnswer.js
│       ├── renderErrorCorrection.js
│       ├── renderClozeBank.js
│       └── renderTrueFalse.js
├── data/
│   ├── app.config.json
│   ├── tabs.config.json
│   ├── lesson-meta.json
│   ├── activities/
│   │   ├── warmup-quiz.json
│   │   ├── warmup-picture-description.json
│   │   ├── quantifiers-word-match.json
│   │   ├── quantifiers-gap-fill.json
│   │   ├── quantifiers-ranking.json
│   │   ├── these-days-flashcards.json
│   │   ├── these-days-picture-description.json
│   │   ├── these-days-dialogue-choice.json
│   │   ├── habits-scramble.json
│   │   ├── habits-short-answer.json
│   │   ├── habits-error-correction.json
│   │   ├── sports-cloze-bank.json
│   │   ├── sports-true-false.json
│   │   └── speaking-mission-dialogue-choice.json
│   └── answer-keys/
│       ├── teacher-answer-key.json
│       └── validation-notes.json
├── assets/
│   ├── images/
│   │   ├── prompt_manifest.md
│   │   └── generated/
│   └── audio/
│       ├── prompt_manifest.md
│       └── generated/
├── docs/
│   ├── prompt-notes.md
│   ├── implementation-decisions.md
│   └── changelog.md
└── prompts/
    ├── codex-01-shell.md
    ├── codex-02-tabs.md
    ├── codex-03-registry.md
    ├── codex-04-renderers-core.md
    ├── codex-05-renderers-speaking.md
    ├── codex-06-teacher-panel.md
    └── codex-07-polish.md
```

## Notes
- Keep all activity data outside the renderers.
- Keep the renderers small and isolated.
- Put image and audio prompt manifests inside `assets/` so production assets stay tied to generation instructions.
- Keep `print.css` separate because pipeline v2 expects printable fallbacks.
