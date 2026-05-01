import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

        issueType: {
            type: String,
            enum: ["garbage", "drainage", "streetlight", "pothole", "tree", "other"],
            required: true
        },

        address: {
            type: String,
            required: true
        },

        image: {
            type: String, // before image
            required: false
        },

        description: String,

        status: {
            type: String,
            enum: ["pending", "in-progress", "resolved", "verified"],
            default: "pending"
        },

        // 👷 Worker related
        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        resolvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        afterImage: {
            type: String
        },

        workerNote: {
            type: String
        },

        // ✅ Verifier
        verifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        // 🎁 Points
        pointsAwarded: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

export default mongoose.model("Report", reportSchema);