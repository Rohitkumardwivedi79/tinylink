# TinyLink - URL Shortener

A full-stack URL shortener application built with Node.js/Express backend and Next.js frontend.

## Features

- Create short links with custom or auto-generated codes
- View all links in a dashboard with search functionality
- Track click statistics and last clicked timestamps
- Delete links
- Responsive design with TailwindCSS
- PostgreSQL database with direct SQL queries

## Project Structure

```
tinylink/
├── tinylink-backend/          # Node.js/Express API server
│   ├── server.js             # Main server file
│   ├── db.js                 # Database connection
│   ├── utils/validation.js   # Validation utilities
│   ├── scripts/init-db.js    # Database initialization
│   └── package.json
└── tinylink-frontend/         # Next.js React application
    ├── pages/                # Next.js pages
    ├── components/           # React components
    ├── lib/api.js           # API client functions
    ├── styles/globals.css   # Global styles
    └── package.json
```

## Setup Instructions

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd tinylink-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:
```
DATABASE_URL=postgresql://username:password@localhost:5432/tinylink
BASE_URL=http://localhost:3001
PORT=3001
```

5. Initialize database:
```bash
npm run init-db
```

6. Start the server:
```bash
npm run dev
```

The backend will run on http://localhost:3001

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd tinylink-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env.local
```

4. Update `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on http://localhost:3000

## API Endpoints

### Backend API

- `POST /api/links` - Create a short link
- `GET /api/links` - List all links
- `GET /api/links/:code` - Get link statistics
- `DELETE /api/links/:code` - Delete a link
- `GET /:code` - Redirect to target URL (302)
- `GET /healthz` - Health check

### Request/Response Examples

**Create Link:**
```bash
curl -X POST http://localhost:3001/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com", "code": "abc123"}'
```

**List Links:**
```bash
curl http://localhost:3001/api/links
```

## Database Schema

```sql
CREATE TABLE links (
  id SERIAL PRIMARY KEY,
  code VARCHAR(10) UNIQUE NOT NULL,
  url TEXT NOT NULL,
  clicks INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  last_clicked TIMESTAMP
);
```

## Deployment

### Backend Deployment (Render/Railway)

1. Create a new service on Render or Railway
2. Connect your repository
3. Set environment variables:
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `BASE_URL`: Your deployed backend URL
   - `PORT`: 3001 (or platform default)
4. Deploy and run database initialization

### Frontend Deployment (Vercel)

1. Create a new project on Vercel
2. Connect your repository
3. Set build settings:
   - Build Command: `npm run build`
   - Output Directory: `.next`
4. Set environment variables:
   - `NEXT_PUBLIC_API_URL`: Your deployed backend URL
5. Deploy

## Development

### Running Tests

Backend:
```bash
cd tinylink-backend
npm test
```

Frontend:
```bash
cd tinylink-frontend
npm test
```

### Code Validation

- Short codes must match pattern `[A-Za-z0-9]{6,8}`
- URLs must be valid according to URL constructor
- Duplicate codes return HTTP 409
- Deleted links return HTTP 404 on redirect

## License

MIT License