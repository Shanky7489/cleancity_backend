import Report from "../Models/Citizen/Report.js";
import User from "../Models/User.js";
import { issuePoints } from "../Utils/points.js";

// 🔹 1. Get all resolved reports (dashboard)
export const getResolvedReports = async (req, res) => {
    try {
        if (req.user.role !== "verifier") {
            return res.status(403).json({ message: "Only verifier allowed" });
        }

        const reports = await Report.find({ status: "resolved" })
            .populate("user", "name email")
            .populate("resolvedBy", "name email")
            .sort({ updatedAt: -1 });

        res.json(reports);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// 🔹 2. Get single report detail
export const getReportById = async (req, res) => {
    try {
        if (req.user.role !== "verifier") {
            return res.status(403).json({ message: "Only verifier allowed" });
        }

        const report = await Report.findById(req.params.id)
            .populate("user", "name email")
            .populate("resolvedBy", "name email");

        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        res.json(report);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// 🔹 3. Verify report (tumhara existing — same rakho)
export const verifyReport = async (req, res) => {
    try {
        if (req.user.role !== "verifier") {
            return res.status(403).json({ message: "Only verifier allowed" });
        }

        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        if (report.status === "verified") {
            return res.status(400).json({ message: "Already verified" });
        }

        if (report.status !== "resolved") {
            return res.status(400).json({ message: "Report not resolved yet" });
        }

        const points = issuePoints[report.issueType] ?? 0;

        report.status = "verified";
        report.verifiedBy = req.user.id;
        report.pointsAwarded = points;

        const citizen = await User.findById(report.user);

        if (!citizen) {
            return res.status(404).json({ message: "Citizen not found" });
        }

        if (citizen.role !== "citizen") {
            return res.status(400).json({ message: "Points can only be given to citizens" });
        }

        citizen.points += points;

        await citizen.save();
        await report.save();

        res.json({
            message: "Report verified & points given",
            points,
            citizen: {
                id: citizen._id,
                totalPoints: citizen.points
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// 🔹 4. Reject report
export const rejectReport = async (req, res) => {
    try {
        if (req.user.role !== "verifier") {
            return res.status(403).json({ message: "Only verifier allowed" });
        }

        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        if (report.status !== "resolved") {
            return res.status(400).json({ message: "Only resolved reports can be rejected" });
        }

        // 👉 Reject karke wapas pending bhej rahe
        report.status = "pending";

        await report.save();

        res.json({
            message: "Report rejected and moved back to pending",
            report
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};