import { NextResponse } from "next/server";
import { getProvider, isRunner } from "@/lib/ai";
import {
  RequestRejected,
  errorResponse,
  rateLimited,
  readJson,
  requireCases,
  requireCode,
} from "@/lib/api";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const LIMIT = 40;
const WINDOW_MS = 60 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const code = requireCode(body.code);
    const cases = requireCases(body.cases);

    const runner = body.runner;
    if (!isRunner(runner)) {
      throw new RequestRejected(400, "Choose a test runner.");
    }

    const limit = rateLimit("reveal", clientKey(req), LIMIT, WINDOW_MS);
    if (!limit.ok) return rateLimited(limit.retryAfter, "revealing tests");

    const tests = await getProvider().reveal({ code, runner, cases });

    return NextResponse.json(
      { tests },
      { headers: { "X-RateLimit-Remaining": String(limit.remaining) } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
