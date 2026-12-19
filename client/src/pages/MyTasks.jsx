
import { useEffect, useState } from "react";
import api from "../services/api";
import "./MyTasks.css";

function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/issues/tasks");
      setTasks(response.data.tasks || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load your tasks"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const updateStatus = async (taskId, newStatus) => {
    try {
      await api.put(`/issues/${taskId}`, {
        status: newStatus
      });

      await fetchTasks();
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to update task status"
      );
    }
  };

  if (loading) {
    return <div className="page-container">Loading your tasks...</div>;
  }

  if (error) {
    return <div className="page-container">{error}</div>;
  }

  return (
    <div className="my-tasks-page">
      <div className="my-tasks-heading">
        <div>
          <h1>My Tasks</h1>
          <p>View and manage the tasks assigned to you.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <p>{tasks.length}</p>
        </div>

        <div className="stat-card">
          <h3>Open</h3>
          <p>{tasks.filter(task => task.status === "open").length}</p>
        </div>

        <div className="stat-card">
          <h3>In Progress</h3>
          <p>
            {tasks.filter(task => task.status === "in_progress").length}
          </p>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <p>
            {tasks.filter(task =>
              ["resolved", "closed"].includes(task.status)
            ).length}
          </p>
        </div>
      </div>

      <div className="tasks-list">
        {tasks.length === 0 ? (
          <p>No tasks have been assigned to you yet.</p>
        ) : (
          tasks.map(task => (
            <div className="task-card" key={task._id}>
              <div className="task-details">
                <h3>{task.title}</h3>

                <p>{task.description}</p>

                <p>
                  <strong>Project:</strong>{" "}
                  {task.project?.name || "Unknown"}
                </p>

                <p>
                  <strong>Priority:</strong> {task.priority}
                </p>

                <p>
                  <strong>Due Date:</strong>{" "}
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : "Not set"}
                </p>
              </div>

              <div className="task-status">
                <label htmlFor={`status-${task._id}`}>
                  Update Status
                </label>

                <select
                  id={`status-${task._id}`}
                  value={task.status}
                  onChange={e =>
                    updateStatus(task._id, e.target.value)
                  }
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MyTasks;
