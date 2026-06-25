# 🚀 Final Working Commands

## 📋 Prerequisites
- Node.js (v16 or higher)
- SQLite (no install needed; uses a local file via Prisma)
- npm (comes with Node.js)

---

## 🔧 Backend Setup & Run

```bash
# Navigate to backend directory
cd habit-backend

# Install all dependencies
npm install

# Initialize SQLite database (first time only)
npm run prisma:migrate

# Start development server with auto-reload
npm run dev

# OR start production server
npm start
```

**Backend will run on:** `http://localhost:5000`

---

## ⚛️ Frontend Setup & Run

```bash
# Navigate to frontend directory
cd habit-frontend

# Install all dependencies
npm install

# Start development server
npm run dev

# OR build for production
npm run build

# OR preview production build
npm run preview
```

**Frontend will run on:** `http://localhost:3000`

---

## 🗄️ MongoDB Setup
## 🗄️ Database Setup (SQLite)

SQLite is file-based. No separate database server is required.

On first run, create the DB and tables with:
```bash
npm run prisma:migrate
```

---

## 🔑 Environment Configuration

### Backend Environment (`habit-backend/.env`)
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

### Frontend Environment (`habit-frontend/.env`)
```env
# API Configuration
VITE_API_URL=http://localhost:5000
```

---

## 🎯 Quick Start (Both Servers)

### Terminal 1 - Backend
```bash
cd habit-backend
npm install
npm start
```

### Terminal 2 - Frontend
```bash
cd habit-frontend
npm install
npm run dev
```

### Access Application
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000`
- **Health Check**: `http://localhost:5000/health`

---

## 🧪 Testing the Application

### 1. Test Authentication
1. Open `http://localhost:3000`
2. Click "Create a new account"
3. Fill signup form → Should redirect to dashboard
4. Logout → Should redirect to login

### 2. Test Habit Management
1. Login to dashboard
2. Click "Add New Habit"
3. Create habit → Should appear in list
4. Click "Mark as Completed" → Streak should update
5. Click "Delete" → Habit should be removed

### 3. Test API Endpoints
```bash
# Test health endpoint
curl http://localhost:5000/health

# Test signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

---

## 🐛 Troubleshooting Commands

### Check if ports are in use
```bash
# Windows
netstat -ano | findstr :5000
netstat -ano | findstr :3000

# macOS/Linux
lsof -i :5000
lsof -i :3000
```

### Kill processes on ports
```bash
# Windows (replace PID with actual process ID)
taskkill /PID <PID> /F

# macOS/Linux
kill -9 <PID>
```

### Clear npm cache
```bash
npm cache clean --force
```

### Reinstall dependencies
```bash
# Backend
cd habit-backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd habit-frontend
rm -rf node_modules package-lock.json
npm install
```

---

## 📦 Production Deployment Commands

### Backend Production
```bash
cd habit-backend
npm install --production
NODE_ENV=production npm start
```

### Frontend Production
```bash
cd habit-frontend
npm install
npm run build
# Deploy the 'dist' folder to your hosting service
```

---

## 🔍 Verification Commands

### Check backend is running
```bash
curl http://localhost:5000/health
```

### Check frontend is running
```bash
curl http://localhost:3000
```

### Check MongoDB connection
SQLite uses a local file, so there is no separate connection check required.

---

## 📱 Application URLs

- **Main Application**: `http://localhost:3000`
- **Login Page**: `http://localhost:3000/login`
- **Signup Page**: `http://localhost:3000/signup`
- **Dashboard**: `http://localhost:3000/dashboard`
- **API Base URL**: `http://localhost:5000`
- **Health Check**: `http://localhost:5000/health`

---

## 🎉 Success Indicators

### Backend Success
```
Server running in development mode on port 5000
MongoDB Connected: localhost
```

### Frontend Success
```
VITE v5.0.8  ready in 500 ms
➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

### Application Working
- Login/signup forms work
- Dashboard loads with habits
- Add/delete/complete habits work
- Streak counts update correctly
- Navigation between pages works

---

**🚀 Your Habit Builder application is now ready to run!**
