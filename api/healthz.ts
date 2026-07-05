import type { VercelRequest, VercelResponse } from "@vercel/node";
import { HealthCheckResponse } from "./_lib/schemas.js";

export default function handler(req: VercelRequest, res: VercelResponse) {
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.status(200).json(data);
}
