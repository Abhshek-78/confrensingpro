# Live Voice Translation API

Real-time pipeline for a video calling app: **mic audio → Whisper (speech-to-text) →
DeepL (translation) → edge-tts (text-to-speech) → translated audio**.

This runs as a *side-channel* service next to your existing Zoom-clone WebRTC/signaling
stack. It doesn't touch your video/audio peer connections — each client just also opens
one WebSocket to this API, sends short chunks of the local mic, and receives back
translated speech for the language it wants to hear.

## How it fits into your Zoom clone

```
Participant A (speaks Hindi)                    Participant B (wants English)
      |                                                  |
      | mic chunk (webm/opus, ~3-5s) -----> WebSocket --------> transcribe (Whisper)
      |                                          |                translate (DeepL: HI->EN)
      |                                          |                synthesize (edge-tts)
      |                                          |
      |                                          '--> translated audio (mp3) -----> B plays it
```

- Your existing WebRTC connection keeps carrying the *raw* audio/video, untouched.
- This API is purely for the *translated* audio layer — play it as an extra audio track,
  or use the transcript/translation text fields for live captions.
- One STT call per speaker chunk; translation + TTS are cached per target language per
  chunk, so a call with 5 Spanish listeners only translates/synthesizes once for Spanish.

## Setup

```bash
cd languageconverter
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# ffmpeg is required by pydub for audio format conversion
# macOS: brew install ffmpeg | Ubuntu: sudo apt install ffmpeg

cp .env.example .env
# edit .env and set DEEPL_API_KEY (https://www.deepl.com/pro-api)

uvicorn main:app --host 0.0.0.0 --port 8000
```

Open `client_example.html` in two browser tabs (as two different `user` IDs, same
`room`) to try it. Enter the translation server's HTTP(S) origin in the demo before
connecting.

## REST endpoints (for testing outside the live flow)

| Endpoint | Purpose |
|---|---|
| `POST /api/transcribe` | audio file -> `{text, detected_language}` |
| `POST /api/translate` | `{text, target_lang, source_lang?}` -> translated text |
| `POST /api/tts` | `{text, lang}` -> mp3 audio stream |
| `POST /api/pipeline` | audio file + `target_lang` -> transcript + translation + base64 mp3 (full chain, one call) |
| `GET /api/voices` | list of default TTS voices per language code |
| `GET /health` | health check |

## WebSocket API (the live-call integration point)

**Connect:** `ws://your-server:8000/ws/{room_id}/{user_id}?lang={TARGET_LANG}`

- `room_id` — your existing call/room ID
- `user_id` — the participant's ID
- `lang` — the language *this* participant wants to receive translated speech in (DeepL code, e.g. `ES`, `FR`, `EN-US`, `HI`, `JA`)

**Client sends:**
- Binary frames: raw audio chunks of the local mic (webm/opus straight from
  `MediaRecorder` is fine — ~2-5 second chunks work best; shorter = lower latency,
  longer = better transcription accuracy).
- Optional text frame to change language mid-call:
  `{"type": "set_lang", "lang": "FR"}`

**Server sends (to every *other* participant in the room):**
1. A text frame:
   ```json
   {
     "type": "translated_speech",
     "speaker_id": "user-1",
     "source_text": "original transcribed text",
     "detected_language": "hi",
     "translated_text": "translated text",
     "target_lang": "EN-US",
     "timestamp": 1732300000.12
   }
   ```
2. Immediately followed by a binary frame: the mp3 audio of that translation.

Use the text frame for live captions/subtitles, and play the binary frame's audio as
the translated voice (or ignore the audio and just show captions, if you only want
subtitles).

## Repository status

This repository currently contains the requirements, environment template, and
client demo, but not the FastAPI application referenced by the setup commands.
The translation API cannot be deployed until its server implementation is added.

## Tuning notes

- **Chunk length**: 3-5s balances latency vs. Whisper accuracy. Add client-side voice
  activity detection (VAD) to send chunks on pauses instead of a fixed timer, for
  better results.
- **Model size**: `WHISPER_MODEL_SIZE=small` is a good CPU default. Use `medium` or
  `large-v3` with `WHISPER_DEVICE=cuda` on a GPU box for better accuracy at scale.
- **Voices**: `DEFAULT_VOICES` in `main.py` maps language codes to edge-tts voices —
  add/change entries, or swap `synthesize_speech()` for a paid TTS engine
  (ElevenLabs, Azure, Google) if you need higher-quality or cloned voices.
- **Scaling**: this demo keeps whisper/DeepL/tts calls in-process. For production,
  put chunk-processing behind a queue (e.g. Redis + workers) so one slow transcription
  doesn't block the event loop for other rooms.
- **Costs**: DeepL and Whisper (if you switch to OpenAI's hosted Whisper API instead of
  local faster-whisper) are billed per character/minute — keep an eye on usage in a
  live multi-party call, since it's O(speakers × distinct target languages).
