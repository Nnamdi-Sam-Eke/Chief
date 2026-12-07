import { getSql } from "@/lib/db";
import { consumeMissionRequestWith } from "./mission-budget";

export async function consumeMissionRequest(userId: string): Promise<boolean> {
  const sql = await getSql();
  return consumeMissionRequestWith(sql, userId);
}
