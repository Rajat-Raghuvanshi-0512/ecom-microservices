# Auth Service

Authentication microservice for the ecommerce monorepo.

## Tech Stack

- **Framework**: Fastify
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (jose library)
- **Password Hashing**: Argon2
- **Validation**: Zod
- **Language**: TypeScript

## Features

- User registration
- User login
- JWT access and refresh tokens
- Token refresh endpoint
- Logout (token revocation)
- Token verification endpoint
- Protected routes
- Rate limiting
- CORS support

## Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. Set up database:
   ```bash
   # Generate Prisma client
   pnpm db:generate

   # Push schema to database (for development)
   pnpm db:push

   # Or run migrations (for production)
   pnpm db:migrate
   ```

4. Start development server:
   ```bash
   pnpm dev
   ```

## Environment Variables

See `.env.example` for all required environment variables.

### Required Variables

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for signing access tokens (min 32 characters)
- `JWT_REFRESH_SECRET`: Secret key for signing refresh tokens (min 32 characters)
- `JWT_ACCESS_EXPIRES_IN`: Access token expiration (default: "15m")
- `JWT_REFRESH_EXPIRES_IN`: Refresh token expiration (default: "7d")
- `PORT`: Server port (default: 4000)
- `NODE_ENV`: Environment (development/production/test)
- `CORS_ORIGIN`: Comma-separated list of allowed origins

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout (revoke refresh token)
- `POST /api/auth/verify` - Verify access token

### User

- `GET /api/users/me` - Get current user (requires Bearer token)

### Health

- `GET /health` - Health check endpoint

## API Examples

### Register

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### Login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get Current User

```bash
curl -X GET http://localhost:4000/api/users/me \
  -H "Authorization: Bearer <access-token>"
```

## Database Schema

- **User**: Stores user information (email, password hash, role)
- **RefreshToken**: Stores refresh tokens for session management

## Scripts

- `pnpm dev` - Start development server with hot reload
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm check-types` - Type check without emitting files
- `pnpm db:generate` - Generate Prisma client
- `pnpm db:push` - Push schema changes to database
- `pnpm db:migrate` - Run database migrations
- `pnpm db:studio` - Open Prisma Studio

## Port

Default port: **4000**

