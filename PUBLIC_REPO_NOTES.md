# Public Repo Notes

This repository was prepared for public review.

Intentionally excluded or generalized:
- local virtual environment files through `.gitignore`
- local auth, ADC, gcloud, and credential artifacts
- private Google Cloud project identifiers and service-account emails
- local machine paths and editor junk

What remains local/private:
- the exact Google Cloud project and service account used to generate media
- any personal GitHub, gcloud, or ADC configuration outside this repository

What an external reviewer needs:
- run the app from `webapp/` with a simple local HTTP server
- generated media already included in `webapp/assets/`
- media regeneration is optional and requires the reviewer to configure their own Google Cloud environment
