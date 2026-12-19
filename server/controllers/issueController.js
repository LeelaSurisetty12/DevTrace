
import mongoose from "mongoose";
import Issue from "../models/Issue.js";
import Project from "../models/Project.js";
import logActivity from "../services/activityService.js";
import User from "../models/User.js";
import sendAssignmentEmail from "../services/emailService.js";
import Notification from "../models/Notification.js";

// CREATE ISSUE

// CREATE ISSUE
export const createIssue = async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      assignedTo,
      priority,
      dueDate
    } = req.body;

    // 1. Only Admins and Project Managers can create issues
    if (!["admin", "project_manager"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Only Admins and Project Managers can create issues"
      });
    }

    // 2. Validate title
    if (
      !title ||
      typeof title !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 150
    ) {
      return res.status(400).json({
        success: false,
        message: "Issue title must be between 3 and 150 characters"
      });
    }

    // 3. Validate project ID
    if (!project || !mongoose.Types.ObjectId.isValid(project)) {
      return res.status(400).json({
        success: false,
        message: "A valid project ID is required"
      });
    }

    // 4. Check project access
    const projectExists = await Project.findOne({
      _id: project,
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    });

    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: "Project not found or access denied"
      });
    }

    // 5. Validate priority
    const validPriorities = [
      "low",
      "medium",
      "high",
      "critical"
    ];

    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority"
      });
    }


    // 6. Validate assigned user ID
    if (
      assignedTo &&
      !mongoose.Types.ObjectId.isValid(assignedTo)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid assigned user ID"
      });
    }

    // 7. Validate project membership and Developer role
    if (assignedTo) {
      const isProjectMember = projectExists.members.some(
        (member) => member.toString() === assignedTo.toString()
      );

      if (!isProjectMember) {
        return res.status(400).json({
          success: false,
          message: "Assigned user must be a member of this project"
        });
      }

      const developer = await User.findOne({
        _id: assignedTo,
        role: "developer"
      });

      if (!developer) {
        return res.status(400).json({
          success: false,
          message: "Tasks can only be assigned to Developers"
        });
      }
    }


    // 7. Validate due date
    if (
      dueDate &&
      Number.isNaN(Date.parse(dueDate))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date"
      });
    }

    // 8. Create issue
    const issue = await Issue.create({
      title: title.trim(),
      description: description || "",
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority: priority || "medium",
      dueDate: dueDate || null
    });

    // 9. Record activity
    await logActivity({
      project: issue.project,
      issue: issue._id,
      performedBy: req.user._id,
      action: "issue_created",
      description: `Created issue: ${issue.title}`
    });

    // 10. Populate issue details
    const populatedIssue = await Issue.findById(issue._id)
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    // Create in-app notification for the assigned developer
if (populatedIssue.assignedTo) {
  await Notification.create({
    recipient: populatedIssue.assignedTo._id,
    sender: req.user._id,
    issue: populatedIssue._id,
    message: `You have been assigned a new task: ${populatedIssue.title}`,
    type: "task_assigned"
  });
}

      // Send email notification to assigned developer
if (populatedIssue.assignedTo) {
  await sendAssignmentEmail(
    populatedIssue.assignedTo,
    populatedIssue,
    populatedIssue.project
  );
}

    // 11. Send response
    return res.status(201).json({
      success: true,
      message: "Issue created successfully",
      issue: populatedIssue
    });

  } catch (error) {
    console.error("Create issue error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create issue"
    });
  }
};



// GET ALL ISSUES
export const getIssues = async (req, res) => {
  try {
    const {
      projectId,
      status,
      priority,
      search
    } = req.query;

    // Pagination
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    // Find accessible projects
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    }).select("_id");

    const projectIds = projects.map(
      (project) => project._id
    );

    // Build issue query
    const query = {
      project: { $in: projectIds }
    };

    // Filter by project
    if (projectId) {
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID"
        });
      }

      query.project = {
        $in: projectIds.filter(
          (id) => id.toString() === projectId
        )
      };
    }

    // Filter by status
    if (status) {
      const validStatuses = [
        "open",
        "in_progress",
        "resolved",
        "closed"
      ];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue status"
        });
      }

      query.status = status;
    }

    // Filter by priority
    if (priority) {
      const validPriorities = [
        "low",
        "medium",
        "high",
        "critical"
      ];

      if (!validPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue priority"
        });
      }

      query.priority = priority;
    }

    // Search by title or description
    if (search && search.trim()) {
      const safeSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.$or = [
        {
          title: {
            $regex: safeSearch,
            $options: "i"
          }
        },
        {
          description: {
            $regex: safeSearch,
            $options: "i"
          }
        }
      ];
    }

    const totalIssues = await Issue.countDocuments(query);

    // Retrieve issues
    const issues = await Issue.find(query)
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: issues.length,
      pagination: {
        totalIssues,
        currentPage: page,
        totalPages: Math.ceil(totalIssues / limit),
        limit
      },
      issues
    });

  } catch (error) {
    console.error("Get issues error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve issues"
    });
  }
};

// GET MY TASKS
export const getMyTasks = async (req, res) => {
  try {
    const {
      status,
      priority,
      search
    } = req.query;

    // Only fetch issues assigned to the logged-in user
    const query = {
      assignedTo: req.user._id
    };

    // Filter by status
    if (status) {
      const validStatuses = [
        "open",
        "in_progress",
        "resolved",
        "closed"
      ];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue status"
        });
      }

      query.status = status;
    }

    // Filter by priority
    if (priority) {
      const validPriorities = [
        "low",
        "medium",
        "high",
        "critical"
      ];

      if (!validPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue priority"
        });
      }

      query.priority = priority;
    }

    // Search by title or description
    if (search && search.trim()) {
      const safeSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.$or = [
        {
          title: {
            $regex: safeSearch,
            $options: "i"
          }
        },
        {
          description: {
            $regex: safeSearch,
            $options: "i"
          }
        }
      ];
    }

    const issues = await Issue.find(query)
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ dueDate: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: issues.length,
      tasks: issues
    });

  } catch (error) {
    console.error("Get my tasks error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your tasks"
    });
  }
};

