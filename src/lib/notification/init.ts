import { FirebaseProvider } from "../../pkg/notification/firebase";
import { NodemailerProvider } from "../../pkg/notification/NodemailerProvider";
import { env } from "../config/env";

export const nodemailerProvider = new NodemailerProvider({
  user: env.nodemailer.user,
  pass: env.nodemailer.pass,
});

export const firebaseProvider = new FirebaseProvider();
