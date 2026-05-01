import User from './user.model';
import { IUser } from './user.interface';
import Order from '../order/order.model';
import mongoose, { Types } from 'mongoose';

export type TCreateUser = {
  name: string;
  email?: string;
  phone?: string;
  password: string;
  role?: 'user' | 'admin';
};

const createUserInDB = async (data: TCreateUser): Promise<IUser> => {
  const user = await User.create(data);
  return user;
};

// 🟢 FIX: Find user by Email OR Phone
const findUserByIdentifierWithPassword = async (identifier: string): Promise<IUser | null> => {
  const user = await User.findOne({
    $or: [{ email: identifier }, { phone: identifier }]
  }).select('+password');
  return user;
};

const findUserById = async (id: string): Promise<IUser | null> => {
  if (!Types.ObjectId.isValid(id)) {
    return null; 
  }
  return await User.findById(id); 
};

const updateUserProfileInDB = async (userId: string, updateData: Partial<Pick<IUser, 'name' | 'phone'>>): Promise<IUser | null> => {
  return await User.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true });
};

const getAllCustomersWithStats = async () => {
  const customers = await User.aggregate([
    { $lookup: { from: 'orders', localField: '_id', foreignField: 'user', as: 'orderData' } },
    {
      $project: {
        _id: 1, name: 1, email: 1, phone: 1, role: 1, createdAt: 1,
        totalOrders: { $size: '$orderData' },
        totalSpent: { $sum: '$orderData.totalAmount' },
      },
    },
    { $sort: { createdAt: -1 } },
  ]);
  return customers;
};

const getCustomerDetailsById = async (id: string) => {
  const user = await User.findById(id).select('-password').lean();
  if (!user) return null;

  const orders = await Order.find({ user: id }).sort({ createdAt: -1 }).lean();
  const totalSpent = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  return { ...user, orders, totalSpent, totalOrders: orders.length };
};

export const UserService = {
  createUserInDB,
  findUserByIdentifierWithPassword,
  findUserById,
  updateUserProfileInDB,
  getAllCustomersWithStats,
  getCustomerDetailsById,
};