// UPDATE ISSUE
export const updateIssue = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate issue ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID"
      });
    }

    // 2. Find issue
    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found"
      });
    }

    // 3. Check project access
    const projectExists = await Project.findOne({
      _id: issue.project,
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    });

    if (!projectExists) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this issue"
      });
    }

    const {
      title,
      description,
      status,
      priority,
      assignedTo,
      dueDate
    } = req.body;

    const isManager = ["admin", "project_manager"].includes(
      req.user.role
    );

    // 4. Developer permissions
    if (!isManager) {
      // Developer can update only their own assigned issue
      if (
        !issue.assignedTo ||
        issue.assignedTo.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only update issues assigned to you"
        });
      }

      // Developers can only change status
      const allowedFields = ["status"];

      const attemptedFields = Object.keys(req.body);

      const hasRestrictedFields = attemptedFields.some(
        (field) => !allowedFields.includes(field)
      );

      if (hasRestrictedFields) {
        return res.status(403).json({
          success: false,
          message: "Developers can only update issue status"
        });
      }
    }

    // 5. Store previous values for activity tracking
    const previousStatus = issue.status;
    const previousPriority = issue.priority;
    const previousTitle = issue.title;
    const previousAssignedTo = issue.assignedTo
      ? issue.assignedTo.toString()
      : null;

    // 6. Validate and update title
    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        title.trim().length < 3 ||
        title.trim().length > 150
      ) {
        return res.status(400).json({
          success: false,
          message: "Title must be between 3 and 150 characters"
        });
      }

      issue.title = title.trim();
    }

    // 7. Validate and update description
    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.length > 2000
      ) {
        return res.status(400).json({
          success: false,
          message: "Description cannot exceed 2000 characters"
        });
      }

      issue.description = description;
    }

    // 8. Validate and update status
    if (status !== undefined) {
      const validStatuses = [
        "open",
        "in_progress",
        "resolved",
        "closed"
      ];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status"
        });
      }

      issue.status = status;
    }

    // 9. Validate and update priority
    if (priority !== undefined) {
      if (
        !["low", "medium", "high", "critical"].includes(priority)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority"
        });
      }

      issue.priority = priority;
    }

    // 10. Validate and update assigned developer
    if (assignedTo !== undefined) {
      if (
        assignedTo !== null &&
        !mongoose.Types.ObjectId.isValid(assignedTo)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid assigned user ID"
        });
      }

      if (assignedTo !== null) {
        // Check that the user is a member of this project
        const isProjectMember = projectExists.members.some(
          (member) => member.toString() === assignedTo.toString()
        );

        if (!isProjectMember) {
          return res.status(400).json({
            success: false,
            message: "Assigned user must be a member of this project"
          });
        }

        // Check that the selected user has the Developer role
        const developer = await User.findOne({
          _id: assignedTo,
          role: "developer"
        });

        if (!developer) {
          return res.status(400).json({
            success: false,
            message: "Tasks can only be assigned to Developers"
          });
        }
      }

      issue.assignedTo = assignedTo;
    }

    // 11. Validate and update due date
    if (dueDate !== undefined) {
      if (
        dueDate !== null &&
        (
          typeof dueDate !== "string" ||
          Number.isNaN(Date.parse(dueDate))
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid due date"
        });
      }

      issue.dueDate = dueDate;
    }

    // 12. Save changes
    await issue.save();

    // 13. Track changes
    const changes = [];

    if (previousStatus !== issue.status) {
      changes.push(
        `status from ${previousStatus} to ${issue.status}`
      );
    }

    if (previousPriority !== issue.priority) {
      changes.push(
        `priority from ${previousPriority} to ${issue.priority}`
      );
    }

    if (previousTitle !== issue.title) {
      changes.push(
        `title from "${previousTitle}" to "${issue.title}"`
      );
    }

    const currentAssignedTo = issue.assignedTo
      ? issue.assignedTo.toString()
      : null;

    if (previousAssignedTo !== currentAssignedTo) {
      changes.push("assignee changed");
    }

    // 14. Record activity
    await logActivity({
      project: issue.project,
      issue: issue._id,
      performedBy: req.user._id,
      action: "issue_updated",
      description: changes.length
        ? `Updated issue: ${changes.join(", ")}`
        : "Updated issue details"
    });

    // 15. Return updated issue
    const updatedIssue = await Issue.findById(issue._id)
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Issue updated successfully",
      issue: updatedIssue
    });

  } catch (error) {
    console.error("Update issue error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update issue"
    });
  }
};




// DELETE ISSUE
export const deleteIssue = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate issue ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID"
      });
    }

    // 2. Find issue
    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found"
      });
    }

    // 3. Check user role
    if (!["admin", "project_manager"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Only Admins and Project Managers can delete issues"
      });
    }

    // 4. Check project access
    const projectExists = await Project.findOne({
      _id: issue.project,
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    });

    if (!projectExists) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this issue"
      });
    }

    // 5. Record activity before deleting
    await logActivity({
      project: issue.project,
      issue: issue._id,
      performedBy: req.user._id,
      action: "issue_deleted",
      description: `Deleted issue: ${issue.title}`
    });

    // 6. Delete issue
    await issue.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Issue deleted successfully"
    });

  } catch (error) {
    console.error("Delete issue error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete issue"
    });
  }
};