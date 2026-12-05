# Deploy RepTrack Pro on Render

Push the contents of this package to the root of a Git repository that your Render account can access. The package includes the compiled frontend in `dist/`. In the Render Dashboard choose **New → Blueprint** and select that repository. Review the proposed resources, then deploy.

The Blueprint creates a single FastAPI service that serves both the website and API. Render supplies the database connection to the service. The free PostgreSQL database expires 30 days after creation. Switch to a paid database if you need to keep hosted account records beyond the trial.

Once the service is live, open the Render service URL. Its `/api/health` endpoint should return `{"ok":true,"coach":false}` before Gemini is configured. If desired, add `GEMINI_API_KEY` as a secret environment variable on the web service. Use a fresh hosted database. This package excludes local account data and credentials.
