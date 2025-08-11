import { 
  type User, 
  type InsertUser, 
  type Reminder, 
  type InsertReminder,
  type Conversation,
  type InsertConversation,
  type SystemLog,
  type InsertSystemLog
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Reminders
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  getReminder(id: string): Promise<Reminder | undefined>;
  getReminders(): Promise<Reminder[]>;
  getRemindersByPhone(phoneNumber: string): Promise<Reminder[]>;
  updateReminderStatus(id: string, status: string): Promise<void>;
  deleteReminder(id: string): Promise<void>;
  
  // Conversations
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversations(): Promise<Conversation[]>;
  getConversationsByPhone(phoneNumber: string): Promise<Conversation[]>;
  
  // System Logs
  createLog(log: InsertSystemLog): Promise<SystemLog>;
  getLogs(level?: string): Promise<SystemLog[]>;
  clearLogs(): Promise<void>;
  
  // Stats
  getStats(): Promise<{
    activeReminders: number;
    totalMessages: number;
    successRate: number;
    activeUsers: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private reminders: Map<string, Reminder>;
  private conversations: Map<string, Conversation>;
  private logs: Map<string, SystemLog>;

  constructor() {
    this.users = new Map();
    this.reminders = new Map();
    this.conversations = new Map();
    this.logs = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.phoneNumber === phoneNumber,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      phoneNumber: insertUser.phoneNumber || null,
      preferredName: insertUser.preferredName || null,
    };
    this.users.set(id, user);
    return user;
  }

  async createReminder(insertReminder: InsertReminder): Promise<Reminder> {
    const id = randomUUID();
    const reminder: Reminder = {
      ...insertReminder,
      id,
      createdAt: new Date(),
      status: insertReminder.status || 'pending',
      isRecurring: insertReminder.isRecurring || false,
      cronExpression: insertReminder.cronExpression || null,
    };
    this.reminders.set(id, reminder);
    return reminder;
  }

  async getReminder(id: string): Promise<Reminder | undefined> {
    return this.reminders.get(id);
  }

  async getReminders(): Promise<Reminder[]> {
    return Array.from(this.reminders.values());
  }

  async getRemindersByPhone(phoneNumber: string): Promise<Reminder[]> {
    return Array.from(this.reminders.values()).filter(
      (reminder) => reminder.phoneNumber === phoneNumber
    );
  }

  async updateReminderStatus(id: string, status: string): Promise<void> {
    const reminder = this.reminders.get(id);
    if (reminder) {
      reminder.status = status;
      this.reminders.set(id, reminder);
    }
  }

  async deleteReminder(id: string): Promise<void> {
    this.reminders.delete(id);
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = {
      ...insertConversation,
      id,
      timestamp: new Date(),
      messageType: insertConversation.messageType || 'reminder',
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async getConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values()).sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }

  async getConversationsByPhone(phoneNumber: string): Promise<Conversation[]> {
    return Array.from(this.conversations.values())
      .filter((conv) => conv.phoneNumber === phoneNumber)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async createLog(insertLog: InsertSystemLog): Promise<SystemLog> {
    const id = randomUUID();
    const log: SystemLog = {
      ...insertLog,
      id,
      timestamp: new Date(),
      metadata: insertLog.metadata || null,
    };
    this.logs.set(id, log);
    return log;
  }

  async getLogs(level?: string): Promise<SystemLog[]> {
    const logs = Array.from(this.logs.values());
    if (level) {
      return logs.filter((log) => log.level === level);
    }
    return logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async clearLogs(): Promise<void> {
    this.logs.clear();
  }

  async getStats(): Promise<{
    activeReminders: number;
    totalMessages: number;
    successRate: number;
    activeUsers: number;
  }> {
    const reminders = Array.from(this.reminders.values());
    const conversations = Array.from(this.conversations.values());
    const uniquePhones = new Set(conversations.map(c => c.phoneNumber));
    
    const activeReminders = reminders.filter(r => r.status === 'pending').length;
    const sentReminders = reminders.filter(r => r.status === 'sent').length;
    const totalReminders = reminders.length;
    
    return {
      activeReminders,
      totalMessages: conversations.length,
      successRate: totalReminders > 0 ? (sentReminders / totalReminders) * 100 : 100,
      activeUsers: uniquePhones.size,
    };
  }
}

export const storage = new MemStorage();
