import { createHashRouter, RouterProvider } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { SkillsView } from "./views/SkillsView";
import { SkillView } from "./views/SkillView";
import { PacksView } from "./views/PacksView";
import { WorkflowView } from "./views/WorkflowView";
import { UpdatesView } from "./views/UpdatesView";
import { AboutView } from "./views/AboutView";
import { NotFoundView } from "./views/NotFoundView";

const router = createHashRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <SkillsView /> },
      { path: "skills", element: <SkillsView /> },
      { path: "skill/:id", element: <SkillView /> },
      { path: "packs", element: <PacksView /> },
      { path: "workflow", element: <WorkflowView /> },
      { path: "updates", element: <UpdatesView /> },
      { path: "about", element: <AboutView /> },
      { path: "*", element: <NotFoundView /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
