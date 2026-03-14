# LLM Prompt Router (Groq, Node.js)

Two-stage intent router using Groq: classify intent, route to expert persona, log every request, and provide a CLI plus batch runner.

## Setup
1) Install dependencies: `npm install`
2) Copy .env example: `cp .env.example .env` (or create manually)
3) Set `GROQ_API_KEY` in `.env`; optionally adjust models, confidence threshold, and log path.

## Run
- Single message: `node src/cli.js "your message"`
- Batch test set (15+ prompts): `npm run batch`

## Files
- `src/config.js` – env loading and defaults
- `src/intents.js` – canonical intent labels
- `src/prompts.js` – classifier + persona + clarification prompts
- `src/llmClient.js` – Groq wrapper with timeout and text extraction
- `src/classifier.js` – `classifyIntent` with JSON-safe parsing and low-confidence gating
- `src/router.js` – intent-based routing and clarification branch
- `src/logger.js` – JSONL append to `route_log.jsonl`
- `src/service.js` – orchestrates classify → respond → log
- `src/cli.js` – CLI entrypoint
- `scripts/runBatch.js` – runs test corpus in `tests/messages.json`

## Requirements coverage
1) Persona prompts: defined in `src/prompts.js` keyed by intent labels; four distinct experts + clarification template.
2) `classifyIntent`: calls Groq with classifier prompt, parses JSON, and enforces schema/fallback.
3) `routeAndRespond`: maps intent to persona prompt; uses generator model for final text.
4) Unclear handling: returns guided clarification question instead of routing.
5) Logging: every request appended to `route_log.jsonl` with intent, confidence, user message, and final response.
6) Malformed classifier output: parsed with try/catch; fallback to `{ intent: "unclear", confidence: 0.0 }`.

## Notes
- Models default to `llama-3.1-8b-instant` for classification and `llama-3.3-70b-versatile` for generation; fallback model env vars are supported.
- Confidence threshold defaults to 0.7; lower scores are coerced to `unclear` while preserving the numeric value for logs.
- Logs are newline-delimited JSON for easy parsing or audit.
