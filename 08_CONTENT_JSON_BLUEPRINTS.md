# Content JSON Blueprints

These are not final code files. They are content planning blueprints to hand to Codex.

---

## Example 1 — `quantifiers-word-match.json`

```json
{
  "id": "quantifiers_match_scale",
  "activity_type": "word_match",
  "renderer": "renderWordMatch",
  "cefr": "A1-A2",
  "difficulty": 2,
  "feedback_mode": "submit_check",
  "attempts_max": 3,
  "shuffle": true,
  "hint": {
    "text": "Think about quantity from 0% to 100%.",
    "trigger": "after_first_wrong_attempt"
  },
  "items": [
    { "id": "q1", "left": "all", "right": "100%" },
    { "id": "q2", "left": "most", "right": "a large majority" },
    { "id": "q3", "left": "some", "right": "a medium or small group" },
    { "id": "q4", "left": "few", "right": "a small number" },
    { "id": "q5", "left": "no", "right": "0%" }
  ]
}
```

---

## Example 2 — `these-days-picture-description.json`

```json
{
  "id": "these_days_visual_prompt",
  "activity_type": "picture_description",
  "renderer": "renderPictureDescription",
  "cefr": "A1-A2",
  "difficulty": 2,
  "feedback_mode": "self_check",
  "attempts_max": null,
  "scaffold_steps": {
    "step1": "modeled",
    "step2": "guided",
    "step3": "independent"
  },
  "media": {
    "type": "image",
    "src": "assets/images/generated/img-03-these-days-change-card.webp",
    "alt": "An adult with signs of a changing routine between office work and online study at home",
    "caption": "Look carefully. What has changed?"
  },
  "prompts": [
    { "id": "p1", "stem": "What is this person doing these days?", "min_words": 6 },
    { "id": "p2", "stem": "Is this person still living the same routine?", "min_words": 6 },
    { "id": "p3", "stem": "Write one sentence with 'still' and one with 'now'.", "min_words": 8 }
  ]
}
```

---

## Example 3 — `habits-error-correction.json`

```json
{
  "id": "habits_fix_the_error",
  "activity_type": "error_correction",
  "renderer": "renderErrorCorrection",
  "cefr": "A1-A2",
  "difficulty": 2,
  "feedback_mode": "instant_check",
  "attempts_max": 2,
  "hint": {
    "text": "Look at the helper word or the verb form.",
    "trigger": "after_first_wrong_attempt"
  },
  "items": [
    {
      "id": "ec1",
      "sentence": "How often you go to the gym?",
      "error_span": ["you"],
      "correct_form": "do you",
      "error_type": "missing auxiliary"
    },
    {
      "id": "ec2",
      "sentence": "She work at home these days.",
      "error_span": ["work"],
      "correct_form": "is working",
      "error_type": "present continuous form"
    },
    {
      "id": "ec3",
      "sentence": "Most of people watch soccer.",
      "error_span": ["of"],
      "correct_form": "",
      "error_type": "quantifier structure"
    }
  ]
}
```

Note:
For deletion-type corrections like "Most of people", the implementation should allow an empty correction or a replacement at phrase level, depending on the renderer design decision.

---

## Example 4 — `these-days-catchup-dialogue.json`

```json
{
  "id": "these_days_catchup_dialogue",
  "activity_type": "dialogue_choice",
  "renderer": "renderDialogueChoice",
  "cefr": "A1-A2",
  "difficulty": 2,
  "feedback_mode": "immediate",
  "attempts_max": 1,
  "media": {
    "type": "image",
    "src": "assets/images/generated/img-05-speaking-mission-finale.webp",
    "alt": "An adult on a video call at home"
  },
  "start_node": "n1",
  "nodes": [
    {
      "id": "n1",
      "speaker": "Friend",
      "text": "Hey! What are you doing these days?",
      "choices": [
        { "label": "I’m working from home now.", "next": "n2" },
        { "label": "I work from home every day now.", "next": "n2" }
      ]
    },
    {
      "id": "n2",
      "speaker": "Friend",
      "text": "Nice. Are you still working at the same company?",
      "choices": [
        { "label": "Yes, I am.", "next": "n3" },
        { "label": "No, I’m not.", "next": "n3" }
      ]
    },
    {
      "id": "n3",
      "speaker": "Friend",
      "text": "Cool. How often do you go to the gym now?",
      "choices": [
        { "label": "Twice a week.", "next": "n4" },
        { "label": "Not very often.", "next": "n4" }
      ]
    },
    {
      "id": "n4",
      "speaker": "Friend",
      "text": "Thanks — now say one more full sentence about your routine.",
      "choices": []
    }
  ]
}
```
