# Discussion Forum – Spring Boot API

REST backend for the Discussion Forum frontend. Uses **JWT** authentication, **RBAC** (`ROLE_USER`, `ROLE_ADMIN`), and **PostgreSQL** via Spring Data JPA.

> **Alternative backend:** A FastAPI implementation lives in the sibling [`Backend`](../Backend/) folder. Do not remove it; choose either backend for local development.

## Requirements

- Java 17+
- Maven 3.9+ (or use `./mvnw` once generated)
- PostgreSQL with database `discussion_forum`

Create the database:

```bash
createdb -U postgres discussion_forum
# or: psql -U postgres -c "CREATE DATABASE discussion_forum;"
```

Default connection (see `src/main/resources/application.yml`):

| Setting  | Value              |
|----------|--------------------|
| URL      | `jdbc:postgresql://localhost:5432/discussion_forum` |
| Username | `postgres`         |
| Password | `postgres`         |

## Build & Run

```bash
cd "Spring Boot"
./mvnw spring-boot:run
```

Without wrapper:

```bash
mvn spring-boot:run
```

- **Base URL:** `http://localhost:8080/api`
- **Health:** `GET http://localhost:8080/api/health`

## Frontend

Serve the static frontend and point `Frontend/js/config.js` at this API:

```javascript
const CONFIG = {
  API_BASE_URL: "http://localhost:8080/api",
  // ...
};
```

Run frontend (example):

```bash
cd Frontend
python3 -m http.server 5500
```

CORS is enabled for `http://localhost:5500` and `http://127.0.0.1:5500`.

## JWT authentication

Stateless auth: no server sessions. After login or register, the API returns a signed JWT; the frontend stores it and sends it on protected requests.

### Flow

1. **Register** (`POST /api/auth/register`) — password is hashed with **BCrypt** before storage; response includes a JWT and `user` object.
2. **Login** (`POST /api/auth/login`) — credentials are checked via Spring Security; response shape matches the frontend `AuthResponse`: `{ "token": "...", "user": { ... } }`.
3. **Protected routes** — send header: `Authorization: Bearer <token>`.
4. **Profile** (`GET /api/auth/profile`) — filter validates the JWT, loads the user (and roles) from the database, and returns the current `UserDto`.

JWT classes live under `com.forum.config` (`JwtTokenProvider`, `JwtAuthenticationFilter`, `JwtProperties`) with `SecurityConfig` and `com.forum.security.CustomUserDetailsService` for RBAC.

**Roles:** the token subject is the user’s email. Authorities (`ROLE_USER`, `ROLE_ADMIN`) are loaded from the database on each request (not embedded in the JWT), so role changes take effect without re-login.

**Expiration:** configure in `application.yml`:

```yaml
app:
  jwt:
    secret: dev-secret-change-in-production-use-at-least-32-characters!!
    expiration-ms: 604800000   # default: 7 days
```

### Sample login (curl)

```bash
curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"demo1234"}'
```

Use the returned `token` for profile:

```bash
TOKEN="<paste token here>"
curl -s http://localhost:8080/api/auth/profile \
  -H "Authorization: Bearer $TOKEN"
```

### Public vs protected endpoints

| Access | Endpoints |
|--------|-----------|
| **Public** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/health`, `GET /api/discussions/**`, `GET /api/categories/**` |
| **Authenticated** (`ROLE_USER` or higher) | `GET /api/auth/profile`, `POST/PUT/DELETE` discussions & comments (owner rules in services), likes, create discussion/comment |
| **Admin only** (`ROLE_ADMIN`) | `GET/PUT/DELETE /api/users/**`, `POST/PUT/DELETE /api/categories/**` |

## Seeded Users

Created on first startup when the database is empty:

| Role  | Email              | Password   | Username |
|-------|--------------------|------------|----------|
| Admin | `admin@example.com` | `admin1234` | `admin`  |
| User  | `demo@example.com`  | `demo1234`  | `demo`   |

Register additional users via `POST /api/auth/register` (assigned `ROLE_USER`).

## Roles (RBAC)

| Role          | Capabilities |
|---------------|--------------|
| `ROLE_USER`   | Register/login, profile, create/read discussions, comments, likes, update/delete **own** discussions and comments |
| `ROLE_ADMIN`  | Full CRUD on users, categories, discussions, and comments |

## API Overview

All paths are under `/api`. Send `Authorization: Bearer <token>` for protected routes.

### Authentication

| Method | Path | Auth | Body |
|--------|------|------|------|
| POST | `/auth/register` | Public | `{ username, email, password }` |
| POST | `/auth/login` | Public | `{ email, password }` |
| GET | `/auth/profile` | User | — |

Response: `{ "token": "...", "user": { "id", "username", "email", "name", ... } }`

### Discussions

| Method | Path | Auth |
|--------|------|------|
| GET | `/discussions?category=&q=` | Public |
| GET | `/discussions/trending` | Public |
| GET | `/discussions/recommended` | Public (personalized if logged in) |
| GET | `/discussions/{id}` | Public |
| POST | `/discussions` | User |
| PUT | `/discussions/{id}` | Owner or Admin |
| DELETE | `/discussions/{id}` | Owner or Admin |
| POST | `/discussions/{id}/like` | User (toggle) |

### Comments

| Method | Path | Auth |
|--------|------|------|
| GET | `/discussions/{id}/comments` | Public |
| POST | `/discussions/{id}/comments` | User |
| POST | `/comments/{id}/replies` | User |
| PUT | `/comments/{id}` | Owner or Admin |
| DELETE | `/comments/{id}` | Owner or Admin |

### Users (Admin)

| Method | Path |
|--------|------|
| GET | `/users` |
| GET | `/users/{id}` |
| PUT | `/users/{id}` |
| DELETE | `/users/{id}` |

### Categories

| Method | Path | Auth |
|--------|------|------|
| GET | `/categories` | Public |
| POST/PUT/DELETE | `/categories` | Admin |

Seeded categories: **Technology**, **Education**, **Sports**, **Programming**.

## Project Structure

Layered packages under `src/main/java/com/forum/`:

```
com.forum/
├── DiscussionForumApplication.java
├── controller/              # REST controllers: auth, users, discussions, comments, categories
├── service/                 # Business logic services
├── repository/              # Spring Data JPA repositories
├── model/                   # JPA entities
├── dto/                     # Request and response DTOs
├── config/                  # Security, JWT, CORS, DataSeeder
├── security/                # ForumUserDetails, CustomUserDetailsService, SecurityUtils
└── exception/               # ApiException, GlobalExceptionHandler
```

```
Spring Boot/
├── pom.xml
├── src/main/java/com/forum/   # (packages as above)
└── src/main/resources/
    └── application.yml
```

## Error Format

```json
{ "message": "Human-readable error" }
```
