
import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Issue from "../models/Issue.js";
import Project from "../models/Project.js";
import logActivity from "../services/activityService.js";

// @desc    Add a comment to an issue
// @route   POST /api/comments/issues/:issueId
// @access  Private
export const createComment = async (req, res) => {
  try {
    const { issueId } = req.params;
    const { text } = req.body;

    // Validate issue ID
    if (!mongoose.Types.ObjectId.isValid(issueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID."
      });
    }

    // Validate comment text
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required."
      });
    }

    if (text.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 1000 characters."
      });
    }

    // Find the issue
    const issue = await Issue.findById(issueId);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found."
      });
    }

    // Check whether the user can access the project
    const project = await Project.findOne({
      _id: issue.project,
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    });

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this project."
      });
    }

    // Create comment
    const comment = await Comment.create({
      issue: issue._id,
      author: req.user._id,
      text: text.trim()
    });

    // Populate author details
    await comment.populate("author", "name email");

    // Record activity
    await logActivity({
      project: issue.project,
      issue: issue._id,
      performedBy: req.user._id,
      action: "comment_added",
      description: `Added a comment to issue: ${issue.title}`
    });

    return res.status(201).json({
      success: true,
      message: "Comment added successfully.",
      comment
    });

  } catch (error) {
    console.error("Create comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to add comment."
    });
  }
};


// @desc    Get all comments for an issue
// @route   GET /api/comments/issues/:issueId
// @access  Private
export const getComments = async (req, res) => {
  try {
    const { issueId } = req.params;

    // Validate issue ID
    if (!mongoose.Types.ObjectId.isValid(issueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID."
      });
    }

    // Find the issue
    const issue = await Issue.findById(issueId);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found."
      });
    }

    // Check project access
    const project = await Project.findOne({
      _id: issue.project,
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    });

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this project."
      });
    }

    // Retrieve comments
    const comments = await Comment.find({ issue: issueId })
      .populate("author", "name email")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: comments.length,
      comments
    });

  } catch (error) {
    console.error("Get comments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve comments."
    });
  }
};


// @desc    Delete a comment
// @route   DELETE /api/comments/:commentId
// @access  Private
export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    // Validate comment ID
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID."
      });
    }

    // Find the comment
    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found."
      });
    }

    // Find the related issue
    const issue = await Issue.findById(comment.issue);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Related issue not found."
      });
    }

    // Check project access
    const project = await Project.findOne({
      _id: issue.project,
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    });

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this project."
      });
    }

    // Only the comment author or project owner can delete it
    const isAuthor = comment.author.equals(req.user._id);
    const isProjectOwner = project.owner.equals(req.user._id);

    if (!isAuthor && !isProjectOwner) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own comments."
      });
    }

    // Delete comment
    await comment.deleteOne();

    // Record activity
    await logActivity({
      project: issue.project,
      issue: issue._id,
      performedBy: req.user._id,
      action: "comment_deleted",
      description: `Deleted a comment from issue: ${issue.title}`
    });

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully."
    });

  } catch (error) {
    console.error("Delete comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete comment."
    });
  }
};
