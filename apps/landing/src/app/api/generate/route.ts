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

/** The expensive call. Kept tight because it runs against a free tier. */
const LIMIT = 10;
const WINDOW_MS = 60 * 60 * 1000;

export async function POST(req: Request) {
  try {
    // Validate before metering. The limit exists to protect the model call, and
    // a rejected request never makes one — charging a malformed paste against a
    // ten-per-hour budget would punish typos, not abuse.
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
