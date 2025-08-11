import cron from 'node-cron';
import { storage } from '../storage';
import { twilioService } from './twilioService';

export class ReminderService {
  private scheduledJobs: Map<string, any> = new Map();

  async scheduleReminder(reminderId: string): Promise<void> {
    const reminder = await storage.getReminder(reminderId);
    if (!reminder) {
      console.error(`Reminder ${reminderId} not found`);
      return;
    }

    const cronExpression = this.dateToCronExpression(reminder.scheduledTime);
    
    const task = cron.schedule(cronExpression, async () => {
      await this.sendReminder(reminderId);
    }, {
      timezone: 'America/New_York' // Default timezone, could be configurable
    });

    this.scheduledJobs.set(reminderId, task);
    
    // Log the scheduling
    await storage.createLog({
      level: 'INFO',
      message: `Reminder scheduled: ${reminder.reminderText}`,
      metadata: { reminderId, scheduledTime: reminder.scheduledTime.toISOString() }
    });
  }

  async sendReminder(reminderId: string): Promise<void> {
    try {
      const reminder = await storage.getReminder(reminderId);
      if (!reminder) {
        console.error(`Reminder ${reminderId} not found`);
        return;
      }

      // Get user's preferred name
      const user = await storage.getUserByPhone(reminder.phoneNumber);
      const userName = user?.preferredName;
      const greeting = userName ? `${userName}, ` : '';
      
      const message = `🔔 ${greeting}Reminder: ${reminder.reminderText}`;
      
      await twilioService.sendWhatsAppMessage(reminder.phoneNumber, message);
      await storage.updateReminderStatus(reminderId, 'sent');

      // Clean up the scheduled job
      const task = this.scheduledJobs.get(reminderId);
      if (task) {
        task.destroy();
        this.scheduledJobs.delete(reminderId);
      }

      // Log successful reminder
      await storage.createLog({
        level: 'INFO',
        message: `Reminder sent successfully`,
        metadata: { reminderId, phoneNumber: reminder.phoneNumber }
      });
      
    } catch (error) {
      await storage.updateReminderStatus(reminderId, 'failed');
      await storage.createLog({
        level: 'ERROR',
        message: `Failed to send reminder: ${error instanceof Error ? error.message : 'Unknown error'}`,
        metadata: { reminderId }
      });
    }
  }

  private dateToCronExpression(date: Date): string {
    const minute = date.getMinutes();
    const hour = date.getHours();
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    // Create a cron expression for the specific date and time
    return `${minute} ${hour} ${day} ${month} *`;
  }

  async cancelReminder(reminderId: string): Promise<void> {
    const task = this.scheduledJobs.get(reminderId);
    if (task) {
      task.destroy();
      this.scheduledJobs.delete(reminderId);
    }
    
    await storage.deleteReminder(reminderId);
    
    await storage.createLog({
      level: 'INFO',
      message: `Reminder cancelled`,
      metadata: { reminderId }
    });
  }

  // Initialize scheduled reminders on service startup
  async initializeScheduledReminders(): Promise<void> {
    const reminders = await storage.getReminders();
    const pendingReminders = reminders.filter(r => 
      r.status === 'pending' && r.scheduledTime > new Date()
    );

    for (const reminder of pendingReminders) {
      await this.scheduleReminder(reminder.id);
    }

    console.log(`Initialized ${pendingReminders.length} pending reminders`);
  }
}

export const reminderService = new ReminderService();
