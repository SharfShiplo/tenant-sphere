# Deployment

## Local Development
1. `docker-compose -f docker-compose.dev.yml up -d`
2. Copy `docs/env.sample` to `.env.development` and fill secrets.
3. `npm ci`
4. `npm run prisma:migrate`
5. `npm run dev`

## Production
- Build Docker image: `docker build -t saas-backend .`
- Provide `.env.production` with required secrets.
- Run migrations: `npm run prisma:deploy`
- Start: `npm run start`

## Environments
- `NODE_ENV=development|staging|production`
- `.env.{environment}` overrides `.env`
