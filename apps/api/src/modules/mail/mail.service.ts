import nodemailer from 'nodemailer';
import { loadEnv } from '../../config/env';

export class MailService {
  private readonly env = loadEnv();
  private readonly transporter = nodemailer.createTransport({
    host: this.env.SMTP_HOST,
    port: this.env.SMTP_PORT,
    secure: false,
  });

  async sendVerificationEmail(email: string, token: string) {
    const verifyUrl = `${this.env.APP_URL}/verify-email?token=${token}`;

    await this.transporter.sendMail({
      from: this.env.SMTP_FROM,
      to: email,
      subject: 'Verify your Workgrid email',
      text: `Verify your email by opening this link: ${verifyUrl}`,
    });
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const resetUrl = `${this.env.APP_URL}/reset-password?token=${token}`;

    await this.transporter.sendMail({
      from: this.env.SMTP_FROM,
      to: email,
      subject: 'Reset your Workgrid password',
      text: `Reset your password by opening this link: ${resetUrl}`,
    });
  }

  async sendInvitationEmail(
    email: string,
    token: string,
    organizationName: string,
    role: 'admin' | 'member',
  ) {
    const inviteUrl = `${this.env.APP_URL}/invitations/${token}`;

    await this.transporter.sendMail({
      from: this.env.SMTP_FROM,
      to: email,
      subject: `You're invited to join ${organizationName} on Workgrid`,
      text: `You have been invited to join ${organizationName} as ${role}. Open this link to view the invitation: ${inviteUrl}`,
    });
  }
}
