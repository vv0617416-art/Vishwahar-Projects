# DocuMind — Frontend (React + Vite)

Frontend for the Document Intelligence & Knowledge Management SaaS (FastAPI backend).

**Stack:** React 18, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Recharts, Sonner, lucide-react.

## Run

```bash
# 1) backend (in /backend)
uvicorn app.main:app --reload          # http://127.0.0.1:8000

# 2) frontend (in /frontend)
npm install
npm run dev                            # http://localhost:5173
```

In development the browser calls `/api/*` and the Vite dev server proxies it to the backend
(`VITE_PROXY_TARGET`, default `http://127.0.0.1:8000`), so **no CORS setup is needed**.

For a production build set `VITE_API_URL=https://your-api-host` in `.env`, run `npm run build`, and add CORS to the backend
(your `main.py` currently has no CORS middleware):

```python
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(CORSMiddleware, allow_origins=["https://your-frontend"],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
```

## Pages → backend endpoints

| Page | Endpoints used |
|---|---|
| Login / Register | `POST /auth/login`, `POST /auth/register`, `GET /auth/me` |
| Dashboard | `GET /dashboard/analytics` |
| Documents (grid/table, upload) | `GET /documents`, `POST /documents/upload?workspace_id=`, `PATCH /documents/{id}`, `PATCH /documents/{id}/archive`, `DELETE /documents/{id}`, `POST /documents/{id}/retry` |
| Document viewer | `GET /documents/{id}`, `GET /documents/{id}/history` |
| Search | `GET /search` (q, workspace_id, collection_id, document_id, uploaded_from/to) |
| AI Chat | `POST /chat/sessions`, `POST /chat/sessions/{id}/messages`, `GET /chat/sessions/{id}/messages` |
| Collections | `/workspaces/{id}/collections` (+ `/documents`) |
| Members | `/workspaces/{id}/members`, `/workspaces/{id}/invitations` |
| Workspaces | `GET/POST /workspaces`, `POST /workspaces/invitations/accept` |
| Notifications | `GET /notifications`, `PATCH /notifications/{id}/read` |
| Admin → Users | `GET /users`, `POST /users` (admin only) |

## Notes on backend gaps (handled in the UI)

- **Chat history list / citations on history:** there is no "list sessions" endpoint and stored messages carry no citations, so the
  session list and per-answer citations are cached in `localStorage` per user. Messages themselves always load from the API.
- **Recently accessed:** no endpoint exists, so it is tracked per user in `localStorage`.
- **Search pagination / sorting:** `/search` returns a plain list (no total) so it uses Prev/Next; library sorting applies to the current page.
- **Semantic search:** the backend only implements keyword search, so the UI exposes keyword search only.
- **Logout:** JWT is stateless; logout discards the token client-side.
- Management buttons (upload-owner actions, collections, members) are shown only to the workspace owner or a system admin, matching the backend
  rule; the backend remains the source of truth for authorisation.
