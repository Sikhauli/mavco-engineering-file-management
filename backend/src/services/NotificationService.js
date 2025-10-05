// services/NotificationService.js
const nodemailer = require('nodemailer');

export class NotificationService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendPayslipNotification(employee, payslip) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: employee.personalEmail,
      subject: `Payslip Available - ${payslip.period.payDate.toLocaleDateString()}`,
      html: this.generatePayslipEmail(employee, payslip)
    };

    await this.transporter.sendMail(mailOptions);
  }

  async sendLeaveApprovalNotification(employee, leave) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: employee.personalEmail,
      subject: `Leave Request ${leave.status}`,
      html: this.generateLeaveEmail(employee, leave)
    };

    await this.transporter.sendMail(mailOptions);
  }

  generatePayslipEmail(employee, payslip) {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Your Payslip is Ready</h2>
        <p>Dear ${employee.personalDetails.firstName},</p>
        <p>Your payslip for the period ending ${payslip.period.endDate.toLocaleDateString()} is now available.</p>
        <div style="background: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Net Pay:</strong> R${payslip.totals.net.toLocaleString()}</p>
          <p><strong>Pay Date:</strong> ${payslip.period.payDate.toLocaleDateString()}</p>
        </div>
        <p>You can view and download your payslip from the employee portal.</p>
        <a href="${process.env.FRONTEND_URL}/employee/payslips" 
           style="background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Payslip
        </a>
      </div>
    `;
  }
}