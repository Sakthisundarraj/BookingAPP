#!/bin/bash

set -e

echo "🚀 Starting deployment on VPS..."

# -------------------------------------------------
# CONFIG
# -------------------------------------------------
PROJECT_DIR="/home/sphereb-nimbus/htdocs/nimbus.sphereb.cloud/Baan-Nimbus"
FRONTEND_DIR="$PROJECT_DIR/frontend"
BUILD_DIR="$FRONTEND_DIR/dist"

# -------------------------------------------------
# ENV CHECKS
# -------------------------------------------------
echo "👤 Running as user: $(whoami)"
echo "📁 Working directory: $(pwd)"

if ! command -v node >/dev/null 2>&1; then
  echo "❌ Node.js is not installed"
  exit 1
fi

NODE_VERSION=$(node -v)
NODE_MAJOR=$(echo "$NODE_VERSION" | sed 's/v//' | cut -d'.' -f1)

if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "❌ Node.js 20+ required"
  echo "Current version: $NODE_VERSION"
  exit 1
fi

echo "✅ Node.js version: $NODE_VERSION"
echo "✅ NPM version: $(npm -v)"

# -------------------------------------------------
# GO TO PROJECT
# -------------------------------------------------
cd "$PROJECT_DIR" || {
  echo "❌ Project directory not found: $PROJECT_DIR"
  exit 1
}

# -------------------------------------------------
# GIT UPDATE
# -------------------------------------------------
echo "📥 Updating repository..."
git fetch origin
git reset --hard origin/master || git reset --hard origin/main

# -------------------------------------------------
# ENVIRONMENT VARIABLES
# -------------------------------------------------
echo "🔧 Setting up environment variables..."

# Frontend .env
if [ ! -f "$FRONTEND_DIR/.env" ]; then
  echo "⚠️  Frontend .env not found, creating from example..."
  if [ -f "$FRONTEND_DIR/.env.example" ]; then
    cp "$FRONTEND_DIR/.env.example" "$FRONTEND_DIR/.env"
    # Update with production URL
    sed -i 's|VITE_API_URL=.*|VITE_API_URL=https://nimbus.sphereb.cloud|' "$FRONTEND_DIR/.env"
  else
    echo "VITE_API_URL=https://nimbus.sphereb.cloud" > "$FRONTEND_DIR/.env"
  fi
  echo "✅ Created frontend/.env"
else
  # Ensure API URL is set correctly
  if ! grep -q "VITE_API_URL=https://nimbus.sphereb.cloud" "$FRONTEND_DIR/.env"; then
    echo "🔧 Updating frontend/.env with production API URL..."
    if grep -q "VITE_API_URL=" "$FRONTEND_DIR/.env"; then
      sed -i 's|VITE_API_URL=.*|VITE_API_URL=https://nimbus.sphereb.cloud|' "$FRONTEND_DIR/.env"
    else
      echo "VITE_API_URL=https://nimbus.sphereb.cloud" >> "$FRONTEND_DIR/.env"
    fi
  fi
fi

# Ensure Google Client ID is set correctly in frontend
NEW_GOOGLE_CLIENT_ID="680881245710-3m1adkctj57tjhsmsvqnq1q2b2j07d2b.apps.googleusercontent.com"
if ! grep -q "VITE_GOOGLE_CLIENT_ID=$NEW_GOOGLE_CLIENT_ID" "$FRONTEND_DIR/.env"; then
    echo "🔧 Updating VITE_GOOGLE_CLIENT_ID in frontend..."
    if grep -q "VITE_GOOGLE_CLIENT_ID=" "$FRONTEND_DIR/.env"; then
        sed -i "s|VITE_GOOGLE_CLIENT_ID=.*|VITE_GOOGLE_CLIENT_ID=$NEW_GOOGLE_CLIENT_ID|" "$FRONTEND_DIR/.env"
    else
        echo "VITE_GOOGLE_CLIENT_ID=$NEW_GOOGLE_CLIENT_ID" >> "$FRONTEND_DIR/.env"
    fi
fi

# Admin .env
ADMIN_DIR="$PROJECT_DIR/admin"
if [ ! -f "$ADMIN_DIR/.env" ]; then
  echo "⚠️  Admin .env not found, creating from example..."
  if [ -f "$ADMIN_DIR/.env.example" ]; then
    cp "$ADMIN_DIR/.env.example" "$ADMIN_DIR/.env"
    sed -i 's|VITE_API_URL=.*|VITE_API_URL=https://nimbus.sphereb.cloud|' "$ADMIN_DIR/.env"
  else
    echo "VITE_API_URL=https://nimbus.sphereb.cloud" > "$ADMIN_DIR/.env"
  fi
  echo "✅ Created admin/.env"
