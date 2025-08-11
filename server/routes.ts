import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { twilioService } from "./services/twilioService";
import { nlpService } from "./services/nlpService";
import { reminderService } from "./services/reminderService";
import { insertReminderSchema, insertConversationSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize reminder service
  await reminderService.initializeScheduledReminders();

  // Twilio webhook endpoint for incoming WhatsApp messages
  app.post("/api/webhook/whatsapp", async (req, res) => {
    try {
      const { From, Body, MessageSid } = req.body;
      const phoneNumber = From.replace('whatsapp:', '');
      
      // Log incoming message
      await storage.createLog({
        level: 'INFO',
        message: `Webhook received from ${phoneNumber.replace(/\d{4}$/, '****')}`,
        metadata: { messageId: MessageSid, body: Body }
      });

      // Check if user exists and get their name
      let user = await storage.getUserByPhone(phoneNumber);
      
      // Handle name setup
      if (Body.toLowerCase().startsWith('my name is ')) {
        const name = Body.substring(11).trim();
        if (!user) {
          user = await storage.createUser({
            username: phoneNumber,
            password: 'whatsapp_user',
            phoneNumber: phoneNumber,
            preferredName: name,
          });
        } else {
          // Update existing user's name (would need update method in real implementation)
          user.preferredName = name;
        }
        
        const response = `Nice to meet you, ${name}! I'll address you by name from now on. Send me a reminder like 'remind me to call John tomorrow at 3pm' 🤖`;
        await twilioService.sendWhatsAppMessage(phoneNumber, response);
        await storage.createConversation({
          phoneNumber,
          userMessage: Body,
          botResponse: response,
          messageType: 'setup'
        });
        return res.status(200).send('OK');
      }
      
      const userName = user?.preferredName;

      if (!nlpService.isReminderRequest(Body)) {
        const greeting = userName ? `Hi ${userName}! ` : 'Hi! ';
        const nameSetup = userName ? '' : ' You can also send "my name is [YourName]" to set up personalized greetings.';
        const response = `${greeting}I'm your reminder bot. Send me a message like 'remind me to call John tomorrow at 3pm' and I'll help you schedule it!${nameSetup} 🤖`;
        
        await twilioService.sendWhatsAppMessage(phoneNumber, response);
        await storage.createConversation({
          phoneNumber,
          userMessage: Body,
          botResponse: response,
          messageType: 'query'
        });
        
        return res.status(200).send('OK');
      }

      const parsed = nlpService.parseReminder(Body);
      
      if (!parsed.isValid) {
        const response = "I couldn't understand the date and time. Please try again with a format like 'remind me to call John tomorrow at 3pm' 📅";
        
        await twilioService.sendWhatsAppMessage(phoneNumber, response);
        await storage.createConversation({
          phoneNumber,
          userMessage: Body,
          botResponse: response,
          messageType: 'error'
        });
        
        await storage.createLog({
          level: 'ERROR',
          message: `Failed to parse date: "${Body}"`,
          metadata: { phoneNumber, originalMessage: Body }
        });
        
        return res.status(200).send('OK');
      }

      // Create the reminder
      const reminder = await storage.createReminder({
        phoneNumber,
        reminderText: parsed.text,
        scheduledTime: parsed.scheduledTime,
        status: 'pending',
        originalMessage: Body,
        isRecurring: false,
      });

      // Schedule the reminder
      await reminderService.scheduleReminder(reminder.id);

      // Send confirmation
      const confirmation = nlpService.formatReminderConfirmation(parsed.text, parsed.scheduledTime, userName || undefined);
      await twilioService.sendWhatsAppMessage(phoneNumber, confirmation);

      // Log the conversation
      await storage.createConversation({
        phoneNumber,
        userMessage: Body,
        botResponse: confirmation,
        messageType: 'reminder'
      });

      res.status(200).send('OK');
    } catch (error) {
      console.error('Webhook error:', error);
      
      await storage.createLog({
        level: 'ERROR',
        message: `Webhook error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        metadata: { error: error instanceof Error ? error.stack : String(error) }
      });
      
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // API Routes for dashboard
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  app.get("/api/reminders", async (req, res) => {
    try {
      const reminders = await storage.getReminders();
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch reminders' });
    }
  });

  app.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversations();
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch conversations' });
    }
  });

  app.get("/api/logs", async (req, res) => {
    try {
      const { level } = req.query;
      const logs = await storage.getLogs(level as string);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch logs' });
    }
  });

  app.delete("/api/logs", async (req, res) => {
    try {
      await storage.clearLogs();
      res.json({ message: 'Logs cleared successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to clear logs' });
    }
  });

  app.delete("/api/reminders/:id", async (req, res) => {
    try {
      await reminderService.cancelReminder(req.params.id);
      res.json({ message: 'Reminder cancelled successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to cancel reminder' });
    }
  });

  // Test webhook endpoint
  app.post("/api/test-webhook", async (req, res) => {
    try {
      await storage.createLog({
        level: 'INFO',
        message: 'Webhook test successful',
        metadata: { timestamp: new Date().toISOString() }
      });
      res.json({ message: 'Webhook test successful' });
    } catch (error) {
      res.status(500).json({ error: 'Webhook test failed' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
