import { sendEmail } from '../config/email.js';
import { ENV } from '../config/env.js';

const getClientBaseUrl = () => (ENV.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');

export class EmailService {
  static async sendWelcomeEmail(user) {
    const subject = `Welcome to Confera Platform, ${user.name}!`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; rounded: 12px;">
        <h2 style="color: #f97316;">Welcome to Confera</h2>
        <p>Hi <strong>${user.name}</strong>,</p>
        <p>Thank you for joining the Confera Conference Platform. Your organizer account is now active and ready to use.</p>
        <div style="margin: 24px 0;">
          <a href="${getClientBaseUrl()}/dashboard" style="background-color: #f97316; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Go to Organizer Workspace
          </a>
        </div>
        <p style="color: #64748b; font-size: 12px;">&copy; ${new Date().getFullYear()} Confera Platform, Inc. All rights reserved.</p>
      </div>
    `;

    return sendEmail({
      to: user.email,
      subject,
      html,
      text: `Hi ${user.name}, welcome to Confera Platform! Access your workspace at ${getClientBaseUrl()}/dashboard`,
    });
  }

  static async sendVerificationEmail({ user, token, verificationUrl }) {
    const url = verificationUrl || `${getClientBaseUrl()}/verify-email?token=${token}`;
    const subject = `Verify Your Email Address - Confera Platform`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
        <h2 style="color: #f97316; margin-top: 0;">Verify Your Email</h2>
        <p>Hi <strong>${user.name}</strong>,</p>
        <p>Thank you for registering on Confera. Please confirm your email address by clicking the button below:</p>
        <div style="margin: 24px 0;">
          <a href="${url}" style="background-color: #f97316; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Verify Email Address
          </a>
        </div>
        <p style="font-size: 13px; color: #64748b;">Or copy and paste this link in your browser: <br/><a href="${url}" style="color: #2563eb;">${url}</a></p>
        <p style="font-size: 12px; color: #94a3b8;">This link will expire in 24 hours. If you did not create an account, you can safely ignore this email.</p>
        <p style="color: #64748b; font-size: 12px; margin-top: 24px;">&copy; ${new Date().getFullYear()} Confera Platform, Inc.</p>
      </div>
    `;

    return sendEmail({
      to: user.email,
      subject,
      html,
      text: `Hi ${user.name}, please verify your email by opening: ${url}`,
    });
  }

  static async sendPasswordResetEmail({ user, token, resetUrl }) {
    const url = resetUrl || `${getClientBaseUrl()}/reset-password?token=${token}`;
    const subject = `Password Reset Request - Confera Platform`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
        <h2 style="color: #2563eb; margin-top: 0;">Reset Your Password</h2>
        <p>Hi <strong>${user.name}</strong>,</p>
        <p>We received a request to reset your password for your Confera account. Click the button below to set a new password:</p>
        <div style="margin: 24px 0;">
          <a href="${url}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="font-size: 13px; color: #64748b;">Or copy and paste this link in your browser: <br/><a href="${url}" style="color: #2563eb;">${url}</a></p>
        <p style="font-size: 12px; color: #94a3b8;">This link is valid for 1 hour. If you did not request a password reset, please secure your account immediately.</p>
        <p style="color: #64748b; font-size: 12px; margin-top: 24px;">&copy; ${new Date().getFullYear()} Confera Platform, Inc.</p>
      </div>
    `;

    return sendEmail({
      to: user.email,
      subject,
      html,
      text: `Hi ${user.name}, reset your password by opening: ${url}`,
    });
  }

  static async sendPasswordChangedEmail(user) {
    const subject = `Your Confera Password Was Changed`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
        <h3 style="color: #0f172a; margin-top: 0;">Password Changed Successfully</h3>
        <p>Hi <strong>${user.name}</strong>,</p>
        <p>This is a confirmation that the password for your account (<strong>${user.email}</strong>) was recently changed.</p>
        <p style="font-size: 13px; color: #dc2626;">If you did not perform this change, please contact support immediately.</p>
        <p style="color: #64748b; font-size: 12px; margin-top: 24px;">&copy; ${new Date().getFullYear()} Confera Platform, Inc.</p>
      </div>
    `;

    return sendEmail({
      to: user.email,
      subject,
      html,
      text: `Hi ${user.name}, your Confera password was successfully changed. If this wasn't you, please contact support immediately.`,
    });
  }

  static async sendTicketConfirmationEmail({ attendeeName, attendeeEmail, eventTitle, ticketCode, ticketType, venueName, dateStr }) {
    const subject = `Your Pass for ${eventTitle} is Confirmed! [${ticketCode}]`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #0f172a; color: #ffffff;">
        <span style="color: #a3e635; font-size: 11px; font-weight: bold; text-transform: uppercase;">Official Event Pass</span>
        <h2 style="color: #ffffff; margin-top: 4px;">${eventTitle}</h2>
        
        <div style="background-color: #1e293b; padding: 16px; border-radius: 8px; margin: 20px 0; border: 1px solid #334155;">
          <p style="margin: 6px 0; color: #cbd5e1;"><strong>Attendee:</strong> ${attendeeName}</p>
          <p style="margin: 6px 0; color: #cbd5e1;"><strong>Ticket Code:</strong> <span style="color: #a3e635; font-family: monospace;">${ticketCode}</span></p>
          <p style="margin: 6px 0; color: #cbd5e1;"><strong>Pass Tier:</strong> <span style="color: #fcd34d;">${ticketType} PASS</span></p>
          <p style="margin: 6px 0; color: #cbd5e1;"><strong>Date:</strong> ${dateStr}</p>
          <p style="margin: 6px 0; color: #cbd5e1;"><strong>Venue:</strong> ${venueName}</p>
        </div>

        <p style="color: #94a3b8; font-size: 13px;">Please bring this email or your printed pass to the check-in desk on the day of the event.</p>
        <p style="color: #64748b; font-size: 11px; margin-top: 24px;">Powered by Confera Platform</p>
      </div>
    `;

    return sendEmail({
      to: attendeeEmail,
      subject,
      html,
      text: `Hi ${attendeeName}, your pass for ${eventTitle} is confirmed! Ticket Code: ${ticketCode}. Venue: ${venueName}`,
    });
  }

  static async sendContactInquiryNotification({ organizerEmail, organizerName, tenantName, senderName, senderEmail, senderPhone, subject, message }) {
    const emailSubject = `[Confera] New Inquiry for ${tenantName}: "${subject || 'General Inquiry'}"`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
        <span style="color: #f97316; font-size: 11px; font-weight: bold; text-transform: uppercase;">New Contact Message Received</span>
        <h2 style="color: #0f172a; margin-top: 4px;">Website Inquiry for ${tenantName}</h2>
        <p>Hi ${organizerName || 'Organizer'},</p>
        <p>A website visitor just submitted a new message through your event contact form:</p>
        
        <div style="background-color: #f8fafc; padding: 16px; border-radius: 8px; margin: 20px 0; border: 1px solid #e2e8f0;">
          <p style="margin: 6px 0;"><strong>Sender Name:</strong> ${senderName}</p>
          <p style="margin: 6px 0;"><strong>Sender Email:</strong> <a href="mailto:${senderEmail}" style="color: #f97316;">${senderEmail}</a></p>
          ${senderPhone ? `<p style="margin: 6px 0;"><strong>Phone:</strong> ${senderPhone}</p>` : ''}
          ${subject ? `<p style="margin: 6px 0;"><strong>Subject:</strong> ${subject}</p>` : ''}
          <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e2e8f0;">
            <strong>Message:</strong>
            <p style="white-space: pre-wrap; color: #334155; margin-top: 6px;">${message}</p>
          </div>
        </div>
        <p style="color: #64748b; font-size: 12px;">You can view and manage all inquiries in your Confera Organizer Workspace.</p>
        <p style="color: #94a3b8; font-size: 11px; margin-top: 24px;">&copy; ${new Date().getFullYear()} Confera Platform, Inc.</p>
      </div>
    `;

    return sendEmail({
      to: organizerEmail,
      subject: emailSubject,
      html,
      text: `New contact inquiry from ${senderName} (${senderEmail}) for ${tenantName}:\n\n${message}`,
    });
  }

  static async sendNewsletterWelcomeEmail({ subscriberEmail, tenantName }) {
    const emailSubject = `You are subscribed to ${tenantName} updates!`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
        <span style="color: #f97316; font-size: 11px; font-weight: bold; text-transform: uppercase;">Newsletter Subscription Confirmed</span>
        <h2 style="color: #0f172a; margin-top: 4px;">Welcome to ${tenantName}</h2>
        <p>Thank you for subscribing to updates and announcements for <strong>${tenantName}</strong>.</p>
        <p>You will be the first to receive keynote reveals, agenda releases, exclusive speaker Q&amp;As, and priority pass alerts.</p>
        <p style="color: #64748b; font-size: 12px; margin-top: 24px;">If you ever wish to stop receiving these updates, you can unsubscribe at any time.</p>
        <p style="color: #94a3b8; font-size: 11px; margin-top: 16px;">&copy; ${new Date().getFullYear()} Confera Platform, Inc.</p>
      </div>
    `;

    return sendEmail({
      to: subscriberEmail,
      subject: emailSubject,
      html,
      text: `You have successfully subscribed to ${tenantName} event updates!`,
    });
  }

  static async sendExhibitorApplicationNotification({ organizerEmail, tenantName, companyName, contactName, contactEmail, category, boothPreference }) {
    const emailSubject = `[Confera] New Exhibitor Booth Application: ${companyName}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
        <span style="color: #f97316; font-size: 11px; font-weight: bold; text-transform: uppercase;">New Exhibitor Application</span>
        <h2 style="color: #0f172a; margin-top: 4px;">Exhibitor Registration Submitted</h2>
        <p>A new company has applied to exhibit at your event <strong>${tenantName}</strong>:</p>
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0;">
          <p style="margin: 0 0 8px 0;"><strong>Company:</strong> ${companyName}</p>
          <p style="margin: 0 0 8px 0;"><strong>Representative:</strong> ${contactName} (${contactEmail})</p>
          <p style="margin: 0 0 8px 0;"><strong>Category / Sector:</strong> ${category || 'General'}</p>
          ${boothPreference ? `<p style="margin: 0;"><strong>Booth Preference:</strong> ${boothPreference}</p>` : ''}
        </div>
        <p>You can review, approve, or allocate a booth for this exhibitor in your Organizer Dashboard.</p>
        <p style="color: #94a3b8; font-size: 11px; margin-top: 24px;">&copy; ${new Date().getFullYear()} Confera Platform, Inc.</p>
      </div>
    `;

    return sendEmail({
      to: organizerEmail,
      subject: emailSubject,
      html,
      text: `New exhibitor booth application for ${tenantName}:\nCompany: ${companyName}\nContact: ${contactName} (${contactEmail})\nCategory: ${category}`,
    });
  }

  static async sendExhibitorStatusEmail({ exhibitorEmail, contactName, companyName, tenantName, status, boothNumber, hall, rejectionReason }) {
    const isApproved = status === 'APPROVED';
    const emailSubject = isApproved
      ? `Congratulations! Your Exhibitor Application for ${tenantName} is Approved`
      : `Update regarding your exhibitor application for ${tenantName}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
        <span style="color: ${isApproved ? '#10b981' : '#ef4444'}; font-size: 11px; font-weight: bold; text-transform: uppercase;">
          Application ${isApproved ? 'Approved' : 'Status Update'}
        </span>
        <h2 style="color: #0f172a; margin-top: 4px;">Dear ${contactName},</h2>
        <p>
          ${isApproved
            ? `We are pleased to inform you that <strong>${companyName}</strong> has been officially approved as an exhibitor at <strong>${tenantName}</strong>.`
            : `Thank you for your interest in exhibiting at <strong>${tenantName}</strong>. Following review, your application could not be approved at this time${rejectionReason ? `: ${rejectionReason}` : '.'}`
          }
        </p>
        ${isApproved && (boothNumber || hall) ? `
          <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="margin: 0 0 6px 0; color: #166534; font-weight: bold;">Allocated Stand / Pavilion Details:</p>
            ${boothNumber ? `<p style="margin: 0 0 4px 0; color: #15803d;"><strong>Booth:</strong> ${boothNumber}</p>` : ''}
            ${hall ? `<p style="margin: 0; color: #15803d;"><strong>Hall / Pavilion:</strong> ${hall}</p>` : ''}
          </div>
        ` : ''}
        <p style="color: #94a3b8; font-size: 11px; margin-top: 24px;">&copy; ${new Date().getFullYear()} Confera Platform, Inc.</p>
      </div>
    `;

    return sendEmail({
      to: exhibitorEmail,
      subject: emailSubject,
      html,
      text: isApproved
        ? `Congratulations! ${companyName} has been approved as an exhibitor at ${tenantName}.${boothNumber ? ` Stand: ${boothNumber}` : ''}`
        : `Your exhibitor application for ${tenantName} has been updated.`,
    });
  }

  static async sendTicketRecoveryCodeEmail({ email, name, code, ticketCount, conferenceName }) {
    const subject = 'Your Ticket Recovery Verification Code';
    const safeName = name || 'Attendee';
    const orgName = conferenceName || 'Confera Conference Platform';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 14px; background-color: #ffffff; color: #0f172a;">
        <div style="border-bottom: 2px solid #f97316; padding-bottom: 14px; margin-bottom: 20px;">
          <span style="font-size: 18px; font-weight: 800; color: #0f172a; letter-spacing: 0.5px;">CONFERA</span>
          <span style="display: block; font-size: 11px; color: #f97316; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Ticket Recovery Verification</span>
        </div>
        <h2 style="color: #0f172a; margin: 0 0 12px 0; font-size: 20px;">Your Ticket Recovery Verification Code</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #334155;">Hi <strong>${safeName}</strong>,</p>
        <p style="font-size: 14px; line-height: 1.6; color: #334155;">
          We received a request to access ${ticketCount > 1 ? `your <strong>${ticketCount}</strong> tickets` : 'your ticket'} for <strong>${orgName}</strong> registered under <strong>${email}</strong>.
        </p>
        <div style="margin: 24px 0; padding: 22px; background-color: #f8fafc; border: 2px dashed #f97316; border-radius: 12px; text-align: center;">
          <span style="display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #64748b; font-weight: bold;">6-Digit Verification Code</span>
          <span style="display: inline-block; margin-top: 10px; font-family: monospace; font-size: 34px; font-weight: bold; letter-spacing: 8px; color: #0f172a;">${code}</span>
        </div>
        <p style="font-size: 13px; color: #475569; line-height: 1.6;">
          Enter this verification code on the <strong>Find My Ticket</strong> page to view, download as PDF, or print your pass. This code will expire in <strong>5 minutes</strong> and can only be used once.
        </p>
        <div style="margin-top: 18px; padding: 12px 14px; background-color: #fff7ed; border-left: 4px solid #f97316; border-radius: 6px; font-size: 12px; color: #9a3412;">
          <strong>Security Notice:</strong> Never share this code with anyone. If you did not request ticket recovery for ${orgName}, please ignore this email.
        </div>
        <p style="color: #94a3b8; font-size: 11px; margin-top: 24px;">&copy; ${new Date().getFullYear()} Confera Platform, Inc. All rights reserved.</p>
      </div>
    `;

    return sendEmail({
      to: email,
      subject,
      html,
      text: `Hi ${safeName}, your Confera ticket recovery verification code for ${orgName} (${email}) is ${code}. It expires in 5 minutes and can only be used once.`,
    });
  }
}

export default EmailService;
