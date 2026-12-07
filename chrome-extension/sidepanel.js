const API_URL = "http://localhost:8080/api/translator/translate";
const AUTH_HEADER = "Basic " + btoa("admin:darija123");

const sourceLangEl = document.getElementById("sourceLang");
const inputTextEl = document.getElementById("inputText");
const translateBtn = document.getElementById("translateBtn");
const resultBox = document.getElementById("resultBox");
const statusEl = document.getElementById("status");

async function translateText() {
  const text = inputTextEl.value.trim();
  const sourceLang = sourceLangEl.value;

  if (!text) {
    statusEl.textContent = "Please enter or highlight some text first.";
    return;
  }

  translateBtn.disabled = true;
  statusEl.textContent = "Translating...";
  resultBox.textContent = "";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": AUTH_HEADER
      },
      body: JSON.stringify({ text, sourceLang })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        response.status === 401
          ? "Wrong username or password"
          : data.error || "Server error: " + response.status
      );
    }

    resultBox.textContent = data.translatedText;
    statusEl.textContent = "Done!";
  } catch (err) {
    resultBox.textContent = "Error: " + err.message;
    statusEl.textContent = "Failed. Make sure your Spring Boot server is running.";
  } finally {
    translateBtn.disabled = false;
  }
}

translateBtn.addEventListener("click", translateText);

// Load any text that was already selected before the side panel opened
chrome.storage.local.get(["selectedText", "autoTranslate"], (data) => {
  if (data.selectedText) {
    inputTextEl.value = data.selectedText;
    if (data.autoTranslate) {
      translateText();
      chrome.storage.local.set({ autoTranslate: false });
    }
  }
});

// Listen for live text selection changes while the side panel is already open
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;

  if (changes.selectedText) {
    inputTextEl.value = changes.selectedText.newValue;
  }

  // autoTranslate is checked on its own: content.js may already have stored the same
  // text on mouse-up, so "selectedText" is not reported as changed when the user
  // picks the context-menu item, but "autoTranslate" is.
  if (changes.autoTranslate && changes.autoTranslate.newValue === true) {
    chrome.storage.local.get("selectedText", (data) => {
      if (data.selectedText) inputTextEl.value = data.selectedText;
      translateText();
      chrome.storage.local.set({ autoTranslate: false });
    });
  }
});