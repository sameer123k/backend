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

4. Start the API:

   ```sh
   npm run dev
   ```

   Or use `npm start` to start without the development watcher. The server listens on port `5000` by default; set `PORT` to change it.

## Configuration

The `.env.example` file lists the required settings. The route-path settings are configurable; the defaults below are the paths provided in that example.

| Setting | Purpose |
| --- | --- |
| `PORT` | HTTP port (default: `5000`) |
| `DBURL` | MongoDB connection string |
| `Secrek_key_is` | Secret used to sign and verify JWTs |
| `adduser`, `getallusers`, `getuser`, `deleteuser` | User registration and user routes |
| `loginuser`, `verifytoken`, `deletetoken` | Login and token routes |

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
