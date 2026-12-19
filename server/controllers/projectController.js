
import mongoose from "mongoose";
import Project from "../models/Project.js";

// Check whether user can manage projects
const canManageProjects = (role) => {
  return ["admin", "project_manager"].includes(role);
};

// CREATE PROJECT
export const createProject = async (req, res) => {
  try {
    // Only Admins and Project Managers can create projects
    if (!canManageProjects(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Only Admins and Project Managers can create projects"
      });
    }

    const {
      name,
      description,
      status,
      startDate,
      dueDate
    } = req.body;

    // Validate name
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Project name must contain 2 to 100 characters"
      });
    }

    // Validate status
    const allowedStatuses = [
      "planning",
      "active",
      "completed",
      "on_hold"
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project status"
      });
    }

    // Validate description
    if (
      description !== undefined &&
      (
        typeof description !== "string" ||
        description.length > 1000
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project description"
      });
    }

    // Validate dates
    const parsedStartDate = startDate
      ? new Date(startDate)
      : undefined;

    const parsedDueDate = dueDate
      ? new Date(dueDate)
      : undefined;

    if (
      startDate &&
      Number.isNaN(parsedStartDate.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid start date"
      });
    }

    if (
      dueDate &&
      Number.isNaN(parsedDueDate.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date"
      });
    }

    if (
      parsedStartDate &&
      parsedDueDate &&
      parsedDueDate < parsedStartDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be before start date"
      });
    }

    // Create project
    const project = await Project.create({
      name: name.trim(),
      description: description || "",
      status: status || "planning",
      owner: req.user._id,
      members: [req.user._id],
      startDate: parsedStartDate,
      dueDate: parsedDueDate
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project
    });

  } catch (error) {
    console.error("Create project error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while creating project"
    });
  }
};


// GET ALL USER PROJECTS
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    })
      .populate("owner", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects
    });

  } catch (error) {
    console.error("Get projects error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching projects"
    });
  }
};


// UPDATE PROJECT
export const updateProject = async (req, res) => {
  try {
    // Check role
    if (!canManageProjects(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Only Admins and Project Managers can update projects"
      });
    }

    const { id } = req.params;

    // Validate project ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    // Find project accessible to manager
    const project = await Project.findOne({
      _id: id,
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you do not have access"
      });
    }

    const {
      name,
      description,
      status,
      startDate,
      dueDate
    } = req.body;

    const allowedStatuses = [
      "planning",
      "active",
      "completed",
      "on_hold"
    ];

    // Validate and update name
    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Project name must contain 2 to 100 characters"
        });
      }

      project.name = name.trim();
    }

    // Validate and update description
    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid project description"
        });
      }

      project.description = description;
    }

    // Validate and update status
    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project status"
        });
      }

      project.status = status;
    }

    // Update start date
    if (startDate !== undefined) {
      if (startDate === null || startDate === "") {
        project.startDate = null;
      } else {
        const date = new Date(startDate);

        if (Number.isNaN(date.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date"
          });
        }

        project.startDate = date;
      }
    }

    // Update due date
    if (dueDate !== undefined) {
      if (dueDate === null || dueDate === "") {
        project.dueDate = null;
      } else {
        const date = new Date(dueDate);

        if (Number.isNaN(date.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid due date"
          });
        }

        project.dueDate = date;
      }
    }

    // Validate date order
    if (
      project.startDate &&
      project.dueDate &&
      project.dueDate < project.startDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be before start date"
      });
    }

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project
    });

  } catch (error) {
    console.error("Update project error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while updating project"
    });
  }
};


// DELETE PROJECT
export const deleteProject = async (req, res) => {
  try {
    // Check role
    if (!canManageProjects(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Only Admins and Project Managers can delete projects"
      });
    }

    const { id } = req.params;

    // Validate project ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    // Find project accessible to manager
    const project = await Project.findOne({
      _id: id,
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you do not have access"
      });
    }

    await Project.deleteOne({
      _id: project._id
    });

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully"
    });

  } catch (error) {
    console.error("Delete project error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting project"
    });
  }
};
