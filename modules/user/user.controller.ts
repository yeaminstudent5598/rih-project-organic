import { NextRequest } from 'next/server';
import { UserService, TCreateUser } from './user.service';
import { UserValidation } from './user.validation';
import AppError from '@/app/lib/utils/AppError';
import sendResponse from '@/app/lib/sendResponse';
import { AuthenticatedRequest } from '@/middlewares/auth.middleware';
import { signJwtToken } from '@/app/lib/jwt';

export const registerUserController = async (req: NextRequest) => {
  const body = await req.json();

  const validationResult = UserValidation.registerUserSchema.safeParse(body);
  if (!validationResult.success) throw validationResult.error;

  const newUser = await UserService.createUserInDB(validationResult.data as TCreateUser);
  return sendResponse(201, 'User registered successfully', newUser);
};

export const loginUserController = async (req: NextRequest) => {
  const body = await req.json();

  const validationResult = UserValidation.loginUserSchema.safeParse(body);
  if (!validationResult.success) throw validationResult.error;

  const { identifier, password } = validationResult.data;
  
  // 🟢 Login via Email OR Phone
  const user = await UserService.findUserByIdentifierWithPassword(identifier);
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError(401, 'Invalid email/phone or password');
  }

  const jwtPayload = { userId: user._id.toString(), role: user.role };
  const accessToken = signJwtToken(jwtPayload);

  return sendResponse(200, 'User logged in successfully', {
    user: user.toJSON(),
    token: accessToken,
  });
};

export const getMeController = async (req: AuthenticatedRequest) => {
  const user = await UserService.findUserById(req.user.userId);
  if (!user) throw new AppError(404, 'User not found');
  return sendResponse(200, 'User profile retrieved successfully', user);
};

export const updateMeController = async (req: AuthenticatedRequest) => {
  const body = await req.json();
  const validationResult = UserValidation.updateUserSchema.safeParse(body);
  if (!validationResult.success) throw validationResult.error;

  const updatedUser = await UserService.updateUserProfileInDB(req.user.userId, validationResult.data);
  return sendResponse(200, 'Profile updated successfully', updatedUser);
};

export const getAllCustomersController = async (req: NextRequest) => {
  const customers = await UserService.getAllCustomersWithStats();
  return sendResponse(200, 'Customers retrieved successfully', customers);
};

export const getCustomerDetailsController = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const customer = await UserService.getCustomerDetailsById(id);
  if (!customer) throw new AppError(404, 'Customer not found');
  return sendResponse(200, 'Customer details retrieved', customer);
};