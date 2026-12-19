
import { useEffect, useState } from "react";
import { Activity as ActivityIcon } from "lucide-react";
import API from "../services/api";

const Activity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const projectResponse = await API.get("/projects");
        const projects = projectResponse.data.projects || [];

        const activityResponses = await Promise.all(
          projects.map((project) =>
            API.get(`/activities/project/${project._id}`)
          )
        );

        const allActivities = activityResponses.flatMap(
          (response) => response.data.activities || []
        );

        allActivities.sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        setActivities(allActivities);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load activity history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  return (
    <div className="activity-page">
      <div className="page-heading">
        <div>
          <h1>Activity</h1>
          <p>Monitor recent actions across your projects.</p>
        </div>
      </div>

      {loading && <p>Loading activity...</p>}

      {error && <p className="dashboard-error">{error}</p>}

      {!loading && !error && activities.length === 0 && (
        <div className="empty-state">
          <ActivityIcon size={40} />
          <h3>No activity yet</h3>
          <p>Project updates will appear here.</p>
        </div>
      )}

      {!loading && !error && activities.length > 0 && (
        <div className="activity-list">
          {activities.map((item) => (
            <div className="activity-item" key={item._id}>
              <div className="activity-icon">
                <ActivityIcon size={19} />
              </div>

              <div className="activity-details">
                <p>{item.description}</p>

                <span>
                  {item.performedBy?.name || "Unknown user"}
                  {" · "}
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Activity;
