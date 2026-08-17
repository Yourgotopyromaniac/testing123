import { NextResponse } from "next/server";
import { getProvider, isRunner } from "@/lib/ai";
import {
  RequestRejected,
  errorResponse,
  optionalPrediction,
  rateLimited,
  readJson,
  requireCode,
} from "@/lib/api";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const LIMIT = 10;
const WINDOW_MS = 60 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const code = requireCode(body.code);
    const prediction = optionalPrediction(body.prediction);

    const runner = body.runner;
    if (!isRunner(runner)) {
      throw new RequestRejected(400, "Choose a test runner.");
    }

    const limit = rateLimit("generate", clientKey(req), LIMIT, WINDOW_MS);
    if (!limit.ok) return rateLimited(limit.retryAfter, "generating cases");

    const result = await getProvider().generate({ code, prediction, runner });

    return NextResponse.json(result, {
      headers: { "X-RateLimit-Remaining": String(limit.remaining) },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
