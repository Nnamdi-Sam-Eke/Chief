import { createFileRoute } from "@tanstack/react-router";
import { WorkPage } from "@/components/work/work-page";

function WorldRoute() {
  return <WorkPage initialView="graph" />;
}

export const Route = createFileRoute("/world")({ component: WorldRoute });
