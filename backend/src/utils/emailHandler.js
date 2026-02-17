const nodemailer = require("nodemailer");
const mg = require("./mailgun");

require("dotenv").config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false,
  // secure: process.env.EMAIL_SECURE === "true",
  // service: process.env.EMAIL_SERVICE,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

async function sendEmail(email, subject, html, attachments = []) {
  await transporter.sendMail({
    from: `"${process.env.COMPANY_NAME}" <${process.env.EMAIL_USER}>`,
    to: email,
    subject,
    html,
    attachments
  });
}


// async function sendEmail(email, subject, html, attachments = []) {
//   await mg.messages.create(
//     process.env.MAILGUN_DOMAIN,
//     {
//       from: `"${process.env.COMPANY_NAME}" <${process.env.MAILGUN_FROM_ADDRESS}>`,
//       to: email,
//       subject,
//       html,
//       attachments
//     }
//   );
// }

module.exports = sendEmail;

