import { z } from 'zod';

// Brief validation schema
export const BriefSchema = z.object({
  businessObjective: z.string().min(10, 'Business objective must be at least 10 characters'),
  brandCategory: z.enum(['fashion', 'food', 'tech', 'corporate', 'healthcare', 'education', 'other']),
  targetAudience: z.object({
    country: z.string().min(1, 'Country is required'),
    region: z.string().optional(),
    demographics: z.string().optional(),
    ageRange: z.string().optional(),
    interests: z.array(z.string()).optional()
  }),
  channels: z.array(z.enum(['social', 'web', 'email', 'outdoor', 'tv', 'radio', 'print']))
    .min(1, 'At least one channel is required'),
  formats: z.array(z.enum(['photo', 'video', 'design']))
    .min(1, 'At least one format is required'),
  toneOfVoice: z.string().min(3, 'Tone of voice must be at least 3 characters'),
  timeline: z.string().min(1, 'Timeline is required'),
  budgetBand: z.enum(['low', 'medium', 'high', 'premium']),
  brandAssets: z.object({
    logo: z.string().optional(),
    colors: z.array(z.string()).optional(),
    references: z.array(z.string()).optional(),
    guidelines: z.string().optional()
  }).optional()
});

// Match request validation schema
export const MatchRequestSchema = z.object({
  brief: BriefSchema,
  filters: z.object({
    minRating: z.number().min(0).max(5).optional(),
    maxBudget: z.enum(['low', 'medium', 'high', 'premium']).optional(),
    requiredSkills: z.array(z.string()).optional()
  }).optional()
});

// Validation middleware
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';

export const validateBody = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }));
        
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errorMessages,
          timestamp: new Date().toISOString()
        });
      }
      next(new AppError('Invalid request data', 400));
    }
  };
};