import { Schema, model, models } from 'mongoose';

const settingsSchema = new Schema({
  siteName: { type: String, default: 'Rihlaal Braka Organic' },
  contactNumber: { type: String, default: '+880 1XXX XXXXXX' },
  email: { type: String, default: 'support@rihlaalbraka.com' },
  address: { type: String, default: 'Dhaka, Bangladesh' },
  deliveryChargeInsideDhaka: { type: Number, default: 60 },
  deliveryChargeOutsideDhaka: { type: Number, default: 120 },
  currencySymbol: { type: String, default: '৳' },
}, { timestamps: true });

const Settings = models.Settings || model('Settings', settingsSchema);
export default Settings;