# WhatsApp Reminder Bot

A personal WhatsApp reminder bot that uses natural language processing to schedule and send automated reminders.

## Features

- 🤖 Natural language parsing ("remind me to call John tomorrow at 3pm")
- 👤 Personalized greetings (addresses you by name)
- 📱 WhatsApp integration via Twilio
- 📊 Admin dashboard for monitoring
- ⏰ Cron-based scheduling
- 💾 In-memory storage (easily switchable to database)

## Quick Setup

### 1. Environment Variables
Create these environment variables:
```
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_NUMBER=your_twilio_whatsapp_number
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Set Up Twilio Webhook
Point your Twilio WhatsApp webhook to:
```
https://your-deployed-url.com/api/webhook/whatsapp
```

## Usage

1. **Set your name**: Send `"my name is [YourName]"` to the bot
2. **Create reminders**: Send `"remind me to [task] [time]"`
3. **View dashboard**: Open the web interface to monitor activity

## Deployment

This app is configured for Railway deployment with automatic builds from GitHub.

## Architecture

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Express.js + TypeScript
- **WhatsApp**: Twilio API
- **NLP**: chrono-node for date parsing
- **Scheduling**: node-cron
- **Storage**: In-memory (configurable)

## License

MIT License