# Accessibility and Telemetry Notes

## Accessibility requirements

### Tabs
The tabs must follow the ARIA Tabs Pattern:
- one `tablist`,
- each tab has role `tab`,
- each panel has role `tabpanel`,
- tabs support keyboard navigation,
- active state must be exposed properly.

### Audio
Use the native `<audio>` element where possible.
This is the safest default for a teacher-facing lesson app because:
- it is robust,
- it is familiar,
- it reduces custom-control complexity.

### Mobile safety
For drag-like activities, support pointer-safe fallbacks.
Do not assume drag-and-drop works the same on touch screens.
Provide:
- arrow buttons,
- tap-based alternatives,
- or controlled slot selection.

### Semantics first
Prefer native HTML elements before adding extra ARIA.

---

## Telemetry requirements

Every interactive task should be able to dispatch `esl:attempt` with `detail` data.
This is not for a backend yet.
It is for:
- debugging,
- teacher insight,
- future extensibility.

## Minimum event fields
- activity_id
- item_id
- activity_type
- renderer
- cefr
- difficulty
- feedback_mode
- is_correct
- is_partial
- attempt_number
- score
- max_score
- time_on_item_ms

## Teacher use case
In the final app, the teacher panel may optionally display:
- latest action,
- current score for the tab,
- common wrong attempts,
- activity completion status.

## Important planning note
For this project, telemetry should never make the interface feel like a test platform.
It should stay invisible to the student.
