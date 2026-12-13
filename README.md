# OMSeek-NETWORKING AND RECRUITMENT PLATFORM

<p align="center">
  <strong>A career platform that brings job discovery, professional networking, and recruitment workflows together.</strong>
</p>

<p align="center">
  <em>Find opportunities. Build connections. Hire with context.</em>
</p>

---

OMSeek is a full-stack recruitment and professional-networking application built around candidates, recruiters, and companies. Candidates can create a professional presence, discover jobs, apply, and connect with people. Recruiters and company teams can publish opportunities, manage applicants, and coordinate interviews. A social feed, direct messaging, notifications, analytics, and optional Gemini-powered career assistance connect those workflows.

This repository contains the React frontend, Spring Boot API, PostgreSQL schema migrations, Docker deployment configuration, and an observability stack.

> **Note:** Google OAuth, SMTP email and Gemini AI need their own configuration. Test them before relying on them in production.

| Who it is for | What they can do |
|---|---|
| **Candidates** | Build a profile, find jobs, apply, track status, network |
| **Recruiters** | Review applications, update status, arrange interviews |
| **Companies** | Manage members and verification, publish jobs, post updates |
| **Admins** | Moderate posts and users, review company verification |

**Quick start:** `cp .env.example .env`, fill in the values, then `docker compose up -d --build` and open http://localhost:8082 ([full steps](#run-with-docker-compose)).

## Contents

