# Darija Translator: LLM-powered RESTful Web Service

A RESTful web service that translates text into **Moroccan Arabic (Darija)** using a Large Language Model (Google Gemini). It is built with Spring Boot and Jersey (Jakarta RESTful Web Services), secured with HTTP Basic authentication, and consumed by a Chrome extension, a PHP web client, a Python desktop client and a React Native mobile app.

> **Course project:** Mini Project 2, LLM-powered RESTful Web Service
> **Instructor:** Pr. El Habib Nfaoui
> **Author:** *Mohamed Bel-fakih*
> **Demo video:** *https://youtu.be/-foM_znB6bY*

---

## Features
- `TranslatorResource.translate()` REST endpoint: text in, Darija translation out (Arabic script followed by a Latin transcription in parentheses).
- Selectable source language: English, French, Spanish, Standard Arabic.
- HTTP Basic authentication on every request (Jakarta REST `ContainerRequestFilter`), CORS enabled for the browser extension.
- **Chrome extension (Manifest V3):** text selected on a page is copied into the side panel automatically; right-click > *Translate "..." to Darija* opens the side panel (`chrome.sidePanel`) and translates immediately.
- **PHP, Python (Tkinter) and React Native clients**, all calling the same endpoint. The mobile app can also read the translation aloud.
- The Gemini API key is never stored in the repository: it comes from an environment variable.

## Architecture

![Class diagram](docs/class-diagram.png)

![Deployment diagram](docs/deployment-diagram.png)

```
Client (extension / PHP / Python / mobile)
        |
        |  HTTP POST + Basic Auth
        v
AuthenticationFilter (Jakarta REST filter)
        |
        v
Jersey: TranslatorResource
        |
        v
GeminiTranslationService
        |
        |  HTTPS + API key header
        v
Google Gemini API
```

| Class | Role |
|---|---|
| `TranslatorResource` | JAX-RS resource (`@Path("/translator")`), validates input, returns JSON |
| `GeminiTranslationService` | Builds the prompt, calls the Gemini API with `HttpClient`, extracts the translation |
| `TranslationRequest` / `TranslationResponse` | JSON request and response models |
| `JerseyConfig` | Registers the resource and the two filters with Jersey |
| `AuthenticationFilter` | Jakarta REST request filter: HTTP Basic authentication, returns 401 before the resource is called |
| `CorsFilter` | Jakarta REST response filter: adds the CORS headers for the browser extension |

## Technologies
- **Backend:** Java 21, Spring Boot 4.2, Jersey (Jakarta RESTful Web Services: resource + filters), Jackson, Maven
- **LLM:** Google Gemini (`gemini-3.5-flash-lite`)
- **Clients:** Chrome Extension MV3 (JavaScript), PHP (cURL), Python (Tkinter + requests), React Native (Expo, expo-speech)

## Project structure
```
backend/            Spring Boot Maven project (com.project.darijatranslator)
  src/main/java/.../config/     JerseyConfig
  src/main/java/.../filter/     AuthenticationFilter, CorsFilter
  src/main/java/.../model/      TranslationRequest, TranslationResponse
  src/main/java/.../resource/   TranslatorResource
  src/main/java/.../service/    GeminiTranslationService
  src/main/resources/application.properties
chrome-extension/   manifest.json, background.js, content.js, sidepanel.html/js
php-client/         index.php
python-client/      translator_client.py, requirements.txt
mobile-app/         App.js (Expo)
docs/               UML diagrams (PNG + PlantUML sources)
```

## Prerequisites
JDK 21, Maven 3.9+, Google Chrome, PHP 8+ with the `curl` extension, Python 3.9+ (Tkinter included), Node.js 18+, a free Gemini API key from https://aistudio.google.com/app/apikey

---

## 1. Run the backend
The API key is read from the `GEMINI_API_KEY` environment variable.

```bash
cd backend
export GEMINI_API_KEY=your_key        # PowerShell: $env:GEMINI_API_KEY="your_key"
mvn spring-boot:run
```
In IntelliJ: *Run > Edit Configurations > Environment variables* > `GEMINI_API_KEY=your_key`.

