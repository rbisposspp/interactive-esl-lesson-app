#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import os
import wave
from pathlib import Path

import google.auth
from google.auth import impersonated_credentials
from google import genai
from google.cloud import texttospeech
from google.genai import types


SCOPES = ["https://www.googleapis.com/auth/cloud-platform"]

ROOT = Path(__file__).resolve().parents[1]
IMAGE_PROMPTS_PATH = ROOT / "prompts" / "image" / "vertex-media-pass-01.json"
TTS_PROMPTS_PATH = ROOT / "prompts" / "tts" / "vertex-media-pass-01.json"
IMAGE_OUT_DIR = ROOT / "assets" / "images" / "generated"
AUDIO_OUT_DIR = ROOT / "assets" / "audio" / "generated"


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def get_project_id() -> str:
    project_id = os.getenv("GOOGLE_CLOUD_PROJECT")
    if not project_id:
        raise RuntimeError("Set GOOGLE_CLOUD_PROJECT before running media generation.")
    return project_id


def get_location() -> str:
    return os.getenv("GOOGLE_CLOUD_LOCATION", "us-central1")


def get_impersonated_service_account() -> str | None:
    return os.getenv("GOOGLE_IMPERSONATE_SERVICE_ACCOUNT")


def make_credentials():
    source_credentials, _ = google.auth.default(scopes=SCOPES)
    service_account = get_impersonated_service_account()
    if not service_account:
        return source_credentials
    return impersonated_credentials.Credentials(
        source_credentials=source_credentials,
        target_principal=service_account,
        target_scopes=SCOPES,
        lifetime=3600,
    )


def make_image_client() -> genai.Client:
    return genai.Client(
        vertexai=True,
        project=get_project_id(),
        location=get_location(),
        credentials=make_credentials(),
    )


def make_tts_client() -> texttospeech.TextToSpeechClient:
    return texttospeech.TextToSpeechClient(credentials=make_credentials())


def ensure_dirs() -> None:
    IMAGE_OUT_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)


def save_wave(path: Path, pcm_data: bytes, channels: int = 1, rate: int = 24000, sample_width: int = 2) -> None:
    with wave.open(str(path), "wb") as wav_file:
        wav_file.setnchannels(channels)
        wav_file.setsampwidth(sample_width)
        wav_file.setframerate(rate)
        wav_file.writeframes(pcm_data)


def generate_images(client: genai.Client) -> list[Path]:
    payload = load_json(IMAGE_PROMPTS_PATH)
    outputs: list[Path] = []

    for asset in payload["assets"]:
      response = client.models.generate_images(
          model=payload["model"],
          prompt=asset["prompt"],
          config=types.GenerateImagesConfig(
              number_of_images=1,
              output_mime_type="image/png",
              person_generation="ALLOW_ALL",
              aspect_ratio=asset["aspect_ratio"],
              image_size="1K",
              enhance_prompt=False,
          ),
      )
      if not response.generated_images:
          raise RuntimeError(f"No image generated for {asset['filename']}")
      out_path = IMAGE_OUT_DIR / asset["filename"]
      response.generated_images[0].image.save(out_path)
      outputs.append(out_path)
      print(f"generated image: {out_path}")

    return outputs


def generate_multi_speaker_audio(client: genai.Client, asset: dict) -> Path:
    turns = []
    for raw_line in asset["script"].splitlines():
        if ":" not in raw_line:
            continue
        speaker, text = raw_line.split(":", 1)
        turns.append({"speaker": speaker.strip(), "text": text.strip()})

    response = client.synthesize_speech(
        input=texttospeech.SynthesisInput(
            multi_speaker_markup=texttospeech.MultiSpeakerMarkup(turns=turns),
            prompt=asset["prompt"],
        ),
        voice=texttospeech.VoiceSelectionParams(
            language_code=asset.get("language_code", "en-US"),
            model_name=asset["model"],
            multi_speaker_voice_config=texttospeech.MultiSpeakerVoiceConfig(
                speaker_voice_configs=[
                    {
                        "speaker_alias": speaker["name"],
                        "speaker_id": speaker["voice"],
                    }
                    for speaker in asset["speakers"]
                ]
            ),
        ),
        audio_config=texttospeech.AudioConfig(
            audio_encoding=texttospeech.AudioEncoding.LINEAR16,
            sample_rate_hertz=24000,
        ),
    )
    out_path = AUDIO_OUT_DIR / asset["filename"]
    out_path.write_bytes(response.audio_content)
    print(f"generated audio: {out_path}")
    return out_path


def generate_single_speaker_audio(client: texttospeech.TextToSpeechClient, asset: dict) -> Path:
    response = client.synthesize_speech(
        input=texttospeech.SynthesisInput(
            text=asset["script"],
            prompt=asset["prompt"],
        ),
        voice=texttospeech.VoiceSelectionParams(
            language_code=asset.get("language_code", "en-US"),
            name=asset["voice"],
            model_name=asset["model"],
        ),
        audio_config=texttospeech.AudioConfig(
            audio_encoding=texttospeech.AudioEncoding.LINEAR16,
            sample_rate_hertz=24000,
        ),
    )
    out_path = AUDIO_OUT_DIR / asset["filename"]
    out_path.write_bytes(response.audio_content)
    print(f"generated audio: {out_path}")
    return out_path


def generate_audio(client: texttospeech.TextToSpeechClient) -> list[Path]:
    payload = load_json(TTS_PROMPTS_PATH)
    outputs: list[Path] = []

    for asset in payload["assets"]:
        if asset["mode"] == "multi_speaker":
            outputs.append(generate_multi_speaker_audio(client, asset))
        else:
            outputs.append(generate_single_speaker_audio(client, asset))

    return outputs


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate ESL lesson media with Vertex AI.")
    parser.add_argument("--images-only", action="store_true", help="Generate only image assets.")
    parser.add_argument("--audio-only", action="store_true", help="Generate only audio assets.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    ensure_dirs()
    if not args.audio_only:
        image_client = make_image_client()
        generate_images(image_client)
    if not args.images_only:
        tts_client = make_tts_client()
        generate_audio(tts_client)


if __name__ == "__main__":
    main()
