
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FolderKanban,
  CalendarDays,
  Users,
  ClipboardList,
  MessageCircle,
  CheckCircle,
  Clock
} from "lucide-react";

import API from "../services/api";

const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [projectResponse, issueResponse] = await Promise.all([
          API.get(`/projects/${projectId}`),
          API.get(`/issues?projectId=${projectId}&limit=100`)
        ]);

        setProject(
          projectResponse.data.project || projectResponse.data
        );

        setIssues(issueResponse.data.issues || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load project details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProjectDetails();
  }, [projectId]);

  if (loading) {
    return <p>Loading project details...</p>;
  }

  if (error) {
    return (
      <div>
        <button
          className="secondary-button"
          onClick={() => navigate("/projects")}
        >
          <ArrowLeft size={17} /> Back to Projects
        </button>
        <p className="dashboard-error">{error}</p>
      </div>
    );
  }

  if (!project) {
    return <p>Project not found.</p>;
  }

  const totalIssues = issues.length;

  const completedIssues = issues.filter(
    (issue) =>
      issue.status === "resolved" ||
      issue.status === "closed"
  ).length;

  const progress = totalIssues
    ? Math.round((completedIssues / totalIssues) * 100)
    : 0;

  const inProgressIssues = issues.filter(
    (issue) => issue.status === "in_progress"
  ).length;

  const members = project.members || [];

  return (
    <div className="project-details-page">
      <button
        className="secondary-button"
        onClick={() => navigate("/projects")}
      >
        <ArrowLeft size={17} />
        Back to Projects
      </button>

      <div className="dashboard-heading project-details-heading">
        <div>
          <div className="project-details-title">
            <FolderKanban size={27} />
            <h1>{project.name}</h1>
          </div>

          <p>
            {project.description || "No project description available."}
          </p>
        </div>

        <span className={`project-status ${project.status}`}>
          {project.status?.replace("_", " ")}
        </span>
      </div>

      <div className="project-details-grid">
        <div className="stat-card">
          <ClipboardList size={23} />
          <div>
            <p>Total Issues</p>
            <h2>{totalIssues}</h2>
          </div>
        </div>

        <div className="stat-card">
          <CheckCircle size={23} />
          <div>
            <p>Completed</p>
            <h2>{completedIssues}</h2>
          </div>
        </div>

        <div className="stat-card">
          <Clock size={23} />
          <div>
            <p>In Progress</p>
            <h2>{inProgressIssues}</h2>
          </div>
        </div>

        <div className="stat-card">
          <Users size={23} />
          <div>
            <p>Team Members</p>
            <h2>{members.length}</h2>
          </div>
        </div>
      </div>

      <div className="project-details-section">
        <h2>Project Progress</h2>

        <div className="project-progress-info">
          <span>Completed tasks</span>
          <strong>{progress}%</strong>
        </div>

        <div className="project-progress-track">
          <div
            className="project-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="project-details-section">
        <h2>Project Information</h2>

        <div className="project-info-row">
          <CalendarDays size={19} />
          <span>
            Due Date:{" "}
            {project.dueDate
              ? new Date(project.dueDate).toLocaleDateString()
              : "Not specified"}
          </span>
        </div>

        <div className="project-info-row">
          <Users size={19} />
          <span>Project Team: {members.length} members</span>
        </div>
      </div>

      <div className="project-details-section">
        <h2>Project Team</h2>

        {members.length === 0 ? (
          <p>No team members available.</p>
        ) : (
          <div className="project-members-list">
            {members.map((member) => (
              <div
                className="project-member"
                key={member._id || member}
              >
                <Users size={18} />
                <span>
                  {member.name || "Project member"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="project-details-section">
        <h2>Recent Issues</h2>

        {issues.length === 0 ? (
          <p>No issues have been created for this project.</p>
        ) : (
          <div className="project-issues-list">
            {issues.slice(0, 8).map((issue) => (
              <div className="project-issue" key={issue._id}>
                <div>
                  <strong>{issue.title}</strong>
                  <p>
                    Assigned to:{" "}
                    {issue.assignedTo?.name || "Unassigned"}
                  </p>
                </div>

                <span className={`issue-status ${issue.status}`}>
                  {issue.status?.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="project-details-actions">
        <button
          className="primary-button"
          onClick={() => navigate(`/projects/${projectId}/chat`)}
        >
          <MessageCircle size={18} />
          Open Group Chat
        </button>

        <button
          className="secondary-button"
          onClick={() => navigate(`/issues?projectId=${projectId}`)}
        >
          <ClipboardList size={18} />
          View Issues
        </button>
      </div>
    </div>
  );
};

export default ProjectDetails;
