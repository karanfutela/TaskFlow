import { useEffect, useState } from "react";
import { api } from "./api/client";

export default function App() {
  const [result, setResult] = useState("Checking backend...");

  useEffect(() => {
    api.get("/projects")
      .then(() => setResult("Connected, and you're logged in"))
      .catch((err) => setResult(err.response?.data?.message ?? err.message));
  }, []);

  return <p className="p-8 text-xl">{result}</p>;
}