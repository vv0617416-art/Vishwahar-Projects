# IoT Monitoring - Frontend (basic version)

React (Vite) + Tailwind CSS + React Router + Axios + Recharts + React Hook Form + Sonner.
Works with the FastAPI backend (same API calls as before).

## Run

```bash
npm install
cp .env.example .env     # set VITE_API_URL if backend is not on http://localhost:8000
npm run dev              # http://localhost:5173
```

Open the app on `localhost:5173` (backend CORS allows this origin).

## Pages

- Login
- Dashboard: KPI cards, live sensor chart (device / sensor / time range), device health pie chart, alert severity bar chart, recent alerts, overdue maintenance
- Devices: search, status/site filter, sort, pagination, register device (Admin)
- Device detail: latest values, sensor history charts, risk score, simulator, alert history, maintenance records, readings table
- Alerts: filters, search, sort, pagination, acknowledge / resolve; alert detail page with rule and status timeline
- Alert rules (Admin / Operator)
- Maintenance: create task, start / complete / cancel, work logs
- Notifications
- Users, Sites, Organizations (Admin only)

## Notes

- Live updates: WebSocket (`/ws/monitor`) plus a timer refresh (`VITE_POLL_SECONDS`).
- Simulated readings use an `event_id` starting with `sim-` and are labelled "Simulated".
- Risk score is rule-based (see "How the score is calculated" on the device page, code in `src/lib/utils.js`).
- Role-based navigation: Admin (all), Operator (alerts, maintenance, rules), Viewer (read only).
