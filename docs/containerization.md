# FinSight AI - Containerization

## Overview

FinSight AI uses Docker Compose to manage application and infrastructure services.

## Services

| Service | Technology | Host Port |
|---------|------------|-----------|
| Frontend | React / Nginx | 8081 |
| Core Backend | Java / Spring Boot | 8082 |
| AI Backend | Python / FastAPI | 8001 |
| Database | PostgreSQL | 5432 |
| Cache | Redis | 6379 |
| DB Management | pgAdmin | 5050 |

## Configuration

- docker-compose.yml: Infrastructure
- docker-compose.app.yml: Application services
- .dockerignore: Build context exclusions
- .env: Local environment configuration

## Automation Commands

| Script | Purpose |
|--------|---------|
| scripts/start-containers.ps1 | Start complete stack |
| scripts/stop-containers.ps1 | Safely stop containers |
| scripts/test-containers.ps1 | Execute smoke tests |
| scripts/logs-containers.ps1 | View application logs |

## Health Endpoints

- Frontend: http://localhost:8081/health
- Core: http://localhost:8082/actuator/health
- AI: http://localhost:8001/api/v1/health

## Networking

All Compose services use the finsight-ai_default Docker network.

Spring Boot connects to PostgreSQL using the postgres service hostname.

## Security

- Multi-stage Docker builds
- Non-root Java and Python runtime users
- Environment-based database configuration
- Localhost-only exposed ports
- Sensitive files excluded from Docker builds

Never commit actual credentials or environment secrets.

## Validation Results

- Three application Docker images built successfully.
- Application health endpoints verified.
- PostgreSQL connectivity and Flyway migrations validated.
- Stop and restart lifecycle verified.
- Playwright smoke tests: 3 passed, 0 failed.

## Pending Improvements

- Frontend-to-backend API routing
- Container vulnerability scanning
- Base image digest pinning
- Business workflow automation
- Cloud deployment and CD pipeline

## Related Issue

GitHub Feature #7 - Application Containerization
