import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import type { INotificationProvider } from "./notification.interface";

interface NodemailerConfig {
  user: string;
  pass: string;
}

export class NodemailerProvider implements INotificationProvider {
  private transporter: Transporter;
  private readonly email: string;

  constructor(config: NodemailerConfig) {
    this.email = config.user;

    this.transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
  }

  send = async (to: string, title: string, body: string): Promise<void> => {
    await this.transporter.sendMail({
      from: `"Social-App" <${this.email}>`,
      to: to,
      subject: title,
      html: body,
    });
  };
}
