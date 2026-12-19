
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Issues from "./pages/Issues";
import Activity from "./pages/Activity";
import Settings from "./pages/Settings";

import Layout from "./components/Layout";
import MyTasks from "./pages/MyTasks";
import Chat from "./pages/Chat";


const App = () => {
  const { user } = useAuth();

  return (
    <Routes>

      {/* Authentication routes */}
      <Route
        path="/login"
        element={
          user ? <Navigate to="/" replace /> : <Login />
        }
      />

      <Route
        path="/register"
        element={
          user ? <Navigate to="/" replace /> : <Register />
        }
      />

      {/* Dashboard */}
      <Route
        path="/"
        element={
          user ? (
            <Layout>
              <Dashboard />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Projects */}
      <Route
        path="/projects"
        element={
          user ? (
            <Layout>
              <Projects />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Issues */}
      <Route
        path="/issues"
        element={
          user ? (
            <Layout>
              <Issues />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Activity */}
      <Route
        path="/activity"
        element={
          user ? (
            <Layout>
              <Activity />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Settings */}
      <Route
        path="/settings"
        element={
          user ? (
            <Layout>
              <Settings />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Project Group Chat */}
<Route
  path="/projects/:projectId/chat"
  element={
    user ? (
      <Layout>
        <Chat />
      </Layout>
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>

      {/* Unknown routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

      {/* My Tasks */}
<Route
  path="/my-tasks"
  element={
    user ? (
      <Layout>
        <MyTasks />
      </Layout>
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>

    </Routes>
  );
};

export default App;