else
  if ! grep -q "VITE_API_URL=https://nimbus.sphereb.cloud" "$ADMIN_DIR/.env"; then
    echo "🔧 Updating admin/.env with production API URL..."
    if grep -q "VITE_API_URL=" "$ADMIN_DIR/.env"; then
      sed -i 's|VITE_API_URL=.*|VITE_API_URL=https://nimbus.sphereb.cloud|' "$ADMIN_DIR/.env"
    else
      echo "VITE_API_URL=https://nimbus.sphereb.cloud" >> "$ADMIN_DIR/.env"
    fi
  fi
fi

# Backend .env
BACKEND_DIR="$PROJECT_DIR/backend"
if [ -f "$BACKEND_DIR/.env" ]; then
    # Define the correct key
    NEW_GOOGLE_CLIENT_ID="680881245710-3m1adkctj57tjhsmsvqnq1q2b2j07d2b.apps.googleusercontent.com"
    
    # Check if the correct key is already set
    if ! grep -q "GOOGLE_CLIENT_ID=$NEW_GOOGLE_CLIENT_ID" "$BACKEND_DIR/.env"; then
        echo "🔧 Updating GOOGLE_CLIENT_ID in backend..."
        
        # If any GOOGLE_CLIENT_ID exists, replace it
        if grep -q "GOOGLE_CLIENT_ID=" "$BACKEND_DIR/.env"; then
            sed -i "s|GOOGLE_CLIENT_ID=.*|GOOGLE_CLIENT_ID=$NEW_GOOGLE_CLIENT_ID|" "$BACKEND_DIR/.env"
        else
            # Otherwise append it
            echo "GOOGLE_CLIENT_ID=$NEW_GOOGLE_CLIENT_ID" >> "$BACKEND_DIR/.env"
        fi
        echo "⚠️  NOTE: You may need to restart the backend (pm2 restart all) for this to take effect."
    fi
fi

# -------------------------------------------------
# FRONTEND BUILD
# -------------------------------------------------
if [ ! -d "$FRONTEND_DIR" ]; then
  echo "❌ Frontend directory not found"
  exit 1
fi

cd "$FRONTEND_DIR"

echo "📦 Installing frontend dependencies..."
npm ci

echo "🏗️ Building frontend..."
npm run build

# -------------------------------------------------
# VERIFY FRONTEND BUILD
# -------------------------------------------------
if [ ! -f "$BUILD_DIR/index.html" ]; then
  echo "❌ Frontend build failed: index.html not found"
  exit 1
fi

echo "✅ Frontend build successful"

# -------------------------------------------------
# ADMIN BUILD
# -------------------------------------------------
ADMIN_DIR="$PROJECT_DIR/admin"
if [ ! -d "$ADMIN_DIR" ]; then
  echo "⚠️  Admin directory not found, skipping admin build"
else
  echo "📦 Installing admin dependencies..."
  cd "$ADMIN_DIR"
  npm ci

  echo "🏗️ Building admin dashboard..."
  npm run build

  # Verify admin build
  if [ ! -f "$ADMIN_DIR/dist/index.html" ]; then
    echo "❌ Admin build failed: index.html not found"
    exit 1
  fi

  echo "✅ Admin build successful"
  
  # Set permissions
  echo "🔐 Setting admin permissions..."
  chmod -R 755 "$ADMIN_DIR/dist"
fi

# -------------------------------------------------
# PERMISSIONS
# -------------------------------------------------
echo "🔐 Fixing permissions..."
chmod -R 755 "$BUILD_DIR"

# -------------------------------------------------
# NGINX RELOAD
# -------------------------------------------------
echo "🔄 Reloading Nginx..."
sudo nginx -t
sudo systemctl reload nginx

# -------------------------------------------------
# BACKEND DEPLOY
# -------------------------------------------------
BACKEND_DIR="$PROJECT_DIR/backend"
if [ -d "$BACKEND_DIR" ]; then
  echo "📦 Installing backend dependencies..."
  cd "$BACKEND_DIR"
  npm ci

  echo "🔄 Restarting backend service..."
  pm2 restart baannimbus-backend || pm2 start ecosystem.config.js
  echo "✅ Backend restarted successfully"
else
  echo "⚠️ Backend directory not found, skipping backend restart"
fi

echo "🎉 Deployment completed successfully!"
