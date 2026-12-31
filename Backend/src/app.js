const express = require("express");
const authRoutes = require("./routes/auth.routes");
const projectRoutes = require("./routes/project.routes");
const memberRoutes = require("./routes/member.routes")
const taskRoutes = require("./routes/task.routes");
const commentRoutes = require("./routes/comment.route");
const activityRoutes = require("./routes/activity.routes");
const notifRoutes = require("./routes/notification.routes");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/projects", memberRoutes);
app.use("/api/projects", taskRoutes);
app.use("/api/projects", commentRoutes);
app.use("/api/projects", activityRoutes);
app.use("/api/notifications", notifRoutes);

module.exports = app;