Nexus - Fullstack Prototype
===========================

This repository is a *prototype scaffold* for the Nexus social app you requested.
It contains:
- frontend/ : Vite + React prototype front-end (uses the supplied App.jsx)
- backend/  : Express.js + SQLite prototype backend (basic endpoints for auth, posts, comments, and file upload)

IMPORTANT: This is a developer scaffold to help you run a local proof-of-concept quickly.
A production-grade deployment requires many additional components listed in the "Production Notes" in the frontend code:
- CDN + media transcoding, HLS, adaptive streaming
- Robust auth (OAuth, phone/email verification), rate limiting, anti-bot, WAF
- Moderation systems, content-safety ML, legal compliance (GDPR/CCPA), i18n, and horizontal scaling

How to run locally (development)
--------------------------------
1) Install Node.js (>=18) and npm.
2) From repository root:
   npm install
3) Two terminals:
   - Terminal A (backend): cd backend && npm install && npm run dev
   - Terminal B (frontend): cd frontend && npm install && npm run dev
4) Open http://localhost:5173 for the frontend; the backend listens on http://localhost:4000

Files of interest
-----------------
- frontend/src/App.jsx     : Main React app prototype (video upload, waveform, comments UI)
- backend/index.js        : Express server with /api routes for posts/comments/upload
- backend/db.sqlite       : Created when you run backend (if using the sqlite DB helper)

If you want, I can:
- Expand backend with full auth + websocket realtime comments
- Add Dockerfiles and deploy scripts (Kubernetes, Terraform)
- Implement HLS transcoding pipeline (FFmpeg + S3 + Lambda)
- Produce cost estimates for 1M MAU

