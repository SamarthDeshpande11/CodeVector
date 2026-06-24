import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

// ── GET /products query validation ────────────────────────────────────
export const productQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : undefined))
    .refine((val) => val === undefined || (!isNaN(val) && val > 0), {
      message: 'Limit must be a positive integer',
    }),
  cursor: z.string().optional(),
  category: z.string().optional(),
  snapshot: z
    .string()
    .optional()
    .refine((val) => val === undefined || !isNaN(Date.parse(val)), {
      message: 'Snapshot must be a valid ISO 8601 datetime string',
    }),
});

export function validateProductQuery(req: Request, res: Response, next: NextFunction) {
  const result = productQuerySchema.safeParse(req.query);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: { message: 'Invalid query parameters', status: 400, details: result.error.errors },
    });
  }
  req.query = result.data as any;
  next();
}

// ── POST /products body validation ────────────────────────────────────
export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  category: z.string().min(1, 'Category is required'),
  price: z.number().positive('Price must be positive'),
});

export function validateCreateProduct(req: Request, res: Response, next: NextFunction) {
  const result = createProductSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: { message: 'Invalid product data', status: 400, details: result.error.errors },
    });
  }
  req.body = result.data;
  next();
}
