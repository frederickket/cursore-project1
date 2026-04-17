# Task Manager REST API

A clean, modular Node.js + Express REST API for managing tasks in memory.

## Features

- Create tasks
- List all tasks
- Get one task by ID
- Update a task
- Delete a task

## Project Structure

`src/app.js` - Express app and middleware setup  
`src/server.js` - Server bootstrap  
`src/routes/` - API route definitions  
`src/controllers/` - Request handling logic  
`src/services/` - In-memory task business logic  
`src/models/` - Task model factory  
`src/utils/` - Validation helpers

## Run

```bash
npm install
npm start
```

Server runs on `http://localhost:3000`.

## API Endpoints

- `GET /health`
- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

## Example Request Body

For `POST /api/tasks`:

```json
{
  "title": "Finish Node API",
  "description": "Build CRUD task manager",
  "completed": false
}
```
