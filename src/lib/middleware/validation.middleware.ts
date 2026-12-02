import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";

type ValidationTarget = "body" | "params" | "query";

const validationTargets = new WeakMap<ZodSchema, ValidationTarget>();

export const withValidationTarget = <T extends ZodSchema>(
  schema: T,
  target: ValidationTarget,
): T => {
  validationTargets.set(schema, target);
  return schema;
};

export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    
    const target = validationTargets.get(schema) ?? "body";
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    if (target === "body") {
      req.body = result.data;
    } else {
      res.locals.validated = res.locals.validated ?? {};
      res.locals.validated[target] = result.data;
    }

    next();
  };
};
