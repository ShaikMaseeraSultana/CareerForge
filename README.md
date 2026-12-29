# CareerForge – AI Placement Preparation Platform

A responsive placement-preparation MVP with a DSA tracker, aptitude quiz, interview checklist, browser persistence, and an optional FastAPI + SQLite backend.

## Run the frontend
Open `frontend/index.html` in a browser. No build tools are required.

## Run the backend
Python 3.10+ is recommended.

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

API docs: http://127.0.0.1:8000/docs

Endpoints: `GET /health`, `GET /tasks`, `POST /tasks`, `PATCH /tasks/{id}`, `DELETE /tasks/{id}`.

## Current scope
This is an MVP starter, not a production AI platform. Resume analysis and AI mock interviews are future integrations and are not falsely represented as implemented. Before production, add authentication, restrict CORS to your frontend domain, add tests, and connect the frontend to the API.
