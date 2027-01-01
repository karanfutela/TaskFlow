import { Navigate, Route, Routes } from "react-router";
import Guard from "./routes/Guard";
import AuthPage from "./features/auth/AuthPage";
import ProjectsPage from "./features/projects/ProjectsPage";
import BoardPage from "./features/tasks/BoardPage";
import MembersPage from "./features/members/MembersPage";
import ActivityPage from "./features/activity/ActivityPage";
import NotificationsPage from "./features/notifications/NotificationsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Guard guestOnly />}>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        <Route path="/notifications" element={<NotificationsPage />} />
      </Route>
      <Route element={<Guard />}>
       <Route path="/projects" element={<ProjectsPage />} />
       <Route path="/projects/:projectId" element={<BoardPage />} />
       <Route path="/projects/:projectId/members" element={<MembersPage />} />
       <Route path="/projects/:projectId/activity" element={<ActivityPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/projects" replace />} />
    </Routes>
  );
}