# PowerShell script to help set up .env file
Write-Host "=== Baan Nimbus Backend Environment Setup ===" -ForegroundColor Green
Write-Host ""

# Check if .env exists
if (Test-Path ".env") {
    Write-Host "⚠️  .env file already exists!" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/n)"
    if ($overwrite -ne "y") {
        Write-Host "Cancelled." -ForegroundColor Red
        exit
    }
}

Write-Host "Please provide the following information:" -ForegroundColor Cyan
Write-Host ""

# MongoDB URI
Write-Host "MongoDB Connection:" -ForegroundColor Yellow
Write-Host "1. Local MongoDB: mongodb://localhost:27017/baannimbus"
Write-Host "2. MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/baannimbus"
Write-Host ""
$mongoUri = Read-Host "Enter your MONGO_URI (or press Enter for local)"

if ([string]::IsNullOrWhiteSpace($mongoUri)) {
    $mongoUri = "mongodb://localhost:27017/baannimbus"
}

# Other required variables
$port = Read-Host "Enter PORT (default: 5000)"
if ([string]::IsNullOrWhiteSpace($port)) {
    $port = "5000"
}

$jwtSecret = Read-Host "Enter JWT_SECRET (or press Enter to generate)"
if ([string]::IsNullOrWhiteSpace($jwtSecret)) {
    $jwtSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
    Write-Host "Generated JWT_SECRET: $jwtSecret" -ForegroundColor Green
}

$googleClientId = Read-Host "Enter GOOGLE_CLIENT_ID (optional, press Enter to skip)"
$razorpayKeyId = Read-Host "Enter RAZORPAY_KEY_ID (optional, press Enter to skip)"
$razorpayKeySecret = Read-Host "Enter RAZORPAY_KEY_SECRET (optional, press Enter to skip)"
$emailUser = Read-Host "Enter EMAIL_USER (optional, press Enter to skip)"
$emailPass = Read-Host "Enter EMAIL_PASS (optional, press Enter to skip)"
$twilioAccountSid = Read-Host "Enter TWILIO_ACCOUNT_SID (optional, press Enter to skip)"
$twilioAuthToken = Read-Host "Enter TWILIO_AUTH_TOKEN (optional, press Enter to skip)"
$twilioWhatsappNumber = Read-Host "Enter TWILIO_WHATSAPP_NUMBER (optional, press Enter to skip)"

# Create .env content
$envContent = @"
# Database
MONGO_URI=$mongoUri

# Server
PORT=$port

# JWT Secret
JWT_SECRET=$jwtSecret

# Google OAuth
GOOGLE_CLIENT_ID=$googleClientId

# Razorpay Payment
RAZORPAY_KEY_ID=$razorpayKeyId
RAZORPAY_KEY_SECRET=$razorpayKeySecret

# Email (Gmail)
EMAIL_USER=$emailUser
EMAIL_PASS=$emailPass

# Twilio (WhatsApp)
TWILIO_ACCOUNT_SID=$twilioAccountSid
TWILIO_AUTH_TOKEN=$twilioAuthToken
TWILIO_WHATSAPP_NUMBER=$twilioWhatsappNumber
"@

# Write to .env file
$envContent | Out-File -FilePath ".env" -Encoding utf8 -NoNewline

Write-Host ""
Write-Host "✅ .env file created successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Make sure MongoDB is running or your Atlas connection is valid"
Write-Host "2. Run: node createAdmin.js"
Write-Host ""

