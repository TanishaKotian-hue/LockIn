const nodemailer = require('nodemailer');

/**
 * sendEmail({ to, subject, html })
 * Sends an email via SMTP. If SMTP is not configured, logs to console.
 */
const sendEmail = async ({ to, subject, html }) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

  // If SMTP is not configured, log the email to console
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.log('📧 [Email — SMTP not configured, logging instead]');
    console.log(`  To:      ${to}`);
    console.log(`  Subject: ${subject}`);
    console.log(`  Body:    ${html}`);
    return { messageId: 'console-log-only' };
  }

  const transporter = nodemailer.createTransporter({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465, // true for 465, false for others
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const mailOptions = {
    from: SMTP_FROM || 'noreply@lockin.com',
    to,
    subject,
    html,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`📧 Email sent: ${info.messageId}`);
  return info;
};

module.exports = sendEmail;
