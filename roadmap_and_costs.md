# Nexus - Roadmap Technique & Estimation de Coûts (1M MAU)

## Roadmap technique (12 mois) — Phases
### Phase 0 — Prototype & tests (0-1 mois)
- Répéter tests locaux, seed DB, QA UX.
- Ajouter auth simple (JWT), websocket pour commentaires (fait).
- Objectif: MVP local fonctionnel.

### Phase 1 — MVP public (1-3 mois)
- Auth complète (OAuth + email/phone verification).
- Stockage médias: S3 + signed uploads; pipeline de transcodage (FFmpeg) -> HLS.
- CDN (CloudFront / Cloudflare) pour distribution vidéo.
- Base de données: PostgreSQL + Redis (caching, rate-limits).
- Monitoring: Prometheus + Grafana, logs centralisés.
- Déploiement: Docker + Kubernetes (EKS/GKE) ou managed (Cloud Run).

### Phase 2 — Croissance & sécurité (3-6 mois)
- Moderation ML: vision, speech-to-text scanning, toxicity detection.
- Systèmes anti-abus / rate-limits / WAF.
- Tests de charge & optimisation (CDN cache, DB sharding).
- Monetisation: tips, abonnements, paiements.

### Phase 3 — Scale to 1M+ MAU (6-12 mois)
- Microservices, CQRS, event streaming (Kafka).
- Edge compute pour personnalisation (Cloudflare Workers).
- Optimisation coûts: spot instances, autoscaling policies.
- Équipe: SRE, sécurité, moderation, ML ops, infra.

## Estimation coûts pour ~1M MAU (approx)
> Les estimations varient selon l'usage média (durée vidéos, stockage). Hypothèses : 1M MAU, 100k daily active, 50k hours of video streamed per month.

### Infrastructure mensuelle approximative
- Stockage S3 (100 TB & versions): $2,000 - $4,000
- CDN egress (200 TB/mo): $8,000 - $15,000
- Transcodage (FFmpeg on-demand + lambda): $3,000 - $8,000
- Serveurs applicatifs / DB / Redis / Cache: $5,000 - $12,000
- Monitoring, logs, alerts: $1,000 - $3,000
- Moderation ML APIs (vision/speech): $2,000 - $6,000
- Misc (DNS, backups, security): $500 - $2,000

**Total mensuel estimé:** ~$22k - $50k / month

### Coûts de développement (one-time)
- MVP dev (3-6 mois small team): $80k - $200k
- Full product (scale, ML moderation, infra): $300k - $1M+

## Recommandations
- Commencer par un MVP restreint (géographie + features) pour valider rétention.
- Mettre la modération et la conformité en priorité.
- Utiliser services managés (RDS, S3, Cloud CDN) pour accélérer le time-to-market.

