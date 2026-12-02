interface AuthPayload {
  userId: string;
  iat?: number;
  exp?: number;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthPayload;
  }
}
