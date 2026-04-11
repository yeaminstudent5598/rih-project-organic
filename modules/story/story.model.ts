// modules/story/story.model.ts
import { Schema, model, models } from 'mongoose';
import { IStory, IStoryModel } from './story.interface';

const storySchema = new Schema<IStory, IStoryModel>(
  {
    name: { type: String, required: [true, 'Story name is required'], trim: true },
    href: { type: String, required: [true, 'Redirection link is required'], trim: true },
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

const Story = models.Story || model<IStory, IStoryModel>('Story', storySchema);

export default Story;