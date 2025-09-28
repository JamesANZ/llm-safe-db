import { Request, Response, NextFunction } from "express";
import Joi from "joi";

// Validation schemas
const storeMemorySchema = Joi.object({
  content: Joi.string().required().min(1).max(10000).messages({
    "string.empty": "Content cannot be empty",
    "string.min": "Content must be at least 1 character long",
    "string.max": "Content cannot exceed 10000 characters",
    "any.required": "Content is required",
  }),
  userId: Joi.string().optional().max(100),
  sessionId: Joi.string().optional().max(100),
  metadata: Joi.object({
    source: Joi.string().optional().max(100),
    tags: Joi.array().items(Joi.string().max(50)).optional().max(10),
  }).optional(),
});

const getMemoriesSchema = Joi.object({
  userId: Joi.string().optional().max(100),
  sessionId: Joi.string().optional().max(100),
  limit: Joi.number().integer().min(1).max(100).optional().default(50),
});

// Middleware for validating store memory request
export const validateStoreMemory = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { error, value } = storeMemorySchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      })),
    });
  }

  req.body = value;
  next();
};

// Middleware for validating get memories request
export const validateGetMemories = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { error, value } = getMemoriesSchema.validate(req.query, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      })),
    });
  }

  req.query = value;
  next();
};
