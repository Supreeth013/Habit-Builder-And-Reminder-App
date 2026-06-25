# Habit Tracker - Full Integration Guide

This guide provides complete instructions for integrating the React frontend with the Node.js backend.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- SQLite (no install required; stored as a local file via Prisma)
- npm or yarn

### Step 1: Backend Setup

1. **Navigate to backend directory:**
```bash
cd habit-backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env
```

4. **Configure your `.env` file:**
```env
# Database Configuration (SQLite)
DATABASE_URL="file:./dev.db"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRE=30d

# Server Configuration
PORT=5000
NODE_ENV=development
```

5. **Initialize the database (first time only):**
```bash
npm run prisma:migrate
```

6. **Start the backend server:**
```bash
npm start
```

Backend will be running at: `http://localhost:5000`

### Step 2: Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd habit-frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env
```

4. **Configure your `.env` file:**
```env
# API Configuration
VITE_API_URL=http://localhost:5000
```

5. **Start the frontend development server:**
```bash
npm run dev
```

Frontend will be running at: `http://localhost:3000`

## 🔗 Integration Details

### 1. Axios Base URL Setup

The frontend is configured to connect to the backend through:

**Frontend (`src/api/api.js`):**
```javascript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
```

**Vite Configuration (`vite.config.js`):**
```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true
    }
  }
}
```

### 2. JWT Token Automatic Attachment

The frontend automatically includes JWT tokens in all API requests:

```javascript
// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

### 3. Authentication Flow

**Signup/Login → Dashboard Redirect:**

1. **User submits signup/login form**
2. **Frontend sends request to backend**
3. **Backend validates and returns JWT token**
4. **Frontend stores token in localStorage**
5. **Automatic redirect to dashboard**

**Login Flow (`src/pages/Login.jsx`):**
```javascript
const response = await authAPI.login(formData);
const { token, user } = response.data;

localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));

navigate('/dashboard');
```

### 4. Dashboard Habit Fetching

The dashboard automatically fetches habits after login:

```javascript
useEffect(() => {
  const token = localStorage.getItem('token');
  if (!token) {
    navigate('/login');
    return;
  }
  fetchHabits();
}, [navigate]);

const fetchHabits = async () => {
  try {
    const response = await habitsAPI.getHabits();
    setHabits(response.data.habits);
  } catch (error) {
    console.error('Error fetching habits:', error);
  }
};
```

### 5. Dynamic Habit Addition

When a new habit is added, the list refreshes automatically:

```javascript
const handleCreateHabit = async (e) => {
  e.preventDefault();
  try {
    const response = await habitsAPI.createHabit(formData);
    setHabits([response.data.habit, ...habits]); // Dynamic update
    setFormData({ name: '', description: '', frequency: 'daily' });
    setShowAddForm(false);
  } catch (error) {
    setError(error.response?.data?.message || 'Failed to create habit');
  }
};
```

### 6. Real-time Streak Updates

Completing a habit updates the streak instantly:

```javascript
const handleComplete = async () => {
  try {
    setIsCompleting(true);
    const response = await habitsAPI.completeHabit(habit._id);
    onHabitUpdate(response.data.habit); // Instant UI update
  } catch (error) {
    console.error('Error completing habit:', error);
  } finally {
    setIsCompleting(false);
  }
};
```

## 🗄️ MongoDB Connection Examples
## 🗄️ Database (SQLite)

SQLite uses a local file configured by:

```env
DATABASE_URL="file:./dev.db"
```

## 🔄 Complete Flow Testing

### Test the Full Integration:

1. **Start both servers:**
   ```bash
   # Terminal 1 - Backend
   cd habit-backend
   npm start

   # Terminal 2 - Frontend
   cd habit-frontend
   npm run dev
   ```

2. **Test signup:**
   - Navigate to `http://localhost:3000/signup`
   - Create a new account
   - Verify automatic redirect to dashboard

3. **Test habit creation:**
   - Click "Add New Habit"
   - Fill in habit details
   - Verify habit appears in list

4. **Test habit completion:**
   - Click "Mark as Completed"
   - Verify streak count updates

5. **Test authentication:**
   - Logout and try accessing dashboard
   - Verify redirect to login page

## 🛠️ Troubleshooting

### Common Issues:

1. **CORS Errors:**
   - Ensure backend is running on port 5000
   - Check that frontend `VITE_API_URL` is correct

2. **Database initialization:**
   - Run `npm run prisma:migrate` in `habit-backend` once

3. **JWT Token Issues:**
   - Clear browser localStorage
   - Verify JWT_SECRET is set in backend `.env`
   - Check token expiration settings

4. **Port Conflicts:**
   - Backend: Default port 5000 (configurable via `PORT` env var)
   - Frontend: Default port 3000 (configurable in `vite.config.js`)

### Debug Mode:

**Backend Debug:**
```bash
DEBUG=* npm start
```

**Frontend Debug:**
- Open browser DevTools
- Check Network tab for API calls
- Console for JavaScript errors

## 📊 API Endpoints Reference

### Authentication:
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - Authenticate user

### Habits:
- `GET /api/habits` - Get user habits
- `POST /api/habits/create` - Create new habit
- `DELETE /api/habits/delete/:id` - Delete habit
- `POST /api/habits/complete/:habitId` - Mark habit complete

### Health Check:
- `GET /health` - Server status

## 🔐 Security Notes

- **JWT Secret:** Use a strong, unique secret in production
- **HTTPS:** Use HTTPS in production
- **Environment Variables:** Never commit `.env` files
- **Database Security:** Use MongoDB Atlas with proper security settings

## 🚀 Production Deployment

### Backend Production:
```bash
NODE_ENV=production npm start
```

### Frontend Production:
```bash
npm run build
# Deploy the dist/ folder to your hosting service
```

This completes the full integration between the React frontend and Node.js backend!
