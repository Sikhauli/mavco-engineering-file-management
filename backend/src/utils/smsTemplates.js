/**
 * SMS Templates for different notification types
 */
const smsTemplates = {
    /**
     * Invitation template
     */
    invitation: (name, programme, email) => {
      return `🎉 Congratulations ${name}! You've been accepted into ${programme || 'our programme'}. Check your email (${email}) for details.`;
    },
  
    /**
     * Application received template
     */
    applicationReceived: (name, applicationId) => {
      return `✅ Thank you ${name}! Your application (${applicationId}) has been received. We'll review it and get back to you soon.`;
    },
  
    /**
     * Application status update template
     */
    statusUpdate: (name, status, applicationId) => {
      const statusMessages = {
        'under-review': 'is now under review',
        'interview-scheduled': 'has been shortlisted for an interview',
        'accepted': 'has been accepted! 🎉',
        'rejected': 'has been reviewed'
      };
      
      const statusMessage = statusMessages[status] || `is now ${status}`;
      return `📋 ${name}, your application (${applicationId}) ${statusMessage}. Check your email for more details.`;
    },
  
    /**
     * Interview scheduled template
     */
    interviewScheduled: (name, date, time, location) => {
      return `📅 ${name}, your interview is scheduled for ${date} at ${time} in ${location}. Please confirm your attendance.`;
    },
  
    /**
     * Reminder template
     */
    reminder: (name, event, date) => {
      return `⏰ Reminder ${name}: ${event} is scheduled for ${date}. Please be prepared.`;
    },
  
    /**
     * Custom template with fallback
     */
    custom: (message, name = '') => {
      return name ? `${message}` : message;
    }
  };
  
  module.exports = smsTemplates;