// modules/dashboard/dashboard.controller.ts
import { NextRequest } from 'next/server';
import { DashboardService } from './dashboard.service';
import sendResponse from '@/app/lib/sendResponse';

export const getDashboardDataController = async (req: NextRequest) => {
  const data = await DashboardService.getDashboardStats();
  return sendResponse(200, 'Dashboard data retrieved successfully', data);
};