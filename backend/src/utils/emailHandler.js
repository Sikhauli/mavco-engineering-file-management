const nodemailer = require("nodemailer");
const sgMail = require('@sendgrid/mail');
const mg = require("./mailgun");

require("dotenv").config();

// Initialize SendGrid with your API key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendEmail(email, subject, html, attachments = []) {
  try {
    // Format attachments for SendGrid if any
    const formattedAttachments = attachments.map(att => ({
      content: att.content,
      filename: att.filename,
      type: att.contentType,
      disposition: 'attachment'
    }));

    const msg = {
      to: email,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL,
        name: process.env.COMPANY_NAME
      },
      subject: subject,
      html: html,
      attachments: formattedAttachments.length > 0 ? formattedAttachments : undefined
    };

    const response = await sgMail.send(msg);
    console.log(`Email sent successfully to ${email}`);
    return response;
  } catch (error) {
    console.error(`Error sending email to ${email}:`, error);
    if (error.response) {
      console.error('SendGrid error details:', error.response.body);
    }
    throw error;
  }
}

module.exports = sendEmail;

