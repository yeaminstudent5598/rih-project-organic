// modules/banner/banner.model.ts
import { Schema, model, models } from 'mongoose';
import { IBanner, IBannerModel } from './banner.interface';

const bannerSchema = new Schema<IBanner, IBannerModel>(
  {
    title: { type: String, trim: true },
    link: { type: String, trim: true, default: '/' },
    imageUrl: { type: String, required: [true, 'Image URL is required'] },
    imagePublicId: { type: String, required: [true, 'Image Public ID is required'] },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret: any) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Banner = models.Banner || model<IBanner, IBannerModel>('Banner', bannerSchema);

export default Banner;