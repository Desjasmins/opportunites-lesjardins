import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "./auth";

// Session check for API route handlers. Returns the session, or null
// (callers must return `unauthorized()` when null).
export async function requireSession() {
  return auth.api.getSession({ headers: await headers() });
}

export function unauthorized() {
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}
