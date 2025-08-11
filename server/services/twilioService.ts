import twilio from 'twilio';

export class TwilioService {
  private client: twilio.Twilio;

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN || process.env.TWILIO_TOKEN;
    
    if (!accountSid || !authToken) {
      throw new Error('Twilio credentials not found in environment variables');
    }
    
    this.client = twilio(accountSid, authToken);
  }

  async sendWhatsAppMessage(to: string, body: string): Promise<string> {
    try {
      const message = await this.client.messages.create({
        body,
        from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER || '+14155238886'}`,
        to: `whatsapp:${to}`,
      });
      
      return message.sid;
    } catch (error) {
      console.error('Error sending WhatsApp message:', error);
      throw error;
    }
  }

  async validateWebhook(signature: string, url: string, params: any): Promise<boolean> {
    const authToken = process.env.TWILIO_AUTH_TOKEN || process.env.TWILIO_TOKEN;
    if (!authToken) return false;
    
    return twilio.validateRequest(authToken, signature, url, params);
  }
}

export const twilioService = new TwilioService();
