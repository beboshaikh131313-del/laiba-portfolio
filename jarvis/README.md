# Jarvis — Voice Assistant for Windows

A simple voice assistant that listens for commands and controls your PC:
opens apps, folders, websites, runs web searches, tells time/date.

## 1. Install Python
If you don't already have it: https://www.python.org/downloads/ (check
"Add Python to PATH" during install).

## 2. Install dependencies
Open Command Prompt / PowerShell and run:

```
pip install SpeechRecognition pyttsx3 pyaudio pywin32
```

If `pyaudio` fails to install (common on Windows), run instead:

```
pip install pipwin
pipwin install pyaudio
```

## 3. Run it

```
python jarvis.py
```

You'll hear "Jarvis is online." It's now listening.

## 4. Talk to it

Say the wake word **"jarvis"** followed by a command:

- "jarvis open notepad"
- "jarvis open chrome"
- "jarvis open folder downloads"
- "jarvis go to youtube.com"
- "jarvis search for best pizza in Mumbai"
- "jarvis what time is it"
- "jarvis what's today's date"
- "jarvis stop" — shuts Jarvis down

## 5. Customize

Open `jarvis.py` and edit:

- **`APPS`** dict — add any program you want it to open. The value is
  either an `.exe` on your system PATH (like `notepad.exe`) or a full
  path (like `"C:\\Program Files\\Spotify\\Spotify.exe"`).
- **`FOLDERS`** dict — add shortcuts to folders you use often.
- **`handle_command()`** — add new phrases/behaviors. Each `if` block
  checks for a pattern in what you said and does something.

## Notes & limits

- Speech recognition uses Google's free web API, so it needs an internet
  connection (but doesn't send audio anywhere except for transcription).
- It only opens things — it won't delete files, shut down your PC, or
  change system settings, by design, so you don't get surprised by a
  misheard command.
- Not on PATH? If `open spotify` doesn't work, add the full `.exe` path
  to `APPS`.
