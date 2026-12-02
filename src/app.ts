import express from "express";
import { router } from "./route";
import { errorHandler } from "./lib/error/error.handler";
import cookieParser from "cookie-parser";
import cors from "cors";
export function createApp() {
  const app = express();
  app.use(
    cors({
      origin: true,
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(cookieParser());
  app.use("/api", router);

  app.post("/", (req, res) => {
    const { token, title, body } = req.body;

    console.log("========== New Notification ==========");
    console.log("Token:", token);
    console.log("Title:", title);
    console.log("Body:", body);
    console.log("======================================");

    res.status(200).json({
      success: true,
      message: "Notification data received successfully",
    });
  });

  app.use(errorHandler);
  return app;
}
