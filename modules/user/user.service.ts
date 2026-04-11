// modules/user/user.service.ts
import User from './user.model';
import { IUser } from './user.interface';
import AppError from '@/app/lib/utils/AppError';
import Order from '../order/order.model';
import mongoose, { Types } from 'mongoose'; // ✅ FIX: Types ইমপোর্ট করা হয়েছে

export type TCreateUser = {
  name: string;
  email: string;
  password: string;
  role?: 'user' | 'admin';
};

const createUserInDB = async (data: TCreateUser): Promise<IUser> => {
  const user = await User.create(data);
  return user;
};

const findUserByEmailWithPassword = async (
  email: string
): Promise<IUser | null> => {
  const user = await User.findOne({ email }).select('+password');
  return user;
};

// ✅ FIX: Server Crash Protection
const findUserById = async (id: string): Promise<IUser | null> => {
  // আইডিটি ভ্যালিড MongoDB ObjectId কি না তা চেক করা হচ্ছে
  if (!Types.ObjectId.isValid(id)) {
    console.warn(`⚠️ [UserService] Invalid MongoDB ObjectId received: ${id}`);
    return null; // ক্র্যাশ না করে null রিটার্ন করবে
  }
  const user = await User.findById(id); 
  return user;
};

const updateUserProfileInDB = async (
  userId: string,
  updateData: Partial<Pick<IUser, 'name'>>
): Promise<IUser | null> => {
  const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
    new: true,
    runValidators: true,
  });
  return updatedUser;
};

const getAllCustomersWithStats = async () => {
  const totalUsers = await User.countDocuments({});
  console.log(`🔍 [Service] Total users in DB: ${totalUsers}`);

  if (!mongoose.models.Order) {
      console.log("⚠️ [Service] Order model not loaded, loading now...");
  }

  const customers = await User.aggregate([
    {
      $lookup: {
        from: 'orders', 
        localField: '_id',
        foreignField: 'user',
        as: 'orderData',
      },
    },
    {
      $project: {
        _id: 1,
        name: 1,
        email: 1,
        role: 1, 
        phone: 1, 
        avatar: 1, 
        createdAt: 1, 
        totalOrders: { $size: '$orderData' }, 
        totalSpent: { $sum: '$orderData.totalAmount' }, 
      },
    },
    { $sort: { createdAt: -1 } },
  ]);

  console.log(`✅ [Service] Aggregation result count: ${customers.length}`);
  return customers;
};

const getCustomerDetailsById = async (id: string) => {
  const user = await User.findById(id).select('-password').lean();
  if (!user) return null;

  const orders = await Order.find({ user: id }).sort({ createdAt: -1 }).lean();
  
  const totalSpent = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  return { 
    ...user, 
    orders, 
    totalSpent, 
    totalOrders: orders.length 
  };
};

export const UserService = {
  createUserInDB,
  findUserByEmailWithPassword,
  findUserById,
  updateUserProfileInDB,
  getAllCustomersWithStats,
  getCustomerDetailsById,
};