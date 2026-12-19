
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  ClipboardCheck,
  Activity,
  Settings,
  Bug
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "./Sidebar.css";

const Sidebar = () => {
  const { user } = useAuth();

  const isManager =
    user?.role === "project_manager" || user?.role === "admin";

  const links = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Projects", path: "/projects", icon: FolderKanban },
    { name: "Issues", path: "/issues", icon: ClipboardList },
    { name: "My Tasks", path: "/my-tasks", icon: ClipboardCheck },
    { name: "Activity", path: "/activity", icon: Activity },
    { name: "Settings", path: "/settings", icon: Settings }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Bug size={27} />
        <h2>DevTrace</h2>
      </div>

      <div className="sidebar-user-role">
        <span className="role-label">YOUR ROLE</span>
        <span className="role-value">
          {isManager ? "Project Manager" : "Developer"}
        </span>
      </div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-nav">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{link.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <span className="status-dot"></span>
        System operational
      </div>
    </aside>
  );
};

export default Sidebar;
