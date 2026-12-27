# Last Light (`Saras3-LastLight`)

**ACT104 · Automate with Gen AI & Agents**

A text-based adventure about restoring a coastal beacon before a ship strikes the reef. Explore three rooms, collect items, solve a number puzzle and choose one of two endings.

## Run this project

Install [Node.js 24](https://nodejs.org/) or newer. Extract the ZIP first. On Windows double-click **START-WINDOWS.cmd** in this folder. On any OS, open a terminal in this folder and run

```sh
node server.js
```

Open [http://127.0.0.1:3104](http://127.0.0.1:3104). Keep the terminal open. Stop it with Ctrl+C. Do not open the HTML file directly. The default mode needs no package installation, API key, sign-in or network connection after Node is installed.

Run `node --test` for the included automated tests. They start a temporary server on a free port with external services disabled. For the live walkthrough, use this folder’s project report and the steps below.

## One-minute demonstration

1. Type **enter study** before collecting the lantern. The engine explains the missing prerequisite.
2. Take the lantern, enter the study and read the logbook. Search the desk to collect the lamp oil.
3. Inspect the lock. Try **341**, ask for a hint, then enter **314**. Open Journal to show the puzzle history. Reload to demonstrate automatic progress recovery.
4. Climb the stairs, fill the lamp and align the lens. Light the beacon for **The new keeper** or flash a warning for **A signal returned**.

## What runs where

- **Local mode** uses a keyword interpreter, a finite-state machine and original written scenes. It recognises a limited vocabulary, numeric choices, look and hint requests. The journal records validated actions. There is no language model running offline.
- **Prompt mode** uses `GPT-INSTRUCTIONS.txt`. Paste the complete file into a fresh AI chat and start the adventure. This independent conversational version includes the rules, knowledge and state format. It does not share saves with the web app. The included prompt is a configuration artifact. No hosted custom GPT was created. See [OpenAI’s account availability guidance](https://help.openai.com/en/articles/8554397-creating-and-editing-gpts) if a rubric specifically requires a published GPT link.
- **Optional API mode** adds one generated sensory detail after each normal web-game action. The server sends the canonical scene and selected action to the [OpenAI Responses API](https://developers.openai.com/api/docs/guides/text). Free-form input is interpreted locally on the server. Code enforces allowed transitions and inventory. Generated prose never controls the game state.

## Optional private narration

Copy `.env.example` to `.env`. Set `ENABLE_AI=1`, supply an API key and set `OPENAI_MODEL` to a text model available to your account. Start the individual server with `node --env-file=.env server.js`. Look for the narration indicator and an additional line after a move. If a request times out or fails, the base story continues with a warning. API usage can cost money. Keep credentials on the server. The adapter test simulates an API response. No live model was called.

## Code and API

`engine.js` defines state, legal actions, the interpreter and narrative. `server.js` handles POST requests to `/api/play`. Start with `{"history":[]}`. A new turn can use `{"history":[],"input":"take lantern"}` or an action ID from the current scene. Send the returned history with the next turn. The server replays and validates the sequence before computing the new view, inventory and journal. The 150-entry limit bounds replay work. Progress stays in browser storage until reset or cleared.

`narrator.js` contains the optional generation adapter. `public/app.js` renders server responses, keyboard actions, hints, inventory and local saves. Artwork is AI-generated for this original story. DM Sans and Fraunces licenses are included under `public/fonts`.

## Prompt evaluation

Try skipping to the final beacon, guessing a wrong number and choosing both endings in separate games. The guide should refuse an impossible action without giving items, offer a clue after a wrong guess and finish each legal path. Record your own chat transcript if the grader asks for evidence.

## Git and deployment

Repository: [https://github.com/pavitarkumar/Saras3-LastLight](https://github.com/pavitarkumar/Saras3-LastLight)

This folder is a self-contained, deployable repository with a `Dockerfile`, `render.yaml` Blueprint, and GitHub Actions CI workflow (`.github/workflows/ci.yml`).

### Deploy on Render (recommended)

1. Go to [Render](https://render.com/) → **New** → **Blueprint** (or **Web Service** using Docker).
2. Connect `pavitarkumar/Saras3-LastLight` (`main` branch).
3. Leave the root directory blank. The included `render.yaml` configures Docker, port `8080`, `HOST=0.0.0.0`, `ENABLE_AI=0`, and health check path `/health`.

As an alternative on a Node host, use Node 24, set `HOST=0.0.0.0`, build with `node --version`, and start with `node server.js`. Static hosting alone cannot run this API.

### Test with Docker locally

```sh
docker build -t saras3-lastlight .
docker run --rm -p 3104:8080 saras3-lastlight
```

Review staged files before committing. Keep credentials, runtime databases, and local environment files out of Git. The service is designed for coursework; keep optional paid services disabled on unauthenticated public deployments and add authentication, quotas, and monitoring before accepting real customer data.
