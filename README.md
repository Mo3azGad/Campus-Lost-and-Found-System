# Campus Lost and Found System — Final JWT Version

A professional full-stack web application for reporting, searching, updating, and managing lost or found campus items.

This final version includes **JWT authentication**, **Register/Login screens**, and **user-specific data isolation**. Each logged-in user can only view, create, edit, and delete their own records.

## Main Features

- User registration and login
- JWT-based authentication
- Protected API routes using Bearer tokens
- User-specific item records
- Full CRUD operations for lost/found items
- Search and filters by status, category, and priority
- Frontend validation and backend validation
- SQLite database using `sql.js`
- Swagger/OpenAPI documentation
- Unit tests with Jest
- Clean modular backend structure

## Technology Stack

- Frontend: HTML, CSS, Vanilla JavaScript
- Backend: Node.js, Express.js
- Database: SQLite via `sql.js`
- Authentication: JWT + bcryptjs
- API Documentation: Swagger UI
- Testing: Jest

## Project Structure

```text
campus-lost-found-system-final/
├── backend/
│   ├── server.js
│   ├── data/
│   └── src/
│       ├── database/
│       ├── middleware/
│       ├── repositories/
│       ├── routes/
│       ├── services/
│       └── swagger/
├── frontend/
│   ├── index.html
│   └── assets/
├── tests/
├── package.json
└── README.md
```

## Installation

Open the project folder in VS Code, then open the terminal and run:

```bash
npm install
```

## Run the Application

```bash
npm start
```

Open the app in your browser:

```text
http://localhost:3000
```

## Swagger API Documentation

```text
http://localhost:3000/api-docs
```

For protected item routes in Swagger:

1. Register using `POST /api/auth/register` or login using `POST /api/auth/login`.
2. Copy the returned JWT token.
3. Press the **Authorize** button in Swagger.
4. Paste the token in the Bearer field.
5. Test `/api/items` endpoints.

## Test the Project

```bash
npm test
```

## Authentication and Data Isolation

The system stores users in a `users` table. When a user logs in, the backend returns a JWT token. The frontend stores this token and sends it with every item request using:

```text
Authorization: Bearer <token>
```

Every lost/found item has a `user_id`. The backend always filters items by `req.user.id`, so:

- User 1 can only see User 1 records.
- User 2 can only see User 2 records.
- User 2 cannot access, update, or delete User 1 records even if they know the item ID.

## Important API Endpoints

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get current authenticated user |

### Items

All item routes require JWT authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/items` | Get current user's items |
| POST | `/api/items` | Create item for current user |
| GET | `/api/items/:id` | Get one owned item |
| PUT | `/api/items/:id` | Update one owned item |
| DELETE | `/api/items/:id` | Delete one owned item |

## Example Register Request

```json
{
  "name": "Moaz Gad",
  "email": "moaz@example.com",
  "password": "password123"
}
```

## Example Item Request

```json
{
  "title": "Blue Backpack",
  "description": "A blue backpack with a laptop charger inside.",
  "category": "Bags",
  "location": "Main Library",
  "status": "Found",
  "priority": "High",
  "contactName": "Moaz Gad",
  "contactEmail": "moaz@example.com"
}
```

## Notes for Presentation

You can explain the project like this:

> This is a Campus Lost and Found System. It allows students to register, login, and manage their own lost or found item records. JWT authentication protects the API, and each item is linked to the logged-in user, so users cannot access each other's records.

## GitHub Submission

Recommended commands:

```bash
git init
git add .
git commit -m "initial final jwt version"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/campus-lost-found-system.git
git push -u origin main
```
