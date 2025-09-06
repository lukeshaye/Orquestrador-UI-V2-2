import { BrowserRouter as Router, Routes, Route } from "react-router";
import { Toaster } from "@/react-app/lib/toast";
import HomePage from "@/react-app/pages/Home";
import WorkflowPage from "@/react-app/pages/Workflow";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/workflow" element={<WorkflowPage />} />
      </Routes>
      <Toaster />
    </Router>
  );
}
