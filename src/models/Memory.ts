import mongoose, { Document, Schema } from "mongoose";

export interface IMemory extends Document {
  content: string;
  userId?: string;
  sessionId?: string;
  metadata?: {
    source?: string;
    timestamp?: Date;
    tags?: string[];
  };
  validationResults: {
    isSafe: boolean;
    violations: string[];
    confidence: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const MemorySchema: Schema = new Schema(
  {
    content: {
      type: String,
      required: true,
      maxlength: 10000, // Reasonable limit for memory content
    },
    userId: {
      type: String,
      index: true,
    },
    sessionId: {
      type: String,
      index: true,
    },
    metadata: {
      source: String,
      timestamp: {
        type: Date,
        default: Date.now,
      },
      tags: [String],
    },
    validationResults: {
      isSafe: {
        type: Boolean,
        required: true,
      },
      violations: [String],
      confidence: {
        type: Number,
        min: 0,
        max: 1,
        required: true,
      },
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for efficient querying
MemorySchema.index({ userId: 1, createdAt: -1 });
MemorySchema.index({ sessionId: 1, createdAt: -1 });
MemorySchema.index({ "validationResults.isSafe": 1 });

export default mongoose.model<IMemory>("Memory", MemorySchema);