- [What OMSeek does](#what-omseek-does)
- [Hiring journey](#hiring-journey)
- [Feature overview](#feature-overview)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Repository structure](#repository-structure)
- [Run with Docker Compose](#run-with-docker-compose)
- [Configuration](#configuration)
- [Local development](#local-development)
- [API and realtime communication](#api-and-realtime-communication)
- [Security and operational features](#security-and-operational-features)
- [Monitoring and logging](#monitoring-and-logging)
- [Backups](#backups)
- [CI/CD](#cicd)
- [Useful commands](#useful-commands)
- [Current implementation notes](#current-implementation-notes)

## What OMSeek does

OMSeek combines two connected experiences:

- **Career and professional networking:** candidate profiles, public profiles, connections, follows, posts, a feed, search, and messaging.
- **Recruitment management:** company and recruiter workspaces, job publishing, applications, applicant status tracking, and interview coordination.

The application has separate registration paths for candidates, recruiters, and companies. Authenticated areas are protected by the frontend route layer and the backend security configuration.

## Hiring journey

```mermaid
sequenceDiagram
    actor C as Candidate
    participant O as OMSeek
    actor R as Recruiter or company
    R->>O: Publish a job
    C->>O: Discover the job and apply
    O-->>R: Application available for review
    R->>O: Update application status
    R->>O: Arrange an interview
    C->>O: Track status and view interview
```

## Feature overview

Select a section to expand it.

<details>
<summary><strong>Candidate experience</strong></summary>

- Register and sign in as a candidate.
- Create and update a candidate profile.
- Maintain profile sections and reorder them.
- Publish a public profile using a profile slug.
- Discover and view public job listings.
- Apply for jobs and review submitted applications.
- Track application status and status history.
- View and manage interview information.
- Discover people and companies through search and networking features.
- Send and receive connection requests.
- Follow people and companies.
- Participate in the professional feed.
- Message other users and receive notifications.
- View candidate dashboard and profile-view analytics.

</details>

<details>
<summary><strong>Recruiter experience</strong></summary>

- Register with a recruiter account and maintain a recruiter profile.
- Access a recruiter dashboard and recruiter analytics.
- Work with company job listings and incoming applications.
- Review applications and update application statuses.
- Arrange interviews for applicants and update interview status.
- Use professional networking, posts, search, and messaging features.

</details>

<details>
<summary><strong>Company experience</strong></summary>

- Register a company account, including multipart registration data.
- Create and manage a company presence.
- View a public company page.
- Upload and manage company verification documents.
- Manage company members and approve membership requests.
- Publish, update, and remove job listings.
- Review applicants for company jobs and coordinate interviews.
- Publish company-related posts and expose a public company feed.
- Follow companies and view company followers.
- Access company dashboard and analytics.

</details>

<details>
<summary><strong>Jobs and applications</strong></summary>

- Public job listing and job-detail endpoints.
- Authenticated job creation, editing, and deletion.
- Company-specific job listings.
- Job applications and application withdrawal.
- Application status updates.
- Application status history.
- Interview creation and interview listing for applications.
- Separate interview management endpoints.

</details>

<details>
<summary><strong>Professional network and social feed</strong></summary>

- Search for users and companies.
- Send, accept, reject, cancel, and remove connection requests.
- View connections, pending requests, and connection suggestions.
- Follow and unfollow users and companies.
- Create, edit, and delete posts.
- Like and unlike posts.
- Comment on posts; edit and delete comments.
- Repost content, including repost commentary.
- Save posts and view saved posts.
- Report posts for administrative review.
- View authenticated, public, and company feeds.
- View individual post details.

</details>

<details>
<summary><strong>Messaging and notifications</strong></summary>

- Create direct or group conversations.
- List conversations and conversation participants.
- Send messages and retrieve conversation history.
- Edit and delete messages.
- Mark conversations as read and check unread counts.
- Leave group conversations.
- Receive and manage in-app notifications.
- Mark individual notifications or all notifications as read.
- Realtime messaging infrastructure uses WebSocket, STOMP, and SockJS with JWT authentication on connection.

</details>

<details>
<summary><strong>OMSeek AI</strong></summary>

When `GEMINI_API_KEY` is configured, the application exposes Gemini-powered assistance for career and recruitment tasks:

- Ask career, resume, job-search, professional-profile, or company-related questions.
- Improve a profile headline.
- Improve an About/profile summary.
- Get job suggestions.
- Receive resume feedback.
- Draft a cover letter.

AI endpoints are rate-limited. AI functionality is optional and returns a configuration error when the Gemini API key is not set. AI output should be reviewed by the user; it is assistance, not a guarantee of job fit or hiring outcomes.

</details>

<details>
<summary><strong>Administration and moderation</strong></summary>

- View platform statistics.
- Browse users and inspect user details.
- Suspend and unsuspend users.
- Block and unblock users.
- Review reported posts.
- Review company verification submissions.
- Audit events for important application actions.

</details>

<details>
<summary><strong>Files and media</strong></summary>

- Upload and manage user files.
- Retrieve file metadata and download through signed-token URLs.
- Register and process media records.
- Serve public media from the public uploads area.
- Keep public, private, and temporary upload directories separate.
- Docker volumes persist uploaded files independently of the application containers.

The backend configures multipart uploads up to 100 MB per file and 105 MB per request. Actual limits can also be affected by the reverse proxy and deployment environment.

</details>

<details>
<summary><strong>Account and authentication</strong></summary>

- Candidate, recruiter, and company registration flows.
- Login and logout.
- JWT access tokens and refresh-token flow.
- Refresh-token lifetimes are configured for standard and remembered sessions.
- Optional Google OAuth2 sign-in.
- Email verification and resend-verification endpoints.
- Forgot-password, reset-password, and change-password flows.
- Role selection and current-account endpoints.
- Login, registration, password-reset, upload, write, refresh, and AI rate limits.
- Optional enforcement of email verification through `EMAIL_VERIFICATION_REQUIRED`.

</details>

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, React Router 6, Vite 5 |
| UI | Bootstrap 5, Font Awesome |
| HTTP | Axios |
| Realtime client | STOMP.js, SockJS |
| Backend | Java 21, Spring Boot 3.3 |
| API | Spring Web MVC, Bean Validation |
| Persistence | Spring Data JPA, Hibernate |
| Database | PostgreSQL 16 |
| Schema migrations | Flyway |
| Security | Spring Security, JWT (JJWT), OAuth2 Client |
| Realtime server | Spring WebSocket, STOMP, SockJS |
| Email | Spring Boot Mail / SMTP |
| AI integration | Google Gemini API |
| API documentation | springdoc OpenAPI |
| Metrics | Spring Actuator, Micrometer, Prometheus |
| Dashboards | Grafana |
| Logs | Grafana Loki, Grafana Alloy |
| Containers | Docker, Docker Compose, Nginx |
| CI/CD | GitHub Actions, GitHub Container Registry |

## Architecture

```mermaid
flowchart TD
    U([Browser]) --> N["Nginx + React<br/>port 8082"]
    N -->|"/om/v1 REST and WebSocket"| A["Spring Boot API<br/>port 8084"]
    A --> DB[(PostgreSQL 16)]
    A --> F[(Upload volumes)]
    A -.-> X["SMTP, Google OAuth2,<br/>Gemini API"]
```

### Observability

```mermaid
flowchart LR
    A[Spring Boot Actuator] -->|metrics| P[Prometheus]
    D[Docker logs] --> AL[Alloy] --> L[Loki]
    P --> G[Grafana]
    L --> G
```

### Request flow

1. The React application is served by Nginx.
2. Frontend API calls use the `/om/v1` base path.
3. Nginx proxies `/om/v1/` requests to the Spring Boot backend.
4. The backend validates requests, applies security and business rules, and persists application data in PostgreSQL.
5. Flyway applies versioned database migrations at startup.
6. Public uploaded files are served from the public uploads volume; private files are handled by backend-controlled file endpoints.
7. Prometheus scrapes the backend's Actuator Prometheus endpoint.

## Repository structure

```text
.
├── backend/
│   ├── src/main/java/com/omseek/
│   │   ├── account/          # Account management
│   │   ├── admin/            # Administration and moderation
│   │   ├── ai/               # Gemini AI features
│   │   ├── analytics/        # Dashboard and activity analytics
│   │   ├── application/      # Application management
│   │   ├── auth/             # Authentication, JWT, tokens, roles
│   │   ├── block/            # User blocking
│   │   ├── candidate/        # Candidate profiles
│   │   ├── company/          # Company profiles and membership
│   │   ├── connection/       # Professional connections
│   │   ├── feed/             # Feed endpoints
│   │   ├── follow/           # User/company follows
│   │   ├── interview/        # Interview management
│   │   ├── job/              # Jobs and job applications
│   │   ├── media/            # File/media handling
│   │   ├── messaging/        # Conversations and messages
│   │   ├── monitoring/       # Custom metrics
│   │   ├── notification/     # In-app notifications
│   │   ├── post/             # Posts and social interactions
│   │   ├── profile/          # Profile sections and public profiles
│   │   ├── recruiter/        # Recruiter profiles
│   │   ├── search/           # Search
│   │   └── storage/          # Storage APIs
│   ├── src/main/resources/
│   │   ├── db/migration/     # Flyway SQL migrations
│   │   └── application.properties
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   ├── Dockerfile
│   └── package.json
├── infrastructure/
│   ├── alloy/
│   ├── backup/
│   ├── grafana/
│   ├── loki/
│   ├── nginx/
│   └── prometheus/
├── .github/workflows/
├── docker-compose.yml
├── docker-compose.prod.yml
└── .env.example
```

## Run with Docker Compose

### Prerequisites

- Docker Engine or Docker Desktop
- Docker Compose v2 (`docker compose`)
- A machine with enough resources for the application and monitoring containers

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd <repository-directory>
```

### 2. Create your environment file

```bash
cp .env.example .env
```

On PowerShell:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set the required values. At minimum, configure PostgreSQL credentials, strong JWT secrets, frontend/CORS origins, and the initial administrator credentials. Configure SMTP and Gemini only if you want those integrations enabled.

Generate long random secrets rather than using the example values:

```bash
openssl rand -base64 48
```

Use separate values for `JWT_SECRET`, `REFRESH_TOKEN_SECRET`, and `FILE_URL_SECRET`.

### 3. Start the stack

```bash
docker compose up -d --build
```

Check container status:

```bash
docker compose ps
```

Follow logs:

```bash
docker compose logs -f backend
```

### 4. Open OMSeek

| Service | Local URL |
|---|---|
| OMSeek web application | http://localhost:8082 |
| Backend API base path | http://localhost:8084/om/v1 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |
| Loki | http://localhost:3100 |
| Alloy UI/API | http://localhost:12346 |

**Health endpoint note:** Spring Actuator is configured on management port `8081`, while the backend container publishes only application port `8084` to the host. The Compose health check reaches `http://localhost:8081/actuator/health` from inside the backend container. To inspect it from your host, use an internal Docker-network request or temporarily publish the management port for local diagnostics.

The frontend is exposed on port `8082`. PostgreSQL is exposed only on `127.0.0.1:5434` in the development Compose file. Prometheus, Grafana, and Loki are bound to loopback in that file.

## Configuration

The application reads environment variables from `.env` through Docker Compose. Do not commit your real `.env` file or production secrets.

| Variable | Purpose |
|---|---|
| `POSTGRES_URL` | JDBC URL; Compose supplies the internal PostgreSQL URL to the backend |
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `JWT_SECRET` | Signs access JWTs |
| `REFRESH_TOKEN_SECRET` | Signs refresh tokens |
| `FRONTEND_URL` | Frontend origin used by backend flows |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins |
| `ADMIN_SETUP_EMAIL` | Initial administrator email |
| `ADMIN_SETUP_PASSWORD` | Initial administrator password |
| `STORAGE_PATH` | Upload storage directory; Compose uses `/data/uploads` |
| `FILE_URL_SECRET` | Secret used for signed file URLs |
| `PUBLIC_FILES_BASE_URL` | Base URL used when constructing public file links |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID; optional |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret; optional |
| `MAIL_HOST` | SMTP host |
| `MAIL_PORT` | SMTP port (application default: `587`) |
| `MAIL_USERNAME` | SMTP username |
| `MAIL_PASSWORD` | SMTP password |
| `GEMINI_API_KEY` | Enables Gemini-powered AI features |
| `GRAFANA_ADMIN_USER` | Grafana administrator username |
| `GRAFANA_ADMIN_PASSWORD` | Grafana administrator password |
| `SPRING_PROFILES_ACTIVE` | Spring profile; default is `default`, production Compose uses `prod` |
| `EMAIL_VERIFICATION_REQUIRED` | Whether email verification is enforced |
| `GITHUB_REPOSITORY_OWNER` | Image owner used by production Compose |
| `IMAGE_TAG` | Container image tag; defaults to `latest` |

### Integration setup

- **Email:** Supply valid SMTP settings. Email-dependent verification and password-reset flows require a working mail provider.
- **Google sign-in:** Create OAuth credentials in Google Cloud and configure the authorized redirect URI as `https://<your-domain>/om/v1/login/oauth2/code/google` (replace the domain and use the same backend routing exposed through your reverse proxy).
- **Gemini AI:** Set `GEMINI_API_KEY`. Without it, AI endpoints are intentionally unavailable.
- **Initial administrator:** Set `ADMIN_SETUP_EMAIL` and `ADMIN_SETUP_PASSWORD` before first startup, then use a strong unique password and protect the account.

## Local development

You can run the frontend and backend separately when developing features.

### Backend

Requirements: JDK 21 and Maven (or use the Maven wrapper if present).

```bash
cd backend
./mvnw spring-boot:run
```

On Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Set the required environment variables in your shell or IDE run configuration. The backend listens on port `8084`; its API context path is `/om/v1`, and its management endpoints use port `8081`.

Build and test:

```bash
./mvnw verify
```

### Frontend

Requirements: Node.js 20+ and npm.

```bash
cd frontend
npm install
npm run dev
```

To connect the dev server to a separately running backend, proxy `/om/v1` in your Vite config if it is not already set up. Merge this into the existing config:

```js
server: {
  proxy: {
    '/om/v1': { target: 'http://localhost:8084', changeOrigin: true, ws: true }
  }
}
```

The production Nginx configuration already proxies this path.

Build the frontend:

```bash
npm run build
```

Preview a production build:

```bash
npm run preview
```

## API and realtime communication

The backend API context path is:

```text
/om/v1
```

The frontend Axios client uses this path as its base URL. Representative API areas include:

| Area | Example route group |
|---|---|
| Authentication | `/auth/*` |
| Account | `/account/*` |
| Candidate | `/candidate/*` |
| Recruiter | `/recruiter/*` |
| Company | `/user/companies/*`, `/public/companies/*` |
| Jobs | `/public/jobs/*`, `/user/jobs/*` |
| Applications | `/applications/*`, `/user/applications/*` |
| Interviews | `/interviews/*` |
| Profiles | `/user/profile/*`, `/public/profile/*` |
| Connections and follows | `/user/connections/*`, `/user/follow/*` |
| Posts and feed | `/user/posts/*`, `/feed/*` |
| Messaging | `/user/conversations/*` |
| Notifications | `/user/notifications/*` |
| Search | `/user/search` |
| AI | `/user/ai/*` |
| Administration | `/admin/*` |
| Analytics | `/user/dashboard/*`, `/user/analytics/*` |

For the exact request/response schemas, inspect the controller DTOs or the generated OpenAPI documentation exposed by springdoc in the running backend.

### Realtime

```mermaid
sequenceDiagram
    participant C as React client
    participant S as Spring Boot
    C->>S: Connect to /om/v1/ws (SockJS)
    C->>S: STOMP CONNECT with bearer token
    S-->>C: Connection accepted if token is valid
    C->>S: Send to /app destinations
    S-->>C: Deliver via /topic, /queue, /user
```

The backend registers a SockJS-enabled STOMP endpoint at:

```text
/om/v1/ws
```

The WebSocket STOMP connection expects a bearer access token in the `Authorization` native header. The broker is configured with `/queue`, `/topic`, and `/user` destinations, with `/app` as the application destination prefix.

## Security and operational features

The source includes several security and reliability measures:

- Spring Security-based backend authentication and authorization.
- Short-lived access JWTs and refresh-token support.
- Refresh-token cookies/credentials handled by the frontend API client.
- Role and permission authorities derived from JWT claims.
- Rate limiting for authentication, refresh, writes, uploads, and AI requests.
- Request IDs added by the frontend and backend request filter for traceability.
- Global API exception handling and structured API response types.
- Audit logging for important actions.
- File storage separation for public, private, and temporary data.
- Signed download-token endpoint for controlled file access.
- Flyway-managed database migrations with Hibernate schema validation.
- Nginx security headers, request-size limits, gzip, and WebSocket proxy support.
- Docker containers configured to restart unless stopped.

Security configuration should still be reviewed for your deployment: use HTTPS, restrict CORS to trusted origins, keep secrets out of source control, protect administrative credentials, and expose only the ports that need to be public.

## Monitoring and logging

The Compose stack includes:

- **Spring Actuator + Micrometer:** backend health and Prometheus metrics.
- **Prometheus:** scrapes the backend metrics endpoint on the Docker network.
- **Grafana:** provisioned dashboards and Prometheus/Loki data sources.
- **Loki:** log storage.
- **Alloy:** Docker log collection configuration.

Provisioned Grafana dashboards include API traffic, business metrics, and JVM/system metrics. Prometheus alert rules include backend availability, elevated HTTP 5xx rates, database connection-pool pressure, failed-login spikes, application-rate changes, and upload errors.

Monitoring endpoints and dashboards should be kept private or protected when deploying to a public server.

## Backups

A backup helper is available at `infrastructure/backup/backup.sh`. It creates compressed PostgreSQL and uploads-volume backups and retains the seven most recent files in each backup directory.

Run it from the repository root in an environment with Docker Compose and a POSIX-compatible shell:

```bash
sh infrastructure/backup/backup.sh
```

The default output directory is `./backups`. You can override it with `BACKUP_DIR`.

Backups should be copied off the host and periodically tested with a restore procedure. A backup that has never been restored is not a verified recovery plan.

## CI/CD

The GitHub Actions workflow in `.github/workflows/ci-cd-windows.yml` defines:

1. Backend verification using JDK 21 and a PostgreSQL 16 service.
2. Frontend dependency installation and Vite production build using Node.js 20.
3. Backend Docker image build and push to GitHub Container Registry (GHCR).
4. Frontend Docker image build and push to GHCR.
5. Deployment on a Windows x64 self-hosted runner when a push reaches `main`.

The pipeline at a glance:

```mermaid
flowchart TD
    A[Verify backend] --> C[Build and push images to GHCR]
    B[Build frontend] --> C
    C -->|push to main| D[Deploy on Windows self-hosted runner]
```

The deployment job validates Docker and Compose, loads the deployment environment file, authenticates to GHCR, validates the merged Compose configuration, pulls the tagged images, and starts the production Compose stack.

To use this pipeline, configure the required GitHub secrets and repository variables referenced by the workflow, including the deployment environment-file path and any required signing secrets. The self-hosted runner must have Docker Desktop/Engine and Docker Compose available.

## Useful commands

```bash
# Start the development stack
docker compose up -d --build

# Show service status
docker compose ps

# Follow all service logs
docker compose logs -f

# Follow backend logs only
docker compose logs -f backend

# Restart the backend
docker compose restart backend

# Stop containers (named volumes remain)
docker compose down

# Stop containers and delete persisted database, uploads, and monitoring data
# WARNING: destructive; do not run unless you intend to erase the data.
docker compose down -v

# Run backend verification
cd backend && ./mvnw verify

# Build frontend
cd frontend && npm ci && npm run build
```

## Current implementation notes

- PostgreSQL is the configured database; the repository does not use MySQL.
- The frontend is React + Vite, not Angular.
- The backend is Java 21 / Spring Boot 3.3 and uses Flyway migrations.
- Gemini AI, Google OAuth, and SMTP are external integrations and need valid credentials.
- The development Compose file publishes the backend application port `8084`; Actuator runs separately on `8081` inside the backend container.
- The production Compose file uses prebuilt GHCR images and the `prod` Spring profile.
- Optional integrations are not configured by default, and no security audit of a deployment is implied.

---