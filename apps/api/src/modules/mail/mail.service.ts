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
}
