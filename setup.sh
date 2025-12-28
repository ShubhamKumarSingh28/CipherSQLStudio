#!/bin/bash

echo "🚀 Setting up CipherSQLStudio..."

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install

echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Configure your .env files with actual database credentials"
echo "2. Create PostgreSQL database: ciphersqlstudio_app"
echo "3. Seed sample data: cd backend && npm run seed"
echo "4. Start backend: cd backend && npm run dev"
echo "5. Start frontend: cd frontend && npm start"
echo ""
echo "🌐 Application will be available at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"