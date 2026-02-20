#!/bin/bash

# Script to set up environment variables on VPS
# Run this on your VPS after cloning the repository

PROJECT_DIR="/home/sphereb-bn/htdocs/nimbus.sphereb.cloud/Baan-Nimbus"
FRONTEND_DIR="$PROJECT_DIR/frontend"
ADMIN_DIR="$PROJECT_DIR/admin"
BACKEND_DIR="$PROJECT_DIR/backend"

echo "🔧 Setting up environment variables for production..."

# Frontend .env
echo "📝 Creating frontend/.env..."
cat > "$FRONTEND_DIR/.env" << EOF
VITE_API_URL=https://nimbus.sphereb.cloud
EOF
echo "✅ Frontend .env created"

# Admin .env
echo "📝 Creating admin/.env..."
cat > "$ADMIN_DIR/.env" << EOF
VITE_API_URL=https://nimbus.sphereb.cloud
EOF
echo "✅ Admin .env created"

# Backend .env (if it doesn't exist, create a template)
if [ ! -f "$BACKEND_DIR/.env" ]; then
  echo "⚠️  Backend .env not found. Creating template..."
  echo "📝 Please update backend/.env with your MongoDB and other credentials"
  cat > "$BACKEND_DIR/.env" << EOF
# Database
MONGO_URI=your_mongodb_connection_string

# Server
PORT=5000

# JWT Secret
JWT_SECRET=your_jwt_secret_here

# Google OAuth (optional)
GOOGLE_CLIENT_ID=

# Razorpay Payment (optional)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# Email (optional)
EMAIL_USER=
EMAIL_PASS=

# Twilio WhatsApp (optional)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_NUMBER=
EOF
  echo "✅ Backend .env template created - PLEASE UPDATE IT!"
else
  echo "✅ Backend .env already exists"
fi

echo ""
echo "✅ Environment setup complete!"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your actual credentials"
echo "2. Rebuild frontend: cd frontend && npm run build"
echo "3. Rebuild admin: cd admin && npm run build"
echo "4. Restart PM2: pm2 restart all"
