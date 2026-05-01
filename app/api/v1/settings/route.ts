import { NextRequest } from 'next/server';
import { SettingsService } from '@/modules/settings/settings.service';
import sendResponse from '@/app/lib/sendResponse';
import { catchAsync } from '@/app/lib/utils/catchAsync';
import dbConnect from '@/app/lib/dbConnect';

export const GET = catchAsync(async () => {
  await dbConnect();
  const result = await SettingsService.getSettings();
  return sendResponse(200, 'Settings fetched', result);
});

export const PATCH = catchAsync(async (req: NextRequest) => {
  await dbConnect();
  const body = await req.json();
  const result = await SettingsService.updateSettings(body);
  return sendResponse(200, 'Settings updated successfully', result);
});