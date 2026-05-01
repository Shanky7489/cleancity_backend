import Report from "../../Models/Citizen/Report.js";
import fs from 'fs';
import path from 'path';
import { uploadToCloudinary } from "../../config/cloudinary.js";

// ➤ Create Report
export const createReport = async (req, res) => {
    try {
        console.log("--- CREATE REPORT DEBUG ---");
        console.log("Body:", JSON.stringify(req.body, null, 2));
        const { issueType, description, address, image } = req.body;
        if (!issueType || !address) {
            console.log("Missing required fields");
            return res.status(400).json({ message: "Issue type & address required" });
        }
        // ➤ Handle image: Only process if image data is actually provided
        let imageUrl = "";
        if (image) {
            if (typeof image === 'string' && image.startsWith('http')) {
                imageUrl = image;
            } else {
                try {
                    imageUrl = await uploadToCloudinary(image);
                } catch (uploadError) {
                    return res.status(500).json({ message: "Image upload failed" });
                }
            }
        }
        const report = await Report.create({
            user: req.user.id,
            image: imageUrl, // Now storing Cloudinary URL
            issueType,
            description,
            address
        });
        res.status(201).json({
            message: "Report created successfully",
            report
        });
    } catch (error) {
        console.error("!!! FULL SERVER ERROR !!!", error);
        res.status(500).json({ message: error.message });
    }
};

// ➤ Get Single Report Detail
export const getReportById = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id)
            .populate("resolvedBy", "name email");

        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        // Check if report belongs to user
        if (report.user.toString() !== req.user.id) {
             return res.status(403).json({ message: "Access denied" });
        }

        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ➤ Get My Reports
export const getMyReports = async (req, res) => {
    try {
        const reports = await Report.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};