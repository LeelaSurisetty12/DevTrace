
import Project from "../models/Project.js";
import Issue from "../models/Issue.js";
import User from "../models/User.js";

export const getDashboardStats = async (req, res) => {
  try {
    const isManager = ["project_manager", "admin"].includes(
      req.user.role
    );

    // DEVELOPER DASHBOARD
    if (!isManager) {
      const taskQuery = {
        assignedTo: req.user._id
      };

      const [
        totalTasks,
        openTasks,
        inProgressTasks,
        resolvedTasks,
        closedTasks,
        highPriorityTasks,
        criticalTasks
      ] = await Promise.all([
        Issue.countDocuments(taskQuery),
        Issue.countDocuments({ ...taskQuery, status: "open" }),
        Issue.countDocuments({ ...taskQuery, status: "in_progress" }),
        Issue.countDocuments({ ...taskQuery, status: "resolved" }),
        Issue.countDocuments({ ...taskQuery, status: "closed" }),
        Issue.countDocuments({ ...taskQuery, priority: "high" }),
        Issue.countDocuments({ ...taskQuery, priority: "critical" })
      ]);

      return res.status(200).json({
        success: true,
        dashboard: {
          role: "developer",
          totalTasks,
          openTasks,
          inProgressTasks,
          resolvedTasks,
          closedTasks,
          highPriorityTasks,
          criticalTasks
        }
      });
    }

    // PROJECT MANAGER DASHBOARD
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    }).select("_id");

    const projectIds = projects.map((project) => project._id);

    const projectQuery = {
      project: { $in: projectIds }
    };

    const [
      totalIssues,
      openIssues,
      inProgressIssues,
      resolvedIssues,
      closedIssues,
      criticalIssues,
      highPriorityIssues,
      totalDevelopers
    ] = await Promise.all([
      Issue.countDocuments(projectQuery),
      Issue.countDocuments({ ...projectQuery, status: "open" }),
      Issue.countDocuments({ ...projectQuery, status: "in_progress" }),
      Issue.countDocuments({ ...projectQuery, status: "resolved" }),
      Issue.countDocuments({ ...projectQuery, status: "closed" }),
      Issue.countDocuments({ ...projectQuery, priority: "critical" }),
      Issue.countDocuments({ ...projectQuery, priority: "high" }),
      User.countDocuments({ role: "developer" })
    ]);

    return res.status(200).json({
      success: true,
      dashboard: {
        role: "project_manager",
        totalProjects: projects.length,
        totalIssues,
        openIssues,
        inProgressIssues,
        resolvedIssues,
        closedIssues,
        criticalIssues,
        highPriorityIssues,
        totalDevelopers
      }
    });

  } catch (error) {
    console.error("Dashboard statistics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard statistics."
    });
  }
};
