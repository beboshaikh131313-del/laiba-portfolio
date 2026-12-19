"""
JARVIS - Simple Voice-Controlled Desktop Assistant (Windows)
--------------------------------------------------------------
Listens for spoken commands and controls your PC: opens apps,
files/folders, websites, does web searches, tells time, etc.

SETUP (run once in a terminal):
    pip install SpeechRecognition pyttsx3 pyaudio pywin32

    Note: pyaudio can be tricky to install on Windows. If
    `pip install pyaudio` fails, try:
        pip install pipwin
        pipwin install pyaudio

RUN:
    python jarvis.py

HOW IT WORKS:
    - Say the wake phrase "jarvis" followed by your command,
      e.g. "jarvis open notepad" or "jarvis search python tutorials"
    - It keeps listening in a loop until you say "jarvis stop"
      or press Ctrl+C.

CUSTOMIZING:
    - Add new apps to the APPS dictionary below (name -> path or
      command Windows understands).
    - Add new command patterns in handle_command().
"""

import subprocess
import webbrowser
import datetime
import os
import sys
import time

import speech_recognition as sr
import pyttsx3

# -----------------------------------------------------------------
# CONFIG: add/edit apps you want Jarvis to be able to open.
# Value can be an .exe name that's on PATH, or a full path.
# -----------------------------------------------------------------
APPS = {
    "notepad": "notepad.exe",
    "calculator": "calc.exe",
    "paint": "mspaint.exe",
    "file explorer": "explorer.exe",
    "explorer": "explorer.exe",
    "chrome": "chrome.exe",
    "edge": "msedge.exe",
    "word": "winword.exe",
    "excel": "excel.exe",
    "powerpoint": "powerpnt.exe",
    "task manager": "taskmgr.exe",
    "control panel": "control.exe",
    "settings": "start ms-settings:",
    "cmd": "cmd.exe",
    "terminal": "wt.exe",
}

# Folders you might want quick access to
FOLDERS = {
    "downloads": os.path.join(os.path.expanduser("~"), "Downloads"),
    "documents": os.path.join(os.path.expanduser("~"), "Documents"),
    "desktop": os.path.join(os.path.expanduser("~"), "Desktop"),
    "pictures": os.path.join(os.path.expanduser("~"), "Pictures"),
}

WAKE_WORD = "jarvis"


class Jarvis:
    def __init__(self):
        self.recognizer = sr.Recognizer()
        self.tts = pyttsx3.init()
        self.tts.setProperty("rate", 175)
        self.running = True

    def speak(self, text):
        print(f"Jarvis: {text}")
        self.tts.say(text)
        self.tts.runAndWait()

    def listen(self):
        with sr.Microphone() as source:
            self.recognizer.adjust_for_ambient_noise(source, duration=0.5)
            print("Listening...")
            try:
                audio = self.recognizer.listen(source, timeout=6, phrase_time_limit=8)
            except sr.WaitTimeoutError:
                return ""
        try:
            text = self.recognizer.recognize_google(audio)
            print(f"You said: {text}")
            return text.lower()
        except sr.UnknownValueError:
            return ""
        except sr.RequestError:
            self.speak("I can't reach the speech recognition service right now.")
            return ""

    def open_app(self, name):
        name = name.strip().lower()
        if name in APPS:
            try:
                if APPS[name].startswith("start "):
                    os.system(APPS[name])
                else:
                    subprocess.Popen(APPS[name])
                self.speak(f"Opening {name}")
            except Exception as e:
                self.speak(f"I couldn't open {name}. {e}")
        else:
            # fall back: try treating it as a Windows Start-menu app name
            try:
                os.system(f'start "" "{name}"')
                self.speak(f"Trying to open {name}")
            except Exception:
                self.speak(f"I don't know how to open {name} yet. You can add it to the APPS list in jarvis.py.")

    def open_folder(self, name):
        name = name.strip().lower()
        if name in FOLDERS:
            os.startfile(FOLDERS[name])
            self.speak(f"Opening {name} folder")
        else:
            self.speak(f"I don't have a folder called {name} set up.")

    def open_website(self, url_or_name):
        url_or_name = url_or_name.strip()
        if not url_or_name.startswith("http"):
            url_or_name = "https://" + url_or_name.replace(" ", "")
        webbrowser.open(url_or_name)
        self.speak(f"Opening {url_or_name}")

    def web_search(self, query):
        query = query.strip()
        webbrowser.open(f"https://www.google.com/search?q={query.replace(' ', '+')}")
        self.speak(f"Searching for {query}")

    def tell_time(self):
        now = datetime.datetime.now().strftime("%I:%M %p")
        self.speak(f"It's {now}")

    def tell_date(self):
        today = datetime.datetime.now().strftime("%A, %B %d, %Y")
        self.speak(f"Today is {today}")

    def handle_command(self, command):
        command = command.strip()

        if not command:
            return

        if "stop" in command or "goodbye" in command or "shut down" in command:
            self.speak("Goodbye.")
            self.running = False
            return

        if command.startswith("open "):
            target = command[len("open "):].strip()
            if target.startswith("folder "):
                self.open_folder(target[len("folder "):])
            elif "." in target and " " not in target:
                # looks like a website, e.g. "open youtube.com"
                self.open_website(target)
            else:
                self.open_app(target)
            return

        if command.startswith("go to ") or command.startswith("visit "):
            site = command.split(" ", 2)[-1]
            self.open_website(site)
            return

        if command.startswith("search for ") or command.startswith("search "):
            query = command.replace("search for ", "").replace("search ", "", 1)
            self.web_search(query)
            return

        if "what time" in command or "current time" in command:
            self.tell_time()
            return

        if "what date" in command or "today's date" in command or "what day" in command:
            self.tell_date()
            return

        self.speak("Sorry, I don't know that command yet.")

    def run(self):
        self.speak("Jarvis is online. Say 'jarvis' followed by a command.")
        while self.running:
            heard = self.listen()
            if not heard:
                continue
            if WAKE_WORD in heard:
                # strip wake word, keep whatever comes after it
                command = heard.split(WAKE_WORD, 1)[1].strip()
                if not command:
                    self.speak("Yes?")
                    command = self.listen()
                self.handle_command(command)
            time.sleep(0.2)


if __name__ == "__main__":
    try:
        jarvis = Jarvis()
        jarvis.run()
    except KeyboardInterrupt:
        print("\nJarvis stopped.")
        sys.exit(0)
