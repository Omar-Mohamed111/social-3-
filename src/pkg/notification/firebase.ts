import { getMessaging, Message } from "firebase-admin/messaging";
import { INotificationProvider } from "./notification.interface";
import { App, applicationDefault, initializeApp } from "firebase-admin/app";

export class FirebaseProvider implements INotificationProvider {
  private readonly client: App;

  constructor() {
    this.client = initializeApp({
      credential: applicationDefault(),
    });
  }

  async send(to: string, title: string, body: string): Promise<void> {
    const message: Message = {
      token: to,
      notification: {
        title,
        body,
      },
    };

    await getMessaging(this.client).send(message);
  }
}
