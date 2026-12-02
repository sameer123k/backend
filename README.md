# Backend API

A Node.js and Express API for registering users, signing in, and managing JWT tokens. User and token data are stored in MongoDB with Mongoose.

## Requirements

- Node.js and npm
- A MongoDB instance, local or hosted

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create your local environment file from the example:

   ```sh
   cp .env.example .env
   ```

   In PowerShell, use `Copy-Item .env.example .env`.

3. Edit `.env` and set `DBURL` to your MongoDB connection string and `Secrek_key_is` to a long, random JWT signing secret. Keep `.env` private; it is excluded from Git.

4. Start the API locally:

   ```sh
   npm run dev
   ```

   Or use `npm start` to start without the development watcher. The server listens on port `5000` by default; set `PORT` to change it.

## Deploying to Vercel

1. Push this backend folder to GitHub. When importing a monorepo, set Vercel's **Root Directory** to `backend` (or the folder containing this `package.json`).
2. Vercel detects the exported Express app in `app.js`; leave the build and output directory settings at their defaults.
3. In the Vercel project's **Settings > Environment Variables**, add `DBURL` with your hosted MongoDB connection string and `Secrek_key_is` with a long, random secret. Add both for Production (and Preview too if you deploy previews). Do not use the local `127.0.0.1` database URL on Vercel.
4. Ensure your MongoDB provider permits connections from Vercel and that the database user/password in `DBURL` are correct. Redeploy after adding or changing environment variables.
5. Visit the deployment URL; it should return `{"success":true,"message":"Backend API is running"}`. API endpoints are under `/api`, for example `POST /api/addUser`.

## Configuration

The `.env.example` file lists the settings used for local development. Route paths are defined in the application and do not need environment variables.

| Setting | Purpose |
| --- | --- |
| `PORT` | HTTP port (default: `5000`) |
| `DBURL` | MongoDB connection string |
| `Secrek_key_is` | Secret used to sign and verify JWTs |

## API routes

All routes are prefixed with `/api`. Send and receive JSON.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/addUser` | Register a user. JSON body: `name`, `email`, `phone` (10 digits), and `password` (at least 8 characters). |
| `GET` | `/api/getall` | Get all users. |
| `GET` | `/api/getUser/:id` | Get a user by MongoDB ID. |
| `DELETE` | `/api/deleteuser/:id` | Delete a user by MongoDB ID. |
| `POST` | `/api/loginUser` | Sign in with `email` and `password`; returns a JWT on success. |
| `POST` | `/api/verifytoken` | Verify a token. |
| `DELETE` | `/api/deletetoken` | Log out by deleting the token. |

For token routes, send the login token in the `Authorization` header as `Bearer <token>`.
