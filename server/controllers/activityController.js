
import mongoose from "mongoose";
import Activity from "../models/Activity.js";
import Project from "../models/Project.js";

// @desc    Get activity history for a project
// @route   GET /api/activities/project/:projectId
// @access  Private
export const getProjectActivities = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Validate project ID
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID."
      });
    }

    // Check whether the project exists and user has access
    const project = await Project.findOne({
      _id: projectId,
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or access denied."
      });
    }

    // Retrieve project activities
    const activities = await Activity.find({
      project: projectId
    })
      .populate("performedBy", "name email")
      .populate("issue", "title")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: activities.length,
      activities
    });

  } catch (error) {
    console.error("Get project activities error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve project activities."
    });
  }
};
