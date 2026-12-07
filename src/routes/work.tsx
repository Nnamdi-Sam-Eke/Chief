import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { WorkPage } from "@/components/work/work-page";

export const Route = createFileRoute("/work")({ component: WorkRoute });

function WorkRoute() {
  const hasProjectDetail = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === "/work/$id"),
  });

  return hasProjectDetail ? <Outlet /> : <WorkPage />;
}
