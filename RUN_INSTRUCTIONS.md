# 🚀 Quick Run Instructions

## Backend Setup

```bash
cd habit-backend
npm install
npm run prisma:migrate
npm start
```

**Backend will run on:** `http://localhost:5000`

## Frontend Setup

```bash
cd habit-frontend
npm install
npm run dev
```

**Frontend will run on:** `http://localhost:3000`

## 📋 Prerequisites

1. **Node.js** (v16 or higher)
2. **SQLite** (no install needed; runs as a local file via Prisma)
3. **npm** (comes with Node.js)

## 🔧 Environment Setup

### Backend (.env)
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRE=30d
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
```

## ✅ Test the Integration

1. **Start both servers** (in separate terminals)
2. **Open browser** to `http://localhost:3000`
3. **Sign up** for a new account
4. **Create habits** and track your progress!

## 🐛 Troubleshooting

- **First run**: Make sure you ran `npm run prisma:migrate` in `habit-backend`
- **Port conflicts**: Change ports in .env files
- **CORS errors**: Ensure both servers are running

For detailed integration guide, see `INTEGRATION_GUIDE.md`
