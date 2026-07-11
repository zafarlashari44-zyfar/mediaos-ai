import argparse
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline


def generate_voice(
    text: str,
    output_path: Path,
    voice: str,
    speed: float,
) -> None:
    if not text.strip():
        raise ValueError("Voiceover text cannot be empty.")

    output_path.parent.mkdir(parents=True, exist_ok=True)

    pipeline = KPipeline(lang_code="a")

    audio_parts = []

    for _, _, audio in pipeline(
        text.strip(),
        voice=voice,
        speed=speed,
    ):
        audio_parts.append(np.asarray(audio))

    if not audio_parts:
        raise RuntimeError("Kokoro returned no audio.")

    final_audio = np.concatenate(audio_parts)

    sf.write(
        output_path,
        final_audio,
        24000,
    )

    print(str(output_path.resolve()))


def main() -> None:
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--text",
        required=True,
        help="Text to convert into speech.",
    )

    parser.add_argument(
        "--output",
        required=True,
        help="Output WAV file path.",
    )

    parser.add_argument(
        "--voice",
        default="af_heart",
        help="Kokoro voice name.",
    )

    parser.add_argument(
        "--speed",
        type=float,
        default=1.0,
        help="Speech speed.",
    )

    args = parser.parse_args()

    generate_voice(
        text=args.text,
        output_path=Path(args.output),
        voice=args.voice,
        speed=args.speed,
    )


if __name__ == "__main__":
    main()