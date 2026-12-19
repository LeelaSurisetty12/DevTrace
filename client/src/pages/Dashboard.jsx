
import { useEffect, useState } from "react";
import {
  FolderKanban,
  ClipboardList,
  CircleDot,
  Clock,
  AlertTriangle,
  Users,
  CheckCircle,
  ListTodo
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isManager = ["project_manager", "admin"].includes(
    user?.role
  );

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/dashboard/stats");
        setStats(response.data.dashboard);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user?._id]);

  const managerCards = stats
    ? [
        {
          title: "Total Projects",
          value: stats.totalProjects,
          icon: FolderKanban,
          color: "blue"
        },
        {
          title: "Total Issues",
          value: stats.totalIssues,
          icon: ClipboardList,
          color: "purple"
        },
        {
          title: "Total Developers",
          value: stats.totalDevelopers,
          icon: Users,
          color: "green"
        },
        {
          title: "Open Issues",
          value: stats.openIssues,
          icon: CircleDot,
          color: "orange"
        },
        {
          title: "In Progress",
          value: stats.inProgressIssues,
          icon: Clock,
          color: "green"
        },
        {
          title: "Critical Issues",
          value: stats.criticalIssues,
          icon: AlertTriangle,
          color: "red"
        }
      ]
    : [];

  const developerCards = stats
    ? [
        {
          title: "My Total Tasks",
          value: stats.totalTasks,
          icon: ClipboardList,
          color: "blue"
        },
        {
          title: "Open Tasks",
          value: stats.openTasks,
          icon: CircleDot,
          color: "orange"
        },
        {
          title: "In Progress",
          value: stats.inProgressTasks,
          icon: Clock,
          color: "purple"
        },
        {
          title: "Completed Tasks",
          value: stats.resolvedTasks + stats.closedTasks,
          icon: CheckCircle,
          color: "green"
        },
        {
          title: "High Priority",
          value: stats.highPriorityTasks,
          icon: AlertTriangle,
          color: "red"
        },
        {
          title: "Critical Tasks",
          value: stats.criticalTasks,
          icon: ListTodo,
          color: "orange"
        }
      ]
    : [];

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  if (error) {
    return <p className="dashboard-error">{error}</p>;
  }

  const cards = isManager ? managerCards : developerCards;

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>
            {isManager
              ? "Monitor your projects and development team."
              : "Track your assigned tasks and development progress."}
          </p>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="stat-card" key={card.title}>
              <div className={`stat-icon ${card.color}`}>
                <Icon size={23} />
              </div>

              <div>
                <p>{card.title}</p>
                <h2>{card.value ?? 0}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-welcome">
        <h2>
          Welcome, {user?.name || "User"}!
        </h2>

        <p>
          {isManager
            ? "Manage projects, monitor all issues, and track your development team's progress in one place."
            : "Focus on your assigned tasks, update their progress, and collaborate with your project team."}
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
