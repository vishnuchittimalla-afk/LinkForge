
# LinkForge

LinkForge is a full-stack URL shortening application that allows users to create, customize, manage, and track shortened URLs through a simple and responsive web interface.

The application implements secure authentication, RESTful APIs, resource-level authorization, link expiration, rate limiting, and atomic click tracking.

## Live Demo

**Application:** [https://linkforge-9mra.onrender.com/](https://linkforge-9mra.onrender.com/)

> The application may take a moment to respond if the hosting service is waking up from inactivity.

## Features

- User registration, login, and logout.
- JWT authentication using HttpOnly cookies.
- Session restoration after page refresh.
- Random short URL generation.
- Custom URL aliases.
- Optional link expiration.
- Public URL redirection.
- Click count and last-clicked timestamp tracking.
- User-specific link management and deletion.
- Copy shortened URLs to the clipboard.
- Responsive and lightweight user interface.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, HttpOnly Cookies |
| Password Hashing | bcrypt |
| API Protection | express-rate-limit, Origin Validation |
| Deployment | Render |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A["Client Browser<br/>HTML, CSS, JavaScript"]
    B["Node.js / Express Server"]
    C["Authentication Routes"]
    D["URL Management Routes"]
    E["Public Redirect Routes"]
    F["Authentication Controller"]
    G["URL Controller"]
    H["Mongoose Models"]
    I[("MongoDB Atlas")]

    A <-->|HTTPS / JSON| B
    B --> C
    B --> D
    B --> E
    C --> F
    D --> G
    E --> G
    F --> H
    G --> H
    H <--> I
```

The frontend is served directly by Express, allowing the client and backend to operate under the same origin.

The backend follows a modular structure with separate routes, controllers, middleware, models, and utility functions.

Authentication, request validation, rate limiting, and error handling are applied where appropriate.

## How It Works

### URL Shortening

1. The user registers or logs in.
2. The user submits a destination URL with an optional custom alias and expiration date.
3. The backend validates the request and authenticates the user.
4. A unique short code is generated or the custom alias is validated.
5. The URL record is stored in MongoDB.
6. The shortened URL is returned to the client.

### URL Redirection

1. A visitor accesses a shortened URL.
2. The backend searches for the corresponding active link.
3. The click count is incremented atomically.
4. The last-clicked timestamp is updated.
5. The visitor is redirected to the original URL.
6. Missing or expired links return appropriate HTTP error responses.

## Security and Reliability

### Authentication

- Passwords are hashed using bcrypt.
- JWTs are stored in HttpOnly cookies instead of localStorage.
- Production authentication cookies use the Secure attribute.
- SameSite=Lax is used for authentication cookies.
- Authentication tokens have a one-hour expiration.

### API Security

- Protected endpoints require authentication.
- Users can only retrieve and delete their own link records.
- State-changing API requests are protected through Origin validation.
- Authentication and URL shortening endpoints implement rate limiting.
- Request inputs are validated before database operations.
- Destination URLs are restricted to HTTP and HTTPS.
- Sensitive configuration is stored in environment variables.
- User-controlled content is rendered using safe DOM operations.

### Database Reliability

- Unique database indexes enforce short-code uniqueness.
- Cryptographically secure random generation is used for short codes.
- Duplicate short-code collisions are handled with retries.
- Reserved aliases are restricted.
- Atomic MongoDB updates prevent lost click increments during concurrent redirects.

## API Documentation

### Authentication

| Method | Endpoint | Description | Authentication |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Authenticate a user | No |
| POST | `/api/auth/logout` | Clear authentication cookie | No |
| GET | `/api/auth/me` | Retrieve current user | Yes |

### URL Management

| Method | Endpoint | Description | Authentication |
| --- | --- | --- | --- |
| POST | `/api/shorten` | Create a shortened URL | Yes |
| GET | `/api/urls` | Retrieve user-owned links | Yes |
| GET | `/api/urls/:shortCode/stats` | Retrieve link statistics | Yes |
| DELETE | `/api/urls/:shortCode` | Delete a user-owned link | Yes |
| GET | `/:shortCode` | Redirect to the original URL | No |

### Example Request

Create a shortened URL:

```http
POST /api/shorten
Content-Type: application/json
```

```json
{
    "url": "https://example.com/long-url",
    "customCode": "my-link"
}
```

The endpoint requires a valid authentication cookie. State-changing requests must also include an allowed Origin header.

### HTTP Status Codes

| Status Code | Description |
| --- | --- |
| 200 | Successful request |
| 201 | Resource created |
| 302 | URL redirection |
| 400 | Invalid request |
| 401 | Authentication required or invalid credentials |
| 403 | Request origin not allowed |
| 404 | Resource not found |
| 409 | Duplicate resource or alias |
| 410 | Shortened URL has expired |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

## Project Structure

```text
LinkForge/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── urlController.js
│   ├── middleware/
│   │   ├── asyncHandler.js
│   │   ├── authMiddleware.js
│   │   ├── csrfProtection.js
│   │   ├── errorMiddleware.js
│   │   └── rateLimiter.js
│   ├── models/
│   │   ├── User.js
│   │   └── Url.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── redirectRoutes.js
│   │   └── urlRoutes.js
│   ├── utils/
│   │   ├── generateCode.js
│   │   └── validateUrl.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Local Installation

### Prerequisites

- Node.js
- npm
- MongoDB instance or MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/vishnuchittimalla-afk/LinkForge.git
cd LinkForge
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env
```

Configure the following variables:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
BASE_URL=http://localhost:3000
NODE_ENV=development
```

A secure random JWT secret can be generated using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit the `.env` file or expose database credentials and authentication secrets.

### 4. Start the application

Development mode:

```bash
npm run dev
```

Standard mode:

```bash
npm start
```

### 5. Open the application

Visit:

http://localhost:3000

## Testing and Validation

The application was manually tested across local and production environments.

| Test Category | Completed Checks |
| --- | ---: |
| Initial smoke testing | 11/11 |
| Regression testing | 12/12 |
| Security hardening | 11/11 |
| Authorization and concurrency | 11/11 |
| Dependency update regression | 9/9 |
| Frontend verification | 8/8 |
| Production functionality | 13/13 |
| Production security | 8/8 |
| Total | 83/83 |

These results represent completed manual verification checks across development iterations, not a standalone automated test suite.

### Concurrency Testing

The redirect endpoint was tested using 50 requests with up to 10 concurrent requests.

- Successful redirect responses: 50/50
- Expected click increment: 50
- Observed click increment: 50

This verified the atomic click-counting implementation under the tested concurrent workload.

### Security Testing

Security verification included:

- Unauthorized API access.
- Cross-user resource access and deletion attempts.
- Invalid request origins.
- Duplicate custom aliases.
- Invalid and expired URLs.
- Authentication rate limiting.
- Production cookie configuration.

The dependency security audit reported zero known vulnerabilities at the time of final verification.

## Deployment

LinkForge is deployed on Render with MongoDB Atlas as the database.

Production configuration includes:

- HTTPS communication.
- Secure authentication cookies.
- Environment-based configuration.
- Reverse proxy configuration.
- Persistent cloud database storage.

## Key Engineering Decisions

| Decision | Reason |
| --- | --- |
| HttpOnly cookies instead of localStorage | Reduce JavaScript access to authentication tokens |
| Same-origin frontend and backend | Simplify deployment and browser communication |
| Atomic MongoDB updates | Prevent lost click increments during concurrent requests |
| Unique short-code index | Enforce alias uniqueness at the database level |
| Cryptographic random generation | Generate unpredictable short codes |
| Resource-level authorization | Prevent users from managing other users' links |
| Modular backend architecture | Improve maintainability and separation of concerns |
| Vanilla JavaScript frontend | Keep the application lightweight and dependency-free on the client |

## Author

**Vishnu Vardhan**

GitHub: [vishnuchittimalla-afk](https://github.com/vishnuchittimalla-afk)
