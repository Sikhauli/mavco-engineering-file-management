// services/smsService.js
const twilio = require('twilio');
const { normalizePhoneNumber } = require('../helpers/helper');

class SMSService {
  constructor() {
    // Use Account SID + Auth Token (working method from your example)
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
    
    // Initialize Twilio client with Account SID + Auth Token
    this.client = twilio(this.accountSid, this.authToken);
    
    console.log('📱 SMS Service initialized with Account SID + Auth Token');
    console.log(`  Account SID: ${this.accountSid?.substring(0, 10)}...`);
    console.log(`  From Number: ${this.fromNumber}`);
    console.log(`  Auth Token: ${this.authToken?.substring(0, 10)}...`);
  }

  /**
   * Send a single SMS
   * @param {string} to - Recipient phone number (E.164 format: +1234567890)
   * @param {string} message - SMS message body
   * @param {Object} options - Additional options (statusCallback, mediaUrl, etc.)
   * @returns {Promise<Object>} - SMS response object
   */
  async sendSMS(to, message, options = {}) {
    try {
      // Convert to E.164 if needed
      to = normalizePhoneNumber(to);

      // Validate phone number
      if (!this.isValidPhoneNumber(to)) {
        throw new Error('Invalid phone number format. Use E.164 format (e.g., +1234567890)');
      }

      // Validate message
      if (!message || message.length === 0) {
        throw new Error('Message cannot be empty');
      }

      console.log(`📤 Sending SMS to ${to}...`);
      console.log(`📝 Message: ${message.substring(0, 50)}${message.length > 50 ? '...' : ''}`);

      // Send SMS using the working method from your example
      const sms = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to: to,
        ...options
      });

      console.log(`✅ SMS sent successfully! SID: ${sms.sid}`);
      console.log(`📊 Status: ${sms.status}`);

      return {
        success: true,
        messageSid: sms.sid,
        status: sms.status,
        to: sms.to,
        from: sms.from,
        body: sms.body,
        dateCreated: sms.dateCreated,
        dateSent: sms.dateSent,
        errorCode: sms.errorCode,
        errorMessage: sms.errorMessage
      };
    } catch (error) {
      console.error('❌ SMS Service Error:', {
        message: error.message,
        code: error.code,
        status: error.status,
        moreInfo: error.moreInfo
      });
      
      return {
        success: false,
        error: error.message,
        code: error.code,
        status: error.status,
        moreInfo: error.moreInfo
      };
    }
  }

  /**
   * Send SMS to multiple recipients
   * @param {Array<string>} recipients - Array of phone numbers
   * @param {string} message - SMS message body
   * @param {Object} options - Additional options
   * @returns {Promise<Array>} - Array of results for each recipient
   */
  async sendBulkSMS(recipients, message, options = {}) {
    if (!Array.isArray(recipients) || recipients.length === 0) {
      throw new Error('Recipients must be a non-empty array');
    }

    console.log(`📤 Sending bulk SMS to ${recipients.length} recipients...`);

    const results = await Promise.all(
      recipients.map(async (to) => {
        const result = await this.sendSMS(to, message, options);
        return {
          to,
          ...result
        };
      })
    );

    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    
    console.log(`✅ Bulk SMS complete: ${successful} successful, ${failed} failed`);

    return results;
  }

  /**
   * Get message status
   * @param {string} messageSid - Twilio message SID
   * @returns {Promise<Object>} - Message status
   */
  async getMessageStatus(messageSid) {
    try {
      const message = await this.client.messages(messageSid).fetch();
      return {
        success: true,
        sid: message.sid,
        status: message.status,
        to: message.to,
        from: message.from,
        body: message.body,
        dateSent: message.dateSent,
        dateCreated: message.dateCreated,
        errorCode: message.errorCode,
        errorMessage: message.errorMessage
      };
    } catch (error) {
      console.error('Error fetching message status:', error);
      return {
        success: false,
        error: error.message,
        code: error.code
      };
    }
  }

  /**
   * Send an invitation SMS
   * @param {string} to - Recipient phone number
   * @param {string} name - Recipient name
   * @param {string} programme - Programme name
   * @param {string} email - Recipient email (for reference)
   * @param {string} customMessage - Custom message (optional)
   * @returns {Promise<Object>} - SMS response
   */
  async sendInvitationSMS(to, name, programme, email, customMessage = null) {
    // Build invitation message
    const message = customMessage || 
      `🎉 Congratulations ${name}! You've been accepted into ${programme || 'our programme'}. ` +
      `Please check your email (${email}) for detailed information and next steps.`;

    return await this.sendSMS(to, message);
  }

  /**
   * Send a notification SMS
   * @param {string} to - Recipient phone number
   * @param {string} subject - Notification subject
   * @param {string} details - Notification details
   * @returns {Promise<Object>} - SMS response
   */
  async sendNotification(to, subject, details) {
    const message = `📢 ${subject}\n${details}`;
    return await this.sendSMS(to, message);
  }

  /**
   * Send an alert SMS (for urgent notifications)
   * @param {string} to - Recipient phone number
   * @param {string} alert - Alert message
   * @param {string} priority - Priority level (high, medium, low)
   * @returns {Promise<Object>} - SMS response
   */
  async sendAlert(to, alert, priority = 'high') {
    const prefix = priority === 'high' ? '🚨 URGENT:' : '⚠️ Alert:';
    const message = `${prefix} ${alert}`;
    return await this.sendSMS(to, message);
  }

  /**
   * Send OTP (One-Time Password)
   * @param {string} to - Recipient phone number
   * @param {string} otp - OTP code
   * @param {number} expiryMinutes - Expiry in minutes
   * @returns {Promise<Object>} - SMS response
   */
  async sendOTP(to, otp, expiryMinutes = 10) {
    const message = `🔐 Your verification code is: ${otp}. This code will expire in ${expiryMinutes} minutes.`;
    return await this.sendSMS(to, message);
  }

  /**
   * Validate phone number format (E.164)
   * @param {string} phone - Phone number to validate
   * @returns {boolean} - True if valid
   */
  isValidPhoneNumber(phone) {
    // E.164 format: +[country code][number]
    // Example: +1234567890
    return /^\+[1-9]\d{1,14}$/.test(phone);
  }

  /**
   * Format phone number to E.164 format
   * @param {string} phone - Raw phone number
   * @param {string} countryCode - Country code (default: '1' for US)
   * @returns {string} - Formatted phone number
   */
  formatPhoneNumber(phone, countryCode = '1') {
    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, '');
    
    // If number doesn't start with country code, add it
    if (!cleaned.startsWith(countryCode)) {
      cleaned = countryCode + cleaned;
    }
    
    // Add + prefix
    return `+${cleaned}`;
  }

  /**
   * Check if Twilio credentials are configured
   * @returns {boolean} - True if configured
   */
  isConfigured() {
    return !!(this.accountSid && this.authToken && this.fromNumber);
  }

  /**
   * Get account information
   * @returns {Promise<Object>} - Account info
   */
  async getAccountInfo() {
    try {
      const account = await this.client.api.accounts(this.accountSid).fetch();
      return {
        success: true,
        friendlyName: account.friendlyName,
        status: account.status,
        type: account.type
      };
    } catch (error) {
      console.error('Error fetching account info:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Export singleton instance
module.exports = new SMSService();