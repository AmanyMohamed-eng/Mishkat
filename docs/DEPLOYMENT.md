# Deployment Guide

## 1. Environments
Maintain separate development, staging, and production environments. Never use production secrets in local development.

## 2. Configuration
Frontend configuration should contain only public values such as the API base URL. Backend secrets belong in environment variables or a secrets manager.

Example backend variables (names are illustrative):
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/mishkat
JWT_ACCESS_SECRET=replace-with-a-long-random-secret
JWT_REFRESH_SECRET=replace-with-a-different-long-random-secret
CLIENT_ORIGIN=http://localhost:4200
```
Do not commit `.env` files. Commit a `.env.example` with placeholder values only.

## 3. Local Development
- Install a supported Node.js LTS version after confirming Angular CLI compatibility.
- Install frontend dependencies in `client/`.
- Install backend dependencies in `server/`.
- Start MongoDB locally or use a secured development database.
- Run frontend and backend as separate processes.
- Configure the frontend API base URL for the local backend.

Exact commands and version pins should be added after the project's actual Node.js, npm, Angular CLI, and package versions are confirmed.

## 4. Production
- Build Angular using the production configuration.
- Deploy the static frontend behind HTTPS.
- Deploy Express behind a reverse proxy or managed application platform.
- Use a managed MongoDB deployment with authentication, network restrictions, backups, and monitoring.
- Configure CORS with the exact production frontend origin.
- Store secrets in the hosting provider's secret manager.
- Set secure cookie/token policies according to the chosen authentication design.
- Enable structured logs, health checks, and error monitoring.

## 5. Database Operations
- Define repeatable seed/import scripts.
- Back up before content imports or schema changes.
- Validate import counts and sample records.
- Keep an import log with source, timestamp, version, and result.
- Test restore procedures periodically.

## 6. Release Checklist
- [ ] Environment variables configured.
- [ ] Secrets excluded from repository.
- [ ] HTTPS enabled.
- [ ] CORS allowlist verified.
- [ ] Admin login and RBAC tested.
- [ ] Public content and search smoke-tested.
- [ ] Qur'an text source and license verified.
- [ ] Hadith grading attribution rendered correctly.
- [ ] Database backup completed.
- [ ] Monitoring and error reporting enabled.
- [ ] Rollback plan documented.
