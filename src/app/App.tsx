import { createHashRouter, RouterProvider } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { AtlasView } from "./views/AtlasView";
import { IndexView } from "./views/IndexView";
import { SkillView } from "./views/SkillView";
import { LoadoutsView } from "./views/LoadoutsView";
import { RefreshView } from "./views/RefreshView";
import { MethodView } from "./views/MethodView";
import { NotFoundView } from "./views/NotFoundView";

const router = createHashRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <AtlasView /> },
      { path: "library", element: <IndexView /> },
      { path: "skill/:id", element: <SkillView /> },
      { path: "loadouts", element: <LoadoutsView /> },
      { path: "refresh", element: <RefreshView /> },
      { path: "method", element: <MethodView /> },
      { path: "*", element: <NotFoundView /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