The server starts on `http://localhost:8080`. Default credentials: `admin` / `darija123` (defined in `AuthenticationFilter`). The Gemini model URL is set in `application.properties`.

## 2. API

`POST /api/translator/translate`

Headers:
```http
Content-Type: application/json
Authorization: Basic YWRtaW46ZGFyaWphMTIz
```
Request body:
```json
{ "text": "Hello, how are you?", "sourceLang": "English" }
```
Response:
```json
{
  "originalText": "Hello, how are you?",
  "translatedText": "...",
  "targetLanguage": "Moroccan Arabic (Darija)"
}
```

| Status | Meaning |
|---|---|
| 200 | Translation returned |
| 400 | `text` missing or blank |
| 401 | Missing or wrong credentials |
| 502 | The Gemini call failed (body: `{"error": "..."}`) |

## 3. Test the service

**cURL** (macOS/Linux):
```bash
curl -u admin:darija123 -X POST http://localhost:8080/api/translator/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"Good morning","sourceLang":"English"}'

# no credentials -> 401
curl -i -X POST http://localhost:8080/api/translator/translate
```
**Windows PowerShell:** use `curl.exe` and escape the quotes:
```powershell
curl.exe -u admin:darija123 -X POST http://localhost:8080/api/translator/translate -H "Content-Type: application/json" -d "{\"text\":\"Good morning\",\"sourceLang\":\"English\"}"
```
**Postman:** *POST* the URL above, *Authorization > Basic Auth* (`admin` / `darija123`), *Body > raw > JSON* with the request body.

## 4. Chrome extension
1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select `chrome-extension/`.
3. Select text on any page: it appears in the side panel automatically.
4. Right-click the selection > **Translate "..." to Darija**: the side panel opens and translates. The toolbar icon also toggles the panel.
5. After editing extension files, click the reload icon on `chrome://extensions`.

## 5. PHP client
```bash
cd php-client
php -S localhost:8000
```
Open http://localhost:8000 (the PHP `curl` extension must be enabled in `php.ini`).

## 6. Python client (Tkinter)
```bash
cd python-client
pip install -r requirements.txt
python translator_client.py
```

## 7. React Native app (Expo)
```bash
npx create-expo-app@latest darija-app --template blank
cd darija-app
npx expo install expo-speech
# replace App.js with mobile-app/App.js
npx expo start
```
Edit `API_URL` at the top of `App.js`: your PC's Wi-Fi IPv4 address for a real phone (same network, port 8080 allowed in the firewall) or `http://10.0.2.2:8080/api/translator/translate` for the Android emulator.

## Security
- **Authentication:** HTTP Basic implemented as a Jakarta RESTful Web Services `ContainerRequestFilter` (`AuthenticationFilter`). It reads the `Authorization` header, decodes the Base64 `username:password` and aborts the request with `401` if it is missing or wrong. The API is stateless (no cookies or sessions).
- **CORS:** `CorsFilter` adds the CORS headers (all origins) so the browser extension can call the API; preflight `OPTIONS` requests are let through without credentials.
- **Secrets:** the Gemini key is sent to Google in the `x-goog-api-key` header and comes only from an environment variable. Do not commit it.
- The demo credentials are hard-coded for the course project; use a real user store and HTTPS in production.

## Troubleshooting
| Problem | Likely cause / fix |
|---|---|
| `Could not resolve placeholder 'GEMINI_API_KEY'` at startup | The environment variable is not set for the run configuration |
| `401 Unauthorized` | Wrong username or password (`admin` / `darija123`) |
| `502` with a Gemini error message | Invalid API key, quota reached, or model name not available for your key |
| Extension shows "Failed" | The backend is not running on port 8080; reload the extension after code changes |
| Mobile app cannot connect | Wrong IP in `API_URL`, phone not on the same Wi-Fi, or firewall blocking port 8080 |
