# Habit Backend API

A production-ready Node.js + Express backend for habit tracking application with SQLite (via Prisma), JWT authentication, and streak calculation.

## Features

- User Authentication (Signup/Login with JWT)
- Habit Management (Create, Delete, Get all habits)
- Completion Tracking with automatic streak calculation
- Daily and Weekly habit frequencies
- Password hashing with bcrypt
- Input validation and error handling
- CORS enabled
- Environment configuration

## Tech Stack

- Node.js
- Express.js
- SQLite with Prisma
- JWT for authentication
- bcrypt for password hashing
- dotenv for environment variables
- CORS for cross-origin requests
- express-validator for input validation

## Installation

1. Clone the repository
2. Navigate to the habit-backend directory
3. Install dependencies:
```bash
npm install
```

4. Create a `.env` file from the example:
```bash
cp .env.example .env
```

5. Update the `.env` file with your configuration:
```
DATABASE_URL="file:./dev.db"
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d
PORT=5000
NODE_ENV=development
```

6. Initialize the SQLite database (first time only):
```bash
npm run prisma:migrate
```

7. Start the server:
```bash
# For development
npm run dev

# For production
npm start
```

## API Endpoints

### Authentication

#### POST /api/auth/signup
Create a new user account.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64a1b2c3d4e5f6789012345",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

#### POST /api/auth/login
Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64a1b2c3d4e5f6789012345",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

### Habits

All habit endpoints require authentication. Include the JWT token in the Authorization header:
`Authorization: Bearer <your-jwt-token>`

#### POST /api/habits/create
Create a new habit.

**Request Body:**
```json
{
  "name": "Morning Exercise",
  "description": "30 minutes of workout",
  "frequency": "daily"
}
```

**Response:**
```json
{
  "message": "Habit created successfully",
  "habit": {
    "_id": "64a1b2c3d4e5f6789012346",
    "name": "Morning Exercise",
    "description": "30 minutes of workout",
    "frequency": "daily",
    "user": "64a1b2c3d4e5f6789012345",
    "streak": 0,
    "longestStreak": 0,
    "isActive": true,
    "createdAt": "2023-07-01T10:00:00.000Z",
    "updatedAt": "2023-07-01T10:00:00.000Z"
  }
}
```

#### GET /api/habits
Get all habits for the logged-in user.

**Response:**
```json
{
  "message": "Habits retrieved successfully",
  "habits": [
    {
      "_id": "64a1b2c3d4e5f6789012346",
      "name": "Morning Exercise",
      "description": "30 minutes of workout",
      "frequency": "daily",
      "streak": 5,
      "longestStreak": 7,
      "isActive": true,
      "createdAt": "2023-07-01T10:00:00.000Z",
      "updatedAt": "2023-07-05T10:00:00.000Z"
    }
  ]
}
```

#### DELETE /api/habits/delete/:id
Delete a habit (soft delete).

**Response:**
```json
{
  "message": "Habit deleted successfully"
}
```

#### POST /api/habits/complete/:habitId
Mark a habit as completed for a specific date.

**Request Body (Optional):**
```json
{
  "completedAt": "2023-07-01T10:30:00.000Z"
}
```

**Response:**
```json
{
  "message": "Habit marked as completed",
  "completion": {
    "_id": "64a1b2c3d4e5f6789012347",
    "habit": "64a1b2c3d4e5f6789012346",
    "user": "64a1b2c3d4e5f6789012345",
    "completedAt": "2023-07-01T10:30:00.000Z",
    "date": "2023-07-01T00:00:00.000Z"
  },
  "habit": {
    "_id": "64a1b2c3d4e5f6789012346",
    "streak": 1,
    "longestStreak": 1
  }
}
```

### Health Check

#### GET /health
Check if the API is running.

**Response:**
```json
{
  "status": "OK",
  "message": "Habit Backend API is running",
  "timestamp": "2023-07-01T10:00:00.000Z"
}
```

## Streak Calculation Logic

The system automatically calculates streaks based on habit completions:

- **Daily habits**: Streak increases for consecutive days. Missing a day resets the streak.
- **Weekly habits**: Streak increases for consecutive weeks. Missing a week resets the streak.
- **Longest streak**: Tracks the maximum streak achieved for each habit.

## Error Handling

The API includes comprehensive error handling:
- Validation errors return detailed field-specific messages
- Authentication errors for invalid/expired tokens
- Database error handling
- Global error handler for unhandled exceptions

## Security Features

- Password hashing with bcrypt (12 salt rounds)
- JWT token authentication
- Input validation and sanitization
- CORS configuration
- Rate limiting ready (can be added as middleware)

## Development

The project includes:
- Nodemon for automatic server restarts during development
- Environment-based configuration
- Graceful shutdown handling
- Comprehensive logging

## License

ISC
