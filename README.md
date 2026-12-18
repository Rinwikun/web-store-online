# web-store-online

Online store project with a static HTML/CSS/JavaScript frontend and an Express/MongoDB backend.

## Project folders

- `web-store-online-front-end/` — storefront and admin UI.
- `web-store-online-backend/` — Express API and MongoDB models.

## Local development

1. Install backend dependencies in `web-store-online-backend/` with `npm install`.
2. Create `web-store-online-backend/.env` with `PORT`, `MONGO_URI`, and a strong `JWT_SECRET`.
3. Start the API with `npm start` from the backend folder.
4. Serve the frontend folders with a local static web server.

Do not commit `.env`, local database files, uploaded order proofs, or `node_modules`.

## Deployment

The frontend currently calls `http://localhost:5000` directly, and the backend starts a persistent Express listener and expects MongoDB. Configure a hosted MongoDB database, deploy the API to a Node service that supports a persistent Express server (or adapt it for Vercel Functions), set production environment variables, update frontend API URLs and CORS, then deploy the frontend. A Vercel static deployment alone will not provide a working store/API.
