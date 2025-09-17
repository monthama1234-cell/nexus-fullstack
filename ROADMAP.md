# Nexus Roadmap (Technical + Business)

## Phase 1: Prototype (0-3 months)
- Frontend React app (profiles, video upload, feed, comments with text + audio).
- Backend Express + SQLite + file uploads.
- WebSocket for realtime comments.
- Docker Compose for local dev.

## Phase 2: Beta Launch (3-6 months)
- Move storage to S3/Cloudflare R2, add FFmpeg pipeline for HLS adaptive streaming.
- Implement Auth (JWT + OAuth + email/phone verification).
- Add moderation pipeline (basic filters + manual admin dashboard).
- Scale DB to PostgreSQL + Prisma ORM.
- Deploy on Kubernetes (GCP/AWS).

## Phase 3: Global Rollout (6-12 months)
- Horizontal scaling of backend pods.
- CDN for videos worldwide.
- Add multi-language support (i18n).
- Payment/tipping for creators.
- Analytics + dashboards.

## Phase 4: Growth (12-24 months)
- Push notifications (web + mobile).
- Recommendation system (collaborative filtering + interest graph).
- Brand partnerships & ads.
- Compliance (GDPR, CCPA, COPPA if minors).

## Costs estimate (for ~1M Monthly Active Users)
- Infra: ~$40k-60k/month (CDN + storage + compute).
- Team: 6-10 engineers + 2 product + 2 ops + 2 moderation (~$120k/month salaries).
- Other (legal, marketing): variable.

