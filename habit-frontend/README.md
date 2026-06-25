# Habit Frontend

A modern React.js (Vite) frontend application for habit tracking with a clean, responsive UI built with Tailwind CSS.

## Features

- User Authentication (Login/Signup)
- Protected Dashboard Route
- Habit Management (Create, Delete, Complete)
- Streak Tracking with Visual Indicators
- Responsive Design
- Clean Modern UI with Tailwind CSS
- Real-time Updates
- Form Validation
- Error Handling

## Tech Stack

- React.js 18
- Vite (Build Tool)
- React Router (Navigation)
- Tailwind CSS (Styling)
- Axios (HTTP Client)

## Project Structure

```
src/
├── components/
│   ├── HabitCard.jsx     # Individual habit display component
│   └── Navbar.jsx        # Navigation component
├── pages/
│   ├── Login.jsx         # Login page
│   ├── Signup.jsx        # Signup page
│   └── Dashboard.jsx     # Main dashboard with habit management
├── api/
│   └── api.js            # API service with axios configuration
├── App.jsx               # Main app component with routing
├── main.jsx              # App entry point
└── index.css             # Global styles and Tailwind imports
```

## Installation

1. Navigate to the `habit-frontend` directory
2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update the `.env` file with your backend URL:
```
VITE_API_URL=http://localhost:5000
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

### Authentication
- **Login**: Use existing credentials to access the dashboard
- **Signup**: Create a new account to start tracking habits
- JWT tokens are stored in localStorage for session persistence

### Dashboard Features
- **View Habits**: See all your active habits with current streaks
- **Add New Habit**: Create habits with name, description, and frequency (daily/weekly)
- **Complete Habits**: Mark habits as completed to maintain streaks
- **Delete Habits**: Remove habits you no longer want to track
- **Streak Visualization**: Color-coded streak indicators (gray → yellow → blue → green)

### Streak System
- **0 days**: Gray color
- **1-2 days**: Yellow color
- **3-6 days**: Blue color
- **7+ days**: Green color (success!)

## API Integration

The frontend connects to the backend API through a centralized API service (`src/api/api.js`):

- **Automatic token injection** for authenticated requests
- **Error handling** with automatic logout on 401 responses
- **Request/response interceptors** for consistent API communication

## Responsive Design

The application is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Styling

The project uses Tailwind CSS with custom utility classes:
- `.btn-primary`, `.btn-secondary`, `.btn-success`, `.btn-danger`
- `.input` - Form input styling
- `.card` - Card component styling

### Custom Colors

Extended Tailwind palette with:
- `primary` - Blue color scheme for primary actions
- `success` - Green color scheme for success states

## Environment Variables

- `VITE_API_URL` - Backend API URL (default: http://localhost:5000)

## Build Process

The application is built with Vite for:
- Fast development server
- Hot Module Replacement (HMR)
- Optimized production builds
- Modern JavaScript features

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Security Features

- JWT token storage in localStorage
- Protected routes with authentication checks
- Automatic logout on token expiration
- Input validation and sanitization

## Performance

- Lazy loading of components
- Optimized bundle size with Vite
- Efficient re-renders with React hooks
- Minimal external dependencies
