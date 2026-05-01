import Settings from './settings.model';

const getSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
};

const updateSettings = async (payload: any) => {
  const settings = await Settings.findOneAndUpdate({}, payload, { new: true, upsert: true });
  return settings;
};

export const SettingsService = { getSettings, updateSettings };