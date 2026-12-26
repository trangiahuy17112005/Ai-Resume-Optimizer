import mongoose, { Schema, type Model } from "mongoose";

export interface OAuthExchangeCodeDocument {
  _id: mongoose.Types.ObjectId;
  jti: string;
  userId: mongoose.Types.ObjectId;
  expiresAt: Date;
  createdAt: Date;
}

const oauthExchangeCodeSchema = new Schema<OAuthExchangeCodeDocument>(
  {
    jti: { type: String, required: true, unique: true },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

oauthExchangeCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OAuthExchangeCode: Model<OAuthExchangeCodeDocument> =
  mongoose.models.OAuthExchangeCode ||
  mongoose.model<OAuthExchangeCodeDocument>(
    "OAuthExchangeCode",
    oauthExchangeCodeSchema
  );
