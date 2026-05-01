import Report from "../Models/Citizen/Report.js";
import Notification from "../Models/Notification.js";
import { uploadToCloudinary } from "../config/cloudinary.js"; // 1. Added Import

export const getAllReports = async (req, res) => {
  try {
    if (req.user.role !== "worker") {
      return res.status(403).json({ message: "Only workers can access this" });
    }

    const reports = await Report.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getReportById = async (req, res) => {
  try {
    if (req.user.role !== "worker") {
      return res.status(403).json({ message: "Only workers can access this" });
    }

    const report = await Report.findById(req.params.id).populate("user", "name email");

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateReport = async (req, res) => {
  try {
    if (req.user.role !== "worker") {
      return res.status(403).json({ message: "Only workers can update reports" });
    }

    const { status, workerNote, afterImage } = req.body;
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    if (status) {
      const allowedStatus = ["in-progress", "resolved"];
      if (!allowedStatus.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      report.status = status;
    }

    report.assignedTo = req.user.id;
    if (workerNote) report.workerNote = workerNote;

    // 2. Updated Cloudinary Upload Logic for 'afterImage'
    if (afterImage && afterImage.startsWith('data:image')) {
      try {
        report.afterImage = await uploadToCloudinary(afterImage);
      } catch (uploadError) {
        return res.status(500).json({ message: "Proof image upload failed" });
      }
    } else if (afterImage) {
      report.afterImage = afterImage;
    }

    if (status === "resolved") {
      report.resolvedBy = req.user.id;
    }

    await report.save();

    // ➤ Create Notification for the Citizen
    try {
      const notificationTitle = status === 'resolved' ? 'Issue Resolved!' : 'Status Updated';
      const notificationMessage = status === 'resolved'
        ? `Great news! Your reported issue (${report.issueType}) has been resolved by our team.`
        : `Work has started on your report (${report.issueType}). Current status: In-Progress.`;

      await Notification.create({
        recipient: report.user,
        title: notificationTitle,
        message: notificationMessage,
        type: 'status_update',
        relatedReport: report._id
      });
    } catch (notifError) {
      console.error("Notification failed to create:", notifError);
    }

    res.json({
      message: "Report updated successfully",
      report
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWorkerStats = async (req, res) => {
  try {
    if (req.user.role !== "worker") {
      return res.status(403).json({ message: "Only workers allowed" });
    }

    const stats = await Report.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const formattedStats = {
      total: 0,
      pending: 0,
      inProgress: 0,
      resolved: 0
    };

    stats.forEach(item => {
      formattedStats.total += item.count;
      if (item._id === "pending") formattedStats.pending = item.count;
      if (item._id === "in-progress") formattedStats.inProgress = item.count;
      if (item._id === "resolved" || item._id === "verified") formattedStats.resolved += item.count;
    });

    res.json(formattedStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
