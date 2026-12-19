
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  Plus,
  CalendarDays,
  X,
  MessageCircle,
  Trash2
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Projects = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isManager =
    user?.role === "project_manager" || user?.role === "admin";

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "planning",
    dueDate: ""
  });

  // Fetch Projects
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/projects");
      setProjects(response.data.projects || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load projects."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Handle Form Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Create Project
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await API.post("/projects", formData);

      setProjects((previous) => [
        response.data.project,
        ...previous
      ]);

      setFormData({
        name: "",
        description: "",
        status: "planning",
        dueDate: ""
      });

      setShowForm(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create project."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Project
  const handleDeleteProject = async (projectId, projectName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${projectName}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(projectId);
      setError("");

      await API.delete(`/projects/${projectId}`);

      setProjects((previous) =>
        previous.filter((project) => project._id !== projectId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete project."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Open Group Chat
  const openProjectChat = (projectId) => {
    navigate(`/projects/${projectId}/chat`);
  };

  return (
    <div className="projects-page">

      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <h1>Projects</h1>
          <p>Manage and track your development projects.</p>
        </div>

        {isManager && (
          <button
            className="primary-button"
            onClick={() => setShowForm(true)}
            type="button"
          >
            <Plus size={18} />
            New Project
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <p className="dashboard-error">{error}</p>
      )}

      {/* Create Project Modal */}
      {showForm && isManager && (
        <div className="modal-overlay">
          <div className="project-modal">

            <div className="modal-heading">
              <h2>Create New Project</h2>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Project Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter project name"
                required
                minLength={3}
                maxLength={100}
              />

              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your project"
                rows={3}
              />

              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>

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
                {saving ? "Creating..." : "Create Project"}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && <p>Loading projects...</p>}

      {/* Empty State */}
      {!loading && projects.length === 0 && (
        <div className="empty-state">
          <FolderKanban size={40} />

          <h3>No projects found</h3>

          <p>
            {isManager
              ? "Create your first project to get started."
              : "No projects are available."}
          </p>
        </div>
      )}

      {/* Projects Grid */}
      {!loading && projects.length > 0 && (
        <div className="projects-grid">

          {projects.map((project) => (
            <div
              className="project-card"
              key={project._id}
            >

              <div className="project-card-top">

                <div className="project-icon">
                  <FolderKanban size={22} />
                </div>

                <span
                  className={`project-status ${project.status}`}
                >
                  {project.status?.replace("_", " ")}
                </span>

              </div>

              <h3>{project.name}</h3>

              <p className="project-description">
                {project.description ||
                  "No description provided."}
              </p>

              <div className="project-meta">
                <CalendarDays size={16} />

                <span>
                  {project.dueDate
                    ? new Date(project.dueDate).toLocaleDateString()
                    : "No due date"}
                </span>
              </div>

              {/* Project Actions */}
              <div className="project-card-actions">

                <button
                  className="project-chat-button"
                  onClick={() => openProjectChat(project._id)}
                  type="button"
                >
                  <MessageCircle size={17} />
                  Group Chat
                </button>

                {isManager && (
                  <button
                    className="project-delete-button"
                    onClick={() =>
                      handleDeleteProject(
                        project._id,
                        project.name
                      )
                    }
                    type="button"
                    disabled={deletingId === project._id}
                  >
                    <Trash2 size={17} />
                    {deletingId === project._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                )}

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
};

export default Projects;
