# Product Catalog Management

[![Product Catalog CI](https://github.com/tahirou-hama/Syntecxhub_Product-Catalog-Management/actions/workflows/ci.yml/badge.svg)](https://github.com/tahirou-hama/Syntecxhub_Product-Catalog-Management/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)

A full-stack **MERN Product Catalog Management application** built to manage products and categories through a responsive dashboard and a secure REST API.

The application provides product management, category management, dashboard statistics, authentication, role-based access control, automated testing, and continuous integration with GitHub Actions.

## Overview

Product Catalog Management is designed to provide administrators with a centralized interface for organizing and managing product information.

The project combines a React frontend with an Express and Node.js backend, using MongoDB for data persistence.

## Features

### Product management
- Create, view, update, and delete products.
- View individual product details.
- Search and filter the product catalog.
- Sort and paginate product listings.
- Manage product names, descriptions, categories, prices, stock, and image URLs.
- Validate product information before submission.

### Category management
- Create, view, update, and delete product categories.
- Prevent duplicate category names.
- Validate category information.
- Prevent deletion of categories that are still associated with products.
- Keep associated product category values consistent when categories are renamed.

### Dashboard
- View catalog statistics.
- Monitor product and inventory information.
- Access product and category management through a centralized dashboard.

### Authentication and security
- User authentication with JSON Web Tokens.
- HTTP-only authentication cookies.
- Role-based access control.
- Protected administrator routes.
- Password hashing.
- Request validation and rate limiting.
- Security headers with Helmet.
- CORS configuration with credential support.

### Quality assurance
- Backend integration tests using Node.js test runner and Supertest.
- Frontend component and page tests using Vitest and React Testing Library.
- Browser-based end-to-end tests using Playwright.
- Automated linting and production builds.
- GitHub Actions continuous integration.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, React Router 7 |
| Styling | Tailwind CSS 4 |
| Build tool | Vite 8 |
| Backend | Node.js 24, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JSON Web Tokens, HTTP-only cookies |
| HTTP client | Axios |
| Frontend testing | Vitest, React Testing Library |
| Backend testing | Node.js Test Runner, Supertest |
| End-to-end testing | Playwright |
| Code quality | ESLint |
| CI/CD | GitHub Actions |

## Application Architecture

The application follows a client-server architecture.

```text
Product Catalog Management
│
├── client/                  React frontend
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── layout/
│   │   │   └── products/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── __tests__/
│   │
├── server/                  Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── tests/
│   ├── utils/
│   └── validators/
│
├── tests/                   Playwright E2E tests
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── package.json             Root Playwright scripts
└── playwright.config.mjs
```

### Backend organization

The backend separates application responsibilities into dedicated modules:

- **Config:** database and application configuration.
- **Controllers:** request handling and business logic.
- **Middleware:** authentication, authorization, and request processing.
- **Models:** MongoDB schemas for users, products, and categories.
- **Routes:** REST API endpoint definitions.
- **Scripts:** administrative utilities, including administrator account creation.
- **Tests:** backend automated tests.
- **Utils and validators:** reusable utilities and input validation.

## Getting Started

### Prerequisites

Install the following before running the application:

- Node.js 24 or a compatible supported version.
- npm.
- MongoDB Atlas or a local MongoDB replica set.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/tahirou-hama/Syntecxhub_Product-Catalog-Management.git

cd Syntecxhub_Product-Catalog-Management
```

### 2. Install dependencies

Install the root, backend, and frontend dependencies:

```bash
npm install

cd server
npm install

cd ../client
npm install

cd ..
```

For reproducible installations, you can use `npm ci` instead of `npm install`.

### 3. Configure the backend

Create the backend environment file:

```bash
cd server
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Update `server/.env` with your MongoDB connection string and a strong, private JWT secret.

Example configuration:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d

COOKIE_SECURE=false

ADMIN_NAME=Application Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_strong_password_of_at_least_12_characters
```

Replace all example values with your own configuration. Never commit actual credentials or environment files.

### 4. Configure the frontend

Create `client/.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Create an administrator account

From the `server` directory, run:

```bash
npm run create-admin
```

The script uses the administrator details configured in `server/.env`.

It validates the required credentials and creates an administrator account without changing the role of an existing regular user.

### 6. Run the application

Start the backend in one terminal:

```bash
cd server
npm run dev
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Open the frontend:

**http://localhost:5173**

Backend health endpoint:

**http://localhost:5000/api/health**

Sign in using the administrator credentials configured during setup.

## API Overview

The backend exposes RESTful endpoints under `/api`.

| Resource | Method | Endpoint | Access |
|---|---|---|---|
| Authentication | POST | `/api/auth/register` | Public |
| Authentication | POST | `/api/auth/login` | Public |
| Authentication | GET | `/api/auth/me` | Authenticated |
| Authentication | POST | `/api/auth/logout` | Authenticated |
| Products | GET | `/api/products` | Public |
| Products | GET | `/api/products/:id` | Public |
| Products | POST | `/api/products` | Administrator |
| Products | PUT | `/api/products/:id` | Administrator |
| Products | DELETE | `/api/products/:id` | Administrator |
| Categories | GET | `/api/categories` | Public |
| Categories | GET | `/api/categories/:id` | Public |
| Categories | POST | `/api/categories` | Administrator |
| Categories | PUT | `/api/categories/:id` | Administrator |
| Categories | DELETE | `/api/categories/:id` | Administrator |
| Dashboard | GET | `/api/dashboard/stats` | Administrator |

Protected endpoints require valid authentication and the appropriate authorization role.

## Testing

The project includes backend, frontend, and end-to-end automated tests.

### Backend integration tests

Backend tests use an isolated test database.

Create `server/.env.test` with:

```env
NODE_ENV=test
CLIENT_URL=http://localhost:5173
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/product_catalog_test?replicaSet=rs0
JWT_SECRET=your_private_test_jwt_secret
```

The test database must be named `product_catalog_test` or `product_catalog_e2e`. The backend validates this to prevent automated tests from accidentally connecting to an application database.

The test MongoDB instance must support replica sets because some category operations use database transactions.

Run:

```bash
cd server
npm test
```

### Frontend tests

Run the frontend test suite:

```bash
cd client
npm run test:run
```

Run tests in interactive watch mode:

```bash
npm test
```

### Frontend linting and production build

```bash
cd client

npm run lint
npm run build
```

### End-to-end tests

Playwright runs the backend and frontend automatically using dedicated E2E configuration.

For local E2E testing, configure:

`server/.env.e2e`:

```env
NODE_ENV=test
PORT=5001
CLIENT_URL=http://localhost:5173
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/product_catalog_e2e?replicaSet=rs0
JWT_SECRET=your_private_e2e_jwt_secret
JWT_EXPIRES_IN=1d
COOKIE_SECURE=false
ADMIN_NAME=E2E Administrator
ADMIN_EMAIL=e2e-admin@example.com
ADMIN_PASSWORD=your_private_e2e_password
```

`client/.env.e2e`:

```env
VITE_API_URL=http://localhost:5001/api
```

Ensure the E2E MongoDB database is available and supports replica sets.

From the project root, create the E2E administrator:

```bash
cd server
node --env-file=.env.e2e scripts/createAdmin.js
cd ..
```

Install the Playwright browser if necessary:

```bash
npx playwright install chromium
```

Run the end-to-end suite:

```bash
npm run test:e2e
```

Other available commands:

```bash
npm run test:e2e:ui
npm run test:e2e:headed
npm run test:e2e:report
```

## Continuous Integration

GitHub Actions automatically validates the project on pushes to `main`, pull requests targeting `main`, and manual workflow dispatches.

The workflow contains three jobs:

1. **Backend Integration Tests** — installs backend dependencies, starts a MongoDB replica set, and runs backend tests.
2. **Frontend Lint, Tests and Build** — runs ESLint, frontend tests, and a production build.
3. **Playwright End-to-End Tests** — starts an isolated test environment, runs browser tests, and uploads the test report.

The workflow uses separate test databases and test-only credentials.

Check the latest execution on the [GitHub Actions page](https://github.com/tahirou-hama/Syntecxhub_Product-Catalog-Management/actions).

## Security Notes

- Keep `.env`, `.env.test`, and `.env.e2e` files out of version control.
- Use strong, unique JWT secrets.
- Never reuse test credentials in production.
- Use HTTPS and secure cookie settings in production.
- Restrict database access and use dedicated database credentials.
- Do not expose private configuration values in frontend environment variables.

## Author

**Tahirou Moussa Hama**

Full-Stack Developer | MERN Stack

- GitHub: [tahirou-hama](https://github.com/tahirou-hama)
- LinkedIn: [LinkedIn Profile](https://linkedin.com/in/-hama/)

## Project Context

Developed as part of the SyntecxHub Product Catalog Management project, with an emphasis on full-stack development, secure REST API design, database management, automated testing, and maintainable application architecture.