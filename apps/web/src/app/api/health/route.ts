import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ ok: true, service: "testing123-web" });
}
