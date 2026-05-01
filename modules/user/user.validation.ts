import { z } from 'zod';

const registerUserSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters long'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().min(11, 'Invalid phone number').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  role: z.enum(['user', 'admin']).optional(),
}).refine(data => data.email || data.phone, {
  message: "Either email or phone number is required",
  path: ["email"]
});

const loginUserSchema = z.object({
  identifier: z.string().min(1, 'Email or Phone is required'), // Identifier can be email or phone
  password: z.string().min(1, 'Password is required'),
});

const updateUserSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters long').optional(),
  phone: z.string().optional(),
});

export const UserValidation = {
  registerUserSchema,
  loginUserSchema,
  updateUserSchema,
};