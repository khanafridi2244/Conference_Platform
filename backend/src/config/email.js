import nodemailer from 'nodemailer';
import { ENV } from './env.js';

let transporter = null;

export const isSmtpConfigured = () => Boolean(ENV.SMTP_USER && ENV.SMTP_PASS);

export const getEmailTransporter = () => {
  if (!transporter) {
    if (isSmtpConfigured()) {
      const isPort465 = Number(ENV.SMTP_PORT) === 465;
      transporter = nodemailer.createTransport({
        host: ENV.SMTP_HOST,
        port: ENV.SMTP_PORT,
        secure: ENV.SMTP_SECURE || isPort465,
        auth: {
          user: ENV.SMTP_USER,
          pass: ENV.SMTP_PASS,
        },
      });
    } else {
      // Simulated logger transporter when SMTP credentials are not configured
      transporter = {
        sendMail: async (mailOptions) => {
          console.warn('[Email Simulation] SMTP_USER/SMTP_PASS not configured; email was not sent externally.');
          console.log(`  To: ${mailOptions.to}`);
          console.log(`  Subject: ${mailOptions.subject}`);
          return { messageId: `simulated-${Date.now()}`, simulated: true };
        },
        verify: async () => false,
      };
    }
  }
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const mailer = getEmailTransporter();
  const fromAddress =
    process.env.SMTP_FROM ||
    (ENV.SMTP_USER ? `Confera Platform <${ENV.SMTP_USER}>` : ENV.SMTP_FROM);

  const info = await mailer.sendMail({
    from: fromAddress,
    to,
    subject,
    text,
    html,
  });

  return {
    ...info,
    simulated: Boolean(info?.simulated || !isSmtpConfigured()),
  };
};

export default { getEmailTransporter, sendEmail, isSmtpConfigured };
