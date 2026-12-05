# RepTrack Pro

This download contains the React/Vite source, the compiled frontend in `dist/`, and the FastAPI backend. FastAPI serves the frontend and API from the same address. Accounts and journals use SQLite by default, with optional PostgreSQL.

## Run the packaged app

You need Python 3.11 or newer. On macOS, extract the ZIP and open **Start RepTrack Pro.command**. The first launch installs backend dependencies and needs internet access. Keep the Terminal window open while using the website. Press Control-C there to stop it.

You can also start it from a shell in the extracted `reptrack-pro` folder:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

On Windows, use `py -m venv .venv` and activate with `.venv\Scripts\Activate.ps1` in PowerShell.

Open http://127.0.0.1:8000/. For a backend-backed journal, choose **Start Your Journey**, then **Account access** and **Create account**. Save the recovery code securely. Reset uses that code. The demo and personal browser-only modes remain separate from accounts.

## Configuration

- SQLite stores account records in `data/reptrack.sqlite3`. To use PostgreSQL, set `DATABASE_URL` to a PostgreSQL connection URL before starting the server. Create the database first. The application creates its tables on startup.
- To enable live coaching, set `GEMINI_API_KEY` in the backend environment before starting the server. You can override `GEMINI_MODEL`. Never put the key in a Vite environment variable or browser code.
- The included build needs no JavaScript installation. To rebuild it, install the frontend dependencies with `pnpm install --ignore-scripts`, then run `pnpm run check` and `pnpm run build`.
