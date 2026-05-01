import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ["admin", "citizen", "worker", "ngo", "mnc", "verifier"],
        default: "citizen"
    },
    points: {
        type: Number,
        default: 0
    },
    tokens: { type: Number, default: 0 },
    badges: { type: [String], default: [] },
    isVerified: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("User", userSchema);