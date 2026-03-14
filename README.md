# SecureReview

AI-powered code security scanner. Paste code, identify vulnerabilities with Gemini 2.5, accept or reject line-by-line fixes, download the patched result.

## Features

- Scans for SQL injection, XSS, hardcoded secrets, path traversal, command injection, and more
- Line-by-line diff view — accept or reject each fix individually
- Inline code editor with fixes pre-applied
- Palantir-inspired dark UI
- Client-side rate limiting matching Gemini free tier (10 RPM / 250 RPD)
- API key stored in localStorage only, never in code or server

## Setup

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

### Option 1: Automatic (recommended)
Push to `main` — GitHub Actions builds and deploys automatically via `.github/workflows/deploy.yml`.

Enable Pages in your repo: **Settings → Pages → Source → GitHub Actions**

### Option 2: Manual
```bash
npm run deploy
```

## Configuration

If your repo is NOT named `secure-review`, update the base path in `vite.config.js`:

```js
const REPO_NAME = 'your-actual-repo-name'
```

Also update `homepage` in `package.json` to match your GitHub username.

## API Key

- Get a free Gemini API key at https://aistudio.google.com/app/apikey
- Enter it in the app — it's saved to localStorage in your browser
- It is never included in the code or sent anywhere except directly to Gemini

## Rate Limits (Gemini 2.5 Flash Free Tier)

| Limit | Value |
|-------|-------|
| Requests per minute | 10 |
| Requests per day | 250 |

The app enforces these client-side and shows live quota usage on the input screen.
