
import Activity from "../models/Activity.js";

const logActivity = async ({
  project,
  issue = null,
  performedBy,
  action,
  description
}) => {
  try {
    const activity = await Activity.create({
      project,
      issue,
      performedBy,
      action,
      description
    });

    return activity;
  } catch (error) {
    console.error("Activity logging failed:", error.message);
    return null;
  }
};

export default logActivity;
