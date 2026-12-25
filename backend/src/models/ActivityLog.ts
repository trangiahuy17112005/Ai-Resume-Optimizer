import mongoose, { Schema, type Model } from "mongoose";

export type ActivityType =
  | "upload"
  | "analyze"
  | "rewrite"
  | "export"
  | "match"
  | "cover_letter"
  | "interview";

export interface ActivityLogDocument {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: ActivityType;
  title: string;
  subtitle: string;
  label: string;
  resumeId?: mongoose.Types.ObjectId | null;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const activityLogSchema = new Schema<ActivityLogDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "upload",
        "analyze",
        "rewrite",
        "export",
        "match",
        "cover_letter",
        "interview",
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 300 },
    subtitle: { type: String, default: "", trim: true, maxlength: 300 },
    label: { type: String, default: "", trim: true, maxlength: 80 },
    resumeId: {
      type: Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activityLogSchema.index({ userId: 1, createdAt: -1 });

export const ActivityLog: Model<ActivityLogDocument> =
  mongoose.models.ActivityLog ||
  mongoose.model<ActivityLogDocument>("ActivityLog", activityLogSchema);
