
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import User from "./models/User.js";
import Project from "./models/Project.js";
import Message from "./models/Message.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import issueRoutes from "./routes/issueRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";

dotenv.config();

const app = express();
const httpServer = http.createServer(app);

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  // Allow requests without an Origin header
  // (health checks and server-to-server requests).
  if (!origin) return true;

  // Allow explicitly configured origins.
  if (allowedOrigins.includes(origin)) return true;

  try {
    const url = new URL(origin);

    // Allow HTTPS deployments belonging to this
    // specific DevTrace Vercel project.
    return (
      url.protocol === "https:" &&
      /^dev-trace-wzwt(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(
        url.hostname
      )
    );
  } catch {
    return false;
  }
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }

    console.error("Blocked CORS origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },
  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],
  allowedHeaders: [
    "Content-Type",
    "Authorization"
  ],
  credentials: true,
  optionsSuccessStatus: 204
};

// Express CORS
app.use(cors(corsOptions));

// Parse JSON
app.use(express.json());

// ==========================================
// SOCKET.IO CONFIGURATION
// ==========================================

const io = new Server(httpServer, {
  cors: corsOptions
});

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/messages", messageRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DevTrace API is running"
  });
});

// ==========================================
// SOCKET.IO AUTHENTICATION
// ==========================================

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new Error("User not found"));
    }

    socket.user = user;

    next();
  } catch (error) {
    console.error("Socket authentication error:", error.message);
    next(new Error("Invalid or expired token"));
  }
});

// ==========================================
// REAL-TIME PROJECT CHAT
// ==========================================

io.on("connection", (socket) => {
  console.log(
    `User connected to chat: ${socket.user.name}`
  );

  // Join project chat room
  socket.on("joinProject", async (projectId) => {
    try {
      if (
        typeof projectId !== "string" ||
        !projectId.trim()
      ) {
        socket.emit("chatError", "Invalid project ID");
        return;
      }

      const project = await Project.findById(projectId);

      if (!project) {
        socket.emit("chatError", "Project not found");
        return;
      }

      const isMember =
        project.owner.toString() ===
          socket.user._id.toString() ||
        project.members.some(
          (member) =>
            member.toString() ===
            socket.user._id.toString()
        );

      if (!isMember) {
        socket.emit(
          "chatError",
          "You are not a member of this project"
        );
        return;
      }

      socket.join(projectId);

      console.log(
        `${socket.user.name} joined project chat: ${projectId}`
      );
    } catch (error) {
      console.error("Join project chat error:", error.message);

      socket.emit(
        "chatError",
        "Unable to join project chat"
      );
    }
  });

  // Send real-time project message
  socket.on(
    "sendMessage",
    async ({ projectId, message } = {}) => {
      try {
        if (
          typeof message !== "string" ||
          !message.trim() ||
          message.length > 2000
        ) {
          socket.emit(
            "chatError",
            "Message must contain 1 to 2000 characters"
          );
          return;
        }

        if (typeof projectId !== "string") {
          socket.emit("chatError", "Invalid project ID");
          return;
        }

        const project = await Project.findById(projectId);

        if (!project) {
          socket.emit("chatError", "Project not found");
          return;
        }

        const isMember =
          project.owner.toString() ===
            socket.user._id.toString() ||
          project.members.some(
            (member) =>
              member.toString() ===
              socket.user._id.toString()
          );

        if (
          !isMember ||
          !socket.rooms.has(projectId)
        ) {
          socket.emit(
            "chatError",
            "You are not authorized to send messages here"
          );
          return;
        }

        const newMessage = await Message.create({
          project: projectId,
          sender: socket.user._id,
          message: message.trim()
        });

        const populatedMessage =
          await Message.findById(newMessage._id)
            .populate("sender", "name email");

        io.to(projectId).emit(
          "newMessage",
          populatedMessage
        );
      } catch (error) {
        console.error(
          "Chat message error:",
          error.message
        );

        socket.emit(
          "chatError",
          "Unable to send message"
        );
      }
    }
  );

  socket.on("disconnect", () => {
    console.log(
      `User disconnected: ${socket.user.name}`
    );
  });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not configured");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    await connectDB();

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Socket.IO is ready");
      console.log("CORS configuration loaded");
    });
  } catch (error) {
    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();
