import argparse
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline


ALLOWED_VOICES = {
    "af_heart",
    "af_bella",
    "af_nicole",
    "am_adam",
    "am_michael",
}

MAX_TEXT_LENGTH = 10_000
MIN_SPEED = 0.8
MAX_SPEED = 1.2
SAMPLE_RATE = 24_000


def generate_voice(
    input_path: Path,
    output_path: Path,
    voice: str,
    speed: float,
) -> None:
    if not input_path.is_file():
        raise FileNotFoundError("Voiceover input file was not found.")

    if input_path.suffix.lower() != ".txt":
        raise ValueError("Voiceover input must be a TXT file.")

    if output_path.suffix.lower() != ".wav":
        raise ValueError("Voiceover output must be a WAV file.")

    if voice not in ALLOWED_VOICES:
        raise ValueError("Unsupported Kokoro voice.")

    if not MIN_SPEED <= speed <= MAX_SPEED:
        raise ValueError(
            f"Voice speed must be between {MIN_SPEED} and {MAX_SPEED}."
        )

    text = input_path.read_text(encoding="utf-8").strip()

    if not text:
        raise ValueError("Voiceover text cannot be empty.")

    if len(text) > MAX_TEXT_LENGTH:
        raise ValueError(
            f"Voiceover text cannot exceed {MAX_TEXT_LENGTH} characters."
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)

    pipeline = KPipeline(lang_code="a")
    audio_parts: list[np.ndarray] = []

    for _, _, audio in pipeline(
        text,
        voice=voice,
        speed=speed,
    ):
        chunk = np.asarray(audio, dtype=np.float32)

        if chunk.size > 0:
            audio_parts.append(chunk)

    if not audio_parts:
        raise RuntimeError("Kokoro returned no audio.")

    final_audio = np.concatenate(audio_parts)

    if final_audio.size == 0:
        raise RuntimeError("Generated voiceover is empty.")

    sf.write(
        output_path,
        final_audio,
        SAMPLE_RATE,
        subtype="PCM_16",
    )

    if not output_path.is_file() or output_path.stat().st_size == 0:
        raise RuntimeError("Voiceover file was not created correctly.")

    print(str(output_path.resolve()))


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate a Kokoro WAV voiceover securely."
    )

    parser.add_argument(
        "--input-file",
        required=True,
        help="UTF-8 TXT file containing the narration.",
    )

    parser.add_argument(
        "--output",
        required=True,
        help="Destination WAV file.",
    )

    parser.add_argument(
        "--voice",
        default="af_heart",
        choices=sorted(ALLOWED_VOICES),
        help="Allowed Kokoro voice.",
    )

    parser.add_argument(
        "--speed",
        type=float,
        default=1.0,
        help="Speech speed between 0.8 and 1.2.",
    )

    args = parser.parse_args()

    generate_voice(
        input_path=Path(args.input_file).resolve(),
        output_path=Path(args.output).resolve(),
        voice=args.voice,
        speed=args.speed,
    )


if __name__ == "__main__":
    main()