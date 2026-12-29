import { createFileRoute } from "@tanstack/react-router";
import { PilotPage } from "@/components/pilot/pilot-page";

export const Route = createFileRoute("/pilot")({ component: PilotPage });
