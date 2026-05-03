# Webapp Scaffold

This folder contains the initial scaffold for the ESL lesson web app.

Current scope:
- single-page HTML scaffold
- accessible lesson tabs in the required order
- lesson header with quick teacher controls
- right-side teacher support shell
- base CSS architecture with tokens and print styles
- minimal JavaScript for tab behavior and app bootstrapping
- JSON-driven lesson rendering and teacher support
- light validation for quiz, scramble, and error-correction tasks
- first-pass generated media integration for Start, These Days, and Pronunciation Lab

Not implemented yet:
- images, audio, or prompt wiring

Runtime note:
- Open this app through a local HTTP server so the JSON content files can load correctly.

Media note:
- Generate the first-pass lesson media with `./.venv/bin/python webapp/scripts/generate_vertex_lesson_media.py`.
- Use `--images-only` or `--audio-only` to run the two media paths separately.
- Image generation uses Imagen on Vertex AI via `google-genai`.
- Audio generation uses Gemini-TTS through Cloud Text-to-Speech with Application Default Credentials.
- Set `GOOGLE_CLOUD_PROJECT` before running generation. Optionally set `GOOGLE_CLOUD_LOCATION` and `GOOGLE_IMPERSONATE_SERVICE_ACCOUNT`.
- The script writes assets into `webapp/assets/images/generated/` and `webapp/assets/audio/generated/`.
