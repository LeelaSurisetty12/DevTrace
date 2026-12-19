
import nodemailer from "nodemailer";

// Send task assignment email
const sendAssignmentEmail = async (developer, issue, project) => {
  try {
    if (!developer?.email) {
      console.log("Developer email not available");
      return;
    }

    // Create transporter when the function runs
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER?.trim(),
        pass: process.env.EMAIL_PASS?.trim().replace(/\s/g, "")
      }
    });

    await transporter.sendMail({
      from: `"DevTrace" <${process.env.EMAIL_USER}>`,
      to: developer.email,
      subject: `New Task Assigned: ${issue.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #2563eb;">DevTrace</h2>
          <h3>You have been assigned a new task!</h3>

          <p>Hello ${developer.name},</p>
          <p>A new task has been assigned to you.</p>

          <p><strong>Task:</strong> ${issue.title}</p>
          <p><strong>Project:</strong> ${project?.name || "DevTrace"}</p>
          <p><strong>Priority:</strong> ${issue.priority}</p>

          <p><strong>Due Date:</strong> ${
            issue.dueDate
              ? new Date(issue.dueDate).toLocaleDateString()
              : "Not specified"
          }</p>

          <p>Please log in to DevTrace to view your task.</p>
          <hr />

          <p style="color: #64748b;">
            This is an automated notification from DevTrace.
          </p>
        </div>
      `
    });

    console.log(`Assignment email sent to ${developer.email}`);
  } catch (error) {
    console.error("Email sending failed:", error.message);
  }
};

export default sendAssignmentEmail;
