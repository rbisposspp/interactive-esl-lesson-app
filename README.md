# Interactive ESL Lesson App

This repository contains a plain HTML, CSS, and JavaScript lesson web app for a live 1-on-1 ESL class.

What is included:
- the lesson app in `webapp/`
- lesson content JSON
- safe planning and implementation notes
- prompt files and generated sample media assets for review

How to run locally:
```bash
cd webapp
python3 -m http.server 8000
```

Then open:
- `http://localhost:8000`

Media generation:
- The project includes an optional helper script for generating lesson media with Google Cloud services.
- It uses Application Default Credentials and environment variables at runtime.
- No credentials or private infrastructure files are included in this repository.
