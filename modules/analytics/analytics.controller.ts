// modules/analytics/analytics.controller.ts
import { NextRequest } from 'next/server';
import { AnalyticsService } from './analytics.service';
import sendResponse from '@/app/lib/sendResponse';

export const getAnalyticsController = async (req: NextRequest) => {
  const data = await AnalyticsService.getAnalyticsData();
  return sendResponse(200, 'Analytics data retrieved successfully', data);
};