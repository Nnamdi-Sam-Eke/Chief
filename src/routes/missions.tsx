import { createFileRoute } from "@tanstack/react-router";
import { MissionDesk } from "@/components/missions/mission-desk";

export const Route = createFileRoute("/missions")({ component: MissionDesk });
