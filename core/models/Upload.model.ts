import mongoose, { Schema, model, models } from "mongoose";

/** One stored picture. Only used to keep uploads within the limits in lib/upload-limits.ts. */
const UploadSchema = new Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        size: { type: Number, required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

UploadSchema.index({ user: 1, createdAt: -1 });
UploadSchema.index({ createdAt: -1 });

export const Upload = models.Upload || model("Upload", UploadSchema);
