from pathlib import Path

import soundfile as sf
from kokoro import KPipeline


def main() -> None:
    output_dir = Path("voice-engine/output")
    output_dir.mkdir(parents=True, exist_ok=True)

    pipeline = KPipeline(lang_code="a")

    text = (
        "Welcome to MediaOS AI. "
        "This voiceover was generated locally without a paid API."
    )

    audio_chunks = []

    generator = pipeline(
        text,
        voice="af_heart",
        speed=1.0,
    )

    for _, _, audio in generator:
        audio_chunks.extend(audio)

    output_path = output_dir / "test-voice.wav"

    sf.write(
        output_path,
        audio_chunks,
        24000,
    )

    print(f"Voiceover created: {output_path.resolve()}")


if __name__ == "__main__":
    main()