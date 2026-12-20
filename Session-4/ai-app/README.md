# Coding Tutor Chat

An Express and EJS chat app that uses the Vercel AI SDK with Google Gemini. MongoDB stores conversations.

## Features

- A coding tutor system prompt guides responses.
- The latest 20 complete conversation turns are sent with each new question.
- A dropdown selects the Gemini model for each response.
- A browser cookie separates conversations between browsers.

## Requirements

- Node.js 24 or newer and npm
- A MongoDB connection string
- A Google Gemini API key with access to the selected models

## Run locally

1. Open a terminal in this folder.
2. Run `npm install` (in PowerShell, use `npm.cmd install` if script execution is blocked).
3. Copy `.env.example` to `.env` and fill in the variables listed below.
4. Run `npm run dev` or `npm.cmd run dev` in PowerShell.
5. Open http://localhost:3000.

## Environment variables

- `MONGO_URI` — MongoDB connection string
- `GOOGLE_GENERATIVE_AI_API_KEY` — Google Gemini API key
- `PORT` — optional local server port, defaults to 3000

Keep `.env` private. The app uses the Google provider directly, so no AI Gateway key is required.

## Tests

Run `npm test` or `npm.cmd test` in PowerShell. These tests cover model validation and message construction without calling Gemini or MongoDB.

## Conversation storage

The browser receives a random HTTP-only cookie that identifies its conversation. Clearing cookies starts a new conversation. Existing records without a chat ID are retained in MongoDB and are not shown to new browsers. This demo does not include user accounts or access management.
