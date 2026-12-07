import tkinter as tk
from tkinter import ttk, messagebox
import requests
from requests.auth import HTTPBasicAuth

API_URL = "http://localhost:8080/api/translator/translate"
AUTH = HTTPBasicAuth("admin", "darija123")


def translate_text():
    text = input_box.get("1.0", tk.END).strip()
    source_lang = lang_var.get()

    if not text:
        messagebox.showwarning("Input Required", "Please enter text to translate.")
        return

    translate_btn.config(state=tk.DISABLED, text="Translating...")
    output_box.config(state=tk.NORMAL)
    output_box.delete("1.0", tk.END)
    root.update_idletasks()

    try:
        response = requests.post(
            API_URL,
            json={"text": text, "sourceLang": source_lang},
            auth=AUTH,
            timeout=30
        )
        try:
            data = response.json()
        except ValueError:
            data = {}

        if response.status_code == 200:
            output_box.insert(tk.END, data.get("translatedText", ""))
        elif response.status_code == 401:
            output_box.insert(tk.END, "Error (401): wrong username or password")
        else:
            output_box.insert(tk.END, f"Error ({response.status_code}): {data.get('error', response.text)}")
    except Exception as e:
        output_box.insert(tk.END, f"Connection error: {e}")
    finally:
        output_box.config(state=tk.DISABLED)
        translate_btn.config(state=tk.NORMAL, text="Translate to Darija")


# Main Window Setup
root = tk.Tk()
root.title("Darija Translator - Python Client")
root.geometry("500x430")
root.configure(padx=20, pady=20)

title_label = tk.Label(root, text="Moroccan Darija Translator", font=("Segoe UI", 15, "bold"), fg="#006233")
title_label.pack(anchor="w", pady=(0, 10))

# Language Selector
lang_frame = tk.Frame(root)
lang_frame.pack(fill="x", pady=(0, 10))
tk.Label(lang_frame, text="Source Language:", font=("Segoe UI", 10, "bold")).pack(side="left")

lang_var = tk.StringVar(value="English")
lang_combo = ttk.Combobox(
    lang_frame,
    textvariable=lang_var,
    values=["English", "French", "Spanish", "Standard Arabic"],
    state="readonly",
    width=20
)
lang_combo.pack(side="left", padx=(10, 0))

# Input Text
tk.Label(root, text="Text to Translate:", font=("Segoe UI", 10, "bold")).pack(anchor="w")
input_box = tk.Text(root, height=5, font=("Segoe UI", 11), wrap="word")
input_box.pack(fill="x", pady=(4, 12))

# Translate Button
translate_btn = tk.Button(
    root,
    text="Translate to Darija",
    command=translate_text,
    bg="#006233",
    fg="white",
    font=("Segoe UI", 11, "bold"),
    pady=6,
    cursor="hand2"
)
translate_btn.pack(fill="x", pady=(0, 12))

# Output Text
tk.Label(root, text="Darija Translation:", font=("Segoe UI", 10, "bold")).pack(anchor="w")
output_box = tk.Text(root, height=5, font=("Segoe UI", 11), wrap="word", bg="#f4f6f9", state=tk.DISABLED)
output_box.pack(fill="x", pady=(4, 0))

root.mainloop()