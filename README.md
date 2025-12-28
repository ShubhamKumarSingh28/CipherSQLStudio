# CipherSQLStudio

A SQL learning platform for students to practice queries with real-time execution.

## Features

- Assignment listing and selection
- Interactive SQL editor with Monaco
- Real-time query execution against PostgreSQL
- Sample data viewer
- Hint system for guidance
- User authentication and progress tracking

## Tech Stack

- Frontend: React.js with SCSS
- Backend: Node.js & Express.js
- Database: PostgreSQL (sandbox) + MongoDB (data)
- Editor: Monaco Editor

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Configure your .env file
npm run seed
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## Environment Variables

See `.env.example` files for required configuration.

## Database Setup

1. Create PostgreSQL database: `ciphersqlstudio_app`
2. Configure MongoDB connection
3. Run seed script to populate sample assignments

## Usage

1. Browse available SQL assignments
2. Select an assignment to attempt
3. Write SQL queries in the editor
4. Execute queries and see results
5. Get hints when stuck
6. Track your progress

## License

MIT