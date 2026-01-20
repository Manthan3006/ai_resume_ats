#!/bin/bash

echo "🚀 Installing AI Resume Builder..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "📦 Installing dependencies..."

# Install root dependencies
npm install

# Install server dependencies
echo "📦 Installing server dependencies..."
cd server && npm install && cd ..

# Install client dependencies
echo "📦 Installing client dependencies..."
cd client && npm install && cd ..

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p uploads output templates/previews

# Copy environment file
echo "⚙️ Setting up environment..."
if [ ! -f server/.env ]; then
    cp server/.env.example server/.env
    echo "✅ Environment file created at server/.env"
    echo "⚠️  Please add your API keys to server/.env"
else
    echo "✅ Environment file already exists"
fi

echo ""
echo "🎉 Installation complete!"
echo ""
echo "📋 Next steps:"
echo "1. Add your Gemini API key to server/.env"
echo "2. Run 'npm run dev' to start the development server"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "🔧 Available commands:"
echo "  npm run dev      - Start development servers"
echo "  npm run build    - Build for production"
echo "  npm start        - Start production server"
echo ""