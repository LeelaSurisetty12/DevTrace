
import { useEffect, useState } from "react";
import {
  Plus,
  ClipboardList,
  X,
  Pencil,
  Trash2,
  MessageCircle,
  Send,
  Search,
  RotateCcw
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  description: "",
  projectId: "",
  assignedTo: "",
  priority: "medium",
  status: "open",
  dueDate: ""
};

const Issues = () => {
  const { user } = useAuth();

  const isManager =
    user?.role === "project_manager" || user?.role === "admin";

  const [issues, setIssues] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingIssue, setEditingIssue] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState(initialForm);

  // Search and filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  // Comments
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSaving, setCommentSaving] = useState(false);
  const [commentError, setCommentError] = useState("");

  // Fetch issues, projects and users
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [issueResponse, projectResponse, userResponse] =
        await Promise.all([
          API.get("/issues"),
          API.get("/projects"),
          API.get("/users")
        ]);

      setIssues(issueResponse.data.issues || []);

      const availableProjects =
        projectResponse.data.projects || [];

      setProjects(availableProjects);
      setUsers(userResponse.data.users || []);

      setFormData((previous) => ({
        ...previous,
        projectId:
          previous.projectId || availableProjects[0]?._id || ""
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load issues, projects or users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Open create form
  const openCreateForm = () => {
    if (!isManager) return;

    setEditingIssue(null);

    setFormData({
      ...initialForm,
      projectId: projects[0]?._id || ""
    });

    setError("");
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (issue) => {
    if (!isManager) return;

    setEditingIssue(issue);

    setFormData({
      title: issue.title || "",
      description: issue.description || "",
      projectId: issue.project?._id || issue.project || "",
      assignedTo: issue.assignedTo?._id || "",
      priority: issue.priority || "medium",
      status: issue.status || "open",
      dueDate: issue.dueDate
        ? new Date(issue.dueDate).toISOString().split("T")[0]
        : ""
    });

    setError("");
    setShowForm(true);
  };

  // Create or update issue
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isManager) return;

    if (!editingIssue && !formData.projectId) {
      setError("Please select a project.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editingIssue) {
        await API.put(`/issues/${editingIssue._id}`, {
          title: formData.title.trim(),
          description: formData.description,
          priority: formData.priority,
          status: formData.status,
          assignedTo: formData.assignedTo || null,
          dueDate: formData.dueDate || null
        });
      } else {
        await API.post("/issues", {
          title: formData.title.trim(),
          description: formData.description,
          project: formData.projectId,
          priority: formData.priority,
          assignedTo: formData.assignedTo || null,
          dueDate: formData.dueDate || null
        });
      }

      setShowForm(false);
      setEditingIssue(null);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save issue."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete issue
  const handleDelete = async (issueId) => {
    if (!isManager) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this issue?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setDeletingId(issueId);

      await API.delete(`/issues/${issueId}`);

      if (selectedIssue?._id === issueId) {
        setSelectedIssue(null);
        setComments([]);
      }

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete issue."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Developer updates status of their assigned issue
  const handleStatusChange = async (issueId, newStatus) => {
    try {
      setError("");

      await API.put(`/issues/${issueId}`, {
        status: newStatus
      });

      setIssues((previous) =>
        previous.map((issue) =>
          issue._id === issueId
            ? { ...issue, status: newStatus }
            : issue
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update issue status."
      );
    }
  };

  // Fetch comments
  const fetchComments = async (issueId) => {
    try {
      setCommentsLoading(true);
      setCommentError("");

      const response = await API.get(
        `/comments/issues/${issueId}`
      );

      setComments(response.data.comments || []);
    } catch (err) {
      setCommentError(
        err.response?.data?.message ||
        "Unable to load comments."
      );
    } finally {
      setCommentsLoading(false);
    }
  };

  // Open comments panel
  const openComments = (issue) => {
    setSelectedIssue(issue);
    setComments([]);
    setCommentText("");
    setCommentError("");

    fetchComments(issue._id);
  };

  // Add comment
  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) {
      setCommentError("Please enter a comment.");
      return;
    }

    try {
      setCommentSaving(true);
      setCommentError("");

      await API.post(
        `/comments/issues/${selectedIssue._id}`,
        { text: commentText.trim() }
      );

      setCommentText("");
      await fetchComments(selectedIssue._id);
    } catch (err) {
      setCommentError(
        err.response?.data?.message ||
        "Unable to add comment."
      );
    } finally {
      setCommentSaving(false);
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setCommentError("");

      await API.delete(`/comments/${commentId}`);
      await fetchComments(selectedIssue._id);
    } catch (err) {
      setCommentError(
        err.response?.data?.message ||
        "Unable to delete comment."
      );
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPriorityFilter("");
  };

  // Filter issues
  const filteredIssues = issues.filter((issue) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      !searchText ||
      issue.title?.toLowerCase().includes(searchText) ||
      issue.description?.toLowerCase().includes(searchText);

    const matchesStatus =
      !statusFilter || issue.status === statusFilter;

    const matchesPriority =
      !priorityFilter || issue.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="issues-page">

      {/* Page heading */}
      <div className="page-heading">
        <div>
          <h1>Issues</h1>
          <p>Track, assign and manage development tasks.</p>
        </div>

        {isManager && (
          <button
            className="primary-button"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            New Issue
          </button>
        )}
      </div>

      {error && (
        <p className="dashboard-error">{error}</p>
      )}

      {/* Search and filters */}
      <div className="issue-filters">

        <div className="issue-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search issues by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>

        <button
          type="button"
          className="icon-button"
          onClick={resetFilters}
          title="Reset filters"
        >
          <RotateCcw size={18} />
        </button>

      </div>

      <p className="filter-result-count">
        Showing {filteredIssues.length} of {issues.length} issues
      </p>

      {/* Create and Edit Modal - Managers only */}
      {showForm && isManager && (
        <div className="modal-overlay">
          <div className="project-modal">

            <div className="modal-heading">
              <h2>
                {editingIssue ? "Edit Issue" : "Create New Issue"}
              </h2>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Issue Title</label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter issue title"
                required
                minLength={3}
                maxLength={150}
              />

              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the issue"
                rows={3}
                maxLength={2000}
              />

              {!editingIssue && (
                <>
                  <label>Project</label>
                  <select
                    name="projectId"
                    value={formData.projectId}
                    onChange={handleChange}
                    required
                  >
                    <option value="" disabled>
                      Select a project
                    </option>

                    {projects.map((project) => (
                      <option
                        key={project._id}
                        value={project._id}
                      >
                        {project.name}
                      </option>
                    ))}
                  </select>
                </>
              )}

              <label>Assign Developer</label>
              <select
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
              >
                <option value="">Unassigned</option>

                {users
                  .filter((person) =>
                    person.role === "developer" ||
                    person.role === "admin"
                  )
                  .map((person) => (
                    <option
                      key={person._id}
                      value={person._id}
                    >
                      {person.name} ({person.role})
                    </option>
                  ))}
              </select>

              <label>Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>

              {editingIssue && (
                <>
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </>
              )}

              <label>Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
              />

              <button
                className="primary-button modal-submit"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingIssue
                    ? "Update Issue"
                    : "Create Issue"}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* Comments Modal */}
      {selectedIssue && (
        <div className="modal-overlay">
          <div className="project-modal comments-modal">

            <div className="modal-heading">
              <div>
                <h2>Comments</h2>
                <p>{selectedIssue.title}</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => {
                  setSelectedIssue(null);
                  setComments([]);
                  setCommentText("");
                }}
              >
                <X size={20} />
              </button>
            </div>

            {commentError && (
              <p className="dashboard-error">{commentError}</p>
            )}

            <div className="comments-list">

              {commentsLoading ? (
                <p>Loading comments...</p>
              ) : comments.length === 0 ? (
                <div className="empty-comments">
                  <MessageCircle size={32} />
                  <p>No comments yet. Start the discussion!</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div
                    className="comment-item"
                    key={comment._id}
                  >
                    <div className="comment-content">
                      <strong>
                        {comment.author?.name || "Unknown user"}
                      </strong>

                      <p>{comment.text}</p>

                      <small>
                        {new Date(comment.createdAt).toLocaleString()}
                      </small>
                    </div>

                    <button
                      type="button"
                      className="icon-button delete-button"
                      aria-label="Delete comment"
                      onClick={() =>
                        handleDeleteComment(comment._id)
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}

            </div>

            <form
              className="comment-form"
              onSubmit={handleAddComment}
            >
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                rows={3}
                maxLength={1000}
                required
              />

              <button
                type="submit"
                className="primary-button"
                disabled={commentSaving || !commentText.trim()}
              >
                <Send size={16} />
                {commentSaving ? "Sending..." : "Add Comment"}
              </button>
            </form>

          </div>
        </div>
      )}

      {/* Loading */}
      {loading && <p>Loading issues...</p>}

      {/* Empty state */}
      {!loading && filteredIssues.length === 0 && (
        <div className="empty-state">
          <ClipboardList size={40} />
          <h3>No matching issues</h3>
          <p>Try changing your search or filters.</p>
        </div>
      )}

      {/* Issues table */}
      {!loading && filteredIssues.length > 0 && (
        <div className="issues-table-wrapper">

          <table className="issues-table">

            <thead>
              <tr>
                <th>Issue</th>
                <th>Project</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredIssues.map((issue) => {
                const assignedUserId =
                  issue.assignedTo?._id || issue.assignedTo;

                const isAssignedToCurrentUser =
                  assignedUserId?.toString() === user?._id?.toString();

                return (
                  <tr key={issue._id}>

                    <td>
                      <strong>{issue.title}</strong>
                      <p>{issue.description}</p>
                    </td>

                    <td>
                      {issue.project?.name || "Unknown"}
                    </td>

                    <td>
                      <span className={`priority ${issue.priority}`}>
                        {issue.priority}
                      </span>
                    </td>

                    <td>
                      <span className={`issue-status ${issue.status}`}>
                        {issue.status?.replace("_", " ")}
                      </span>
                    </td>

                    <td>
                      {issue.assignedTo?.name || "Unassigned"}
                    </td>

                    <td>
                      <div className="issue-actions">

                        {/* Everyone can view comments */}
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`View comments for ${issue.title}`}
                          onClick={() => openComments(issue)}
                        >
                          <MessageCircle size={17} />
                        </button>

                        {isManager ? (
                          <>
                            <button
                              type="button"
                              className="icon-button"
                              aria-label={`Edit ${issue.title}`}
                              onClick={() => openEditForm(issue)}
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              className="icon-button delete-button"
                              aria-label={`Delete ${issue.title}`}
                              onClick={() => handleDelete(issue._id)}
                              disabled={deletingId === issue._id}
                            >
                              <Trash2 size={17} />
                            </button>
                          </>
                        ) : isAssignedToCurrentUser ? (
                          <select
                            value={issue.status}
                            onChange={(e) =>
                              handleStatusChange(
                                issue._id,
                                e.target.value
                              )
                            }
                            aria-label={`Update status of ${issue.title}`}
                          >
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        ) : null}

                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>
      )}

    </div>
  );
};

export default Issues;
