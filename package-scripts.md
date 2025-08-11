# Railway Deployment Guide

## Step 1: Create GitHub Repository

1. Go to GitHub.com and create a new repository
2. Name it something like `whatsapp-reminder-bot`
3. Make it **public** (required for Railway free tier)
4. Don't initialize with README (we already have one)

## Step 2: Connect Replit to GitHub

1. In Replit, click the version control icon (Git) in the left sidebar
2. Click "Create a Git repository"
3. Connect to your GitHub account
4. Push your code to the new repository

## Step 3: Deploy to Railway

1. Go to [railway.app](https://railway.app)
2. Sign up with your GitHub account
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your `whatsapp-reminder-bot` repository
5. Railway will automatically detect it's a Node.js app

## Step 4: Add Environment Variables

In Railway dashboard:
1. Go to your project → Variables tab
2. Add these variables:
   ```
   TWILIO_ACCOUNT_SID=your_account_sid
   TWILIO_AUTH_TOKEN=your_auth_token  
   TWILIO_WHATSAPP_NUMBER=your_whatsapp_number
   NODE_ENV=production
   ```

## Step 5: Get Your Webhook URL

1. After deployment, Railway gives you a URL like: `https://your-app.railway.app`
2. Your webhook URL will be: `https://your-app.railway.app/api/webhook/whatsapp`

## Step 6: Update Twilio Webhook

1. Go to Twilio Console → Messaging → Settings → WhatsApp sandbox settings
2. Set webhook URL to your Railway URL
3. Test by sending a WhatsApp message!

## Development Workflow

1. **Develop on Replit** - Make changes here
2. **Commit & Push** - Use Replit's Git integration  
3. **Auto-deploy** - Railway automatically redeploys on push
4. **Monitor** - Check Railway logs for any issues

Your bot will be live 24/7 for free!