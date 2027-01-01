import { Navigate, Route, Routes } from "react-router";
import Guard from "./routes/Guard";
import AuthPage from "./features/auth/AuthPage";
import { useAuth } from "./features/auth/useAuth";

function Projects() {
  const { user, logout } = useAuth();
  return (
    <div className="p-8">
      <p className="mb-4">Logged in as {user.username}</p>
      <button onClick={logout} className="rounded border px-4 py-2">Log out</button>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Guard guestOnly />}>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      </Route>
      <Route element={<Guard />}>
        <Route path="/projects" element={<Projects />} />
      </Route>
      <Route path="*" element={<Navigate to="/projects" replace />} />
    </Routes>
  );
}