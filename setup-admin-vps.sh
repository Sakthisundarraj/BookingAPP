#!/bin/bash

# Quick setup script for Admin Dashboard on VPS
# Run this script on your VPS to set up the admin dashboard

set -e

echo "=========================================="
echo "  ADMIN DASHBOARD SETUP FOR VPS"
echo "=========================================="
echo ""

# Detect project directory
if [ -d "/home/sphereb-nimbus/htdocs/nimbus.sphereb.cloud/Baan-Nimbus" ]; then
    PROJECT_DIR="/home/sphereb-nimbus/htdocs/nimbus.sphereb.cloud/Baan-Nimbus"
elif [ -d "/home/bn-user/htdocs/nimbus.sphereb.cloud/Baan-Nimbus" ]; then
    PROJECT_DIR="/home/bn-user/htdocs/nimbus.sphereb.cloud/Baan-Nimbus"
else
    echo "❌ Project directory not found. Please run this script from the project root."
    exit 1
fi

ADMIN_DIR="$PROJECT_DIR/admin"

echo "📁 Project directory: $PROJECT_DIR"
echo "📁 Admin directory: $ADMIN_DIR"
echo ""

# Step 1: Create admin/.env
echo "1️⃣  Setting up admin/.env..."
if [ ! -f "$ADMIN_DIR/.env" ]; then
    cat > "$ADMIN_DIR/.env" << EOF
VITE_API_URL=https://nimbus.sphereb.cloud
VITE_GOOGLE_CLIENT_ID=680881245710-3m1adkctj57tjhsmsvqnq1q2b2j07d2b.apps.googleusercontent.com
EOF
    echo "✅ Created admin/.env"
else
    # Update VITE_API_URL if it exists
    if grep -q "VITE_API_URL=" "$ADMIN_DIR/.env"; then
        sed -i 's|VITE_API_URL=.*|VITE_API_URL=https://nimbus.sphereb.cloud|' "$ADMIN_DIR/.env"
        echo "✅ Updated admin/.env with production API URL"
    else
        echo "VITE_API_URL=https://nimbus.sphereb.cloud" >> "$ADMIN_DIR/.env"
        echo "✅ Added VITE_API_URL to admin/.env"
    fi
fi

# Step 2: Install dependencies
echo ""
echo "2️⃣  Installing admin dependencies..."
cd "$ADMIN_DIR"
if [ ! -d "node_modules" ]; then
    npm install
    echo "✅ Dependencies installed"
else
    npm ci
    echo "✅ Dependencies updated"
fi

# Step 3: Build admin
echo ""
echo "3️⃣  Building admin dashboard..."
npm run build

if [ ! -d "dist" ] || [ ! -f "dist/index.html" ]; then
    echo "❌ Build failed! Check the error messages above."
    exit 1
fi

echo "✅ Admin dashboard built successfully"

# Step 4: Set permissions
echo ""
echo "4️⃣  Setting permissions..."
cd "$PROJECT_DIR"
sudo chown -R www-data:www-data "$ADMIN_DIR/dist" 2>/dev/null || sudo chown -R nginx:nginx "$ADMIN_DIR/dist" 2>/dev/null || echo "⚠️  Could not change ownership (may need sudo)"
sudo chmod -R 755 "$ADMIN_DIR/dist"
echo "✅ Permissions set"

# Step 5: Check Nginx configuration
echo ""
echo "5️⃣  Checking Nginx configuration..."
NGINX_CONFIG="/etc/nginx/sites-available/nimbus.sphereb.cloud"

if [ -f "$NGINX_CONFIG" ]; then
    if grep -q "location /admin" "$NGINX_CONFIG"; then
        echo "✅ Admin location found in Nginx config"
    else
        echo "⚠️  Admin location not found in Nginx config"
        echo ""
        echo "Please add this to your Nginx config ($NGINX_CONFIG):"
        echo ""
        echo "    location /admin {"
        echo "        alias $ADMIN_DIR/dist;"
        echo "        index index.html;"
        echo "        try_files \$uri \$uri/ /admin/index.html;"
        echo "    }"
        echo ""
        read -p "Press Enter to continue..."
    fi
else
    echo "⚠️  Nginx config not found at $NGINX_CONFIG"
    echo "Please configure Nginx manually to serve admin at /admin"
fi

# Step 6: Test and reload Nginx
echo ""
echo "6️⃣  Testing Nginx configuration..."
if sudo nginx -t 2>/dev/null; then
    echo "✅ Nginx configuration is valid"
    echo "🔄 Reloading Nginx..."
    sudo systemctl reload nginx 2>/dev/null || sudo service nginx reload 2>/dev/null
    echo "✅ Nginx reloaded"
else
    echo "⚠️  Nginx configuration test failed. Please check manually:"
    echo "   sudo nginx -t"
fi

# Summary
echo ""
echo "=========================================="
echo "  SETUP COMPLETE!"
echo "=========================================="
echo ""
echo "✅ Admin dashboard is ready!"
echo ""
echo "📍 Access the admin dashboard at:"
echo "   https://nimbus.sphereb.cloud/admin"
echo ""
echo "🔐 Default login credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "📝 To create a new admin account:"
echo "   cd backend"
echo "   node createAdmin.js your_username your_password"
echo ""
echo "🔄 If you need to rebuild admin:"
echo "   cd admin"
echo "   npm run build"
echo ""
