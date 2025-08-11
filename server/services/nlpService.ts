import * as chrono from 'chrono-node';

export interface ParsedReminder {
  text: string;
  scheduledTime: Date;
  isValid: boolean;
  confidence: number;
}

export class NLPService {
  parseReminder(message: string): ParsedReminder {
    // Remove common reminder prefixes
    const cleanMessage = message
      .replace(/^(remind me to?|set a reminder to?|reminder to?)/i, '')
      .trim();

    // Parse the date/time from the message
    const results = chrono.parse(cleanMessage, new Date(), { forwardDate: true });
    
    if (results.length === 0) {
      return {
        text: cleanMessage,
        scheduledTime: new Date(),
        isValid: false,
        confidence: 0,
      };
    }

    const result = results[0];
    const scheduledTime = result.start.date();
    
    // Extract the reminder text (everything before the time reference)
    let reminderText = cleanMessage;
    if (result.index > 0) {
      reminderText = cleanMessage.substring(0, result.index).trim();
    }
    
    // If no reminder text was extracted, use the original clean message
    if (!reminderText) {
      reminderText = cleanMessage.replace(result.text, '').trim();
    }

    // Ensure the scheduled time is in the future
    const now = new Date();
    if (scheduledTime <= now) {
      // If the time has passed today, schedule for tomorrow
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }

    return {
      text: reminderText || 'Reminder',
      scheduledTime,
      isValid: true,
      confidence: result.start.get('year') ? 0.9 : 0.7,
    };
  }

  isReminderRequest(message: string): boolean {
    const reminderKeywords = [
      'remind me',
      'reminder',
      'schedule',
      'set a reminder',
      'alert me',
      'notify me',
    ];
    
    const lowerMessage = message.toLowerCase();
    return reminderKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  formatReminderConfirmation(reminderText: string, scheduledTime: Date, userName?: string): string {
    const dateStr = scheduledTime.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    
    const timeStr = scheduledTime.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    const greeting = userName ? `Hey ${userName}! ` : '';
    return `✅ ${greeting}Got it! I'll remind you to "${reminderText}" on ${dateStr} at ${timeStr}`;
  }
}

export const nlpService = new NLPService();
