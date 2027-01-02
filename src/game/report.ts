import { PUBLIC_KEY, SERVER } from "@/game/account";

export const REASONS = ["abuse", "hate", "sexual", "threat", "child", "name", "cheating", "other"] as const;
export type Reason = (typeof REASONS)[number];

/** Who a report is about. In a room there is only a name, among friends also a handle. */
export type Reported = { name: string; handle?: string; room?: string };

/** Works without an account, and does not say who sent it. */
export async function sendReport(who: Reported, why: Reason, more: string): Promise<boolean> {
  try {
    const reply = await fetch(`${SERVER}/rest/v1/rpc/report_player`, {
      method: "POST",
      headers: { apikey: PUBLIC_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from_app: "imposter", why, their_name: who.name, their_handle: who.handle, in_room: who.room, more }),
    });
    return reply.ok;
  } catch {
    return false;
  }
}
