import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { resolveIdentity } from "@/lib/identity";
import { findUserById, toPublicUser } from "@/lib/store";

export async function GET(request: Request) {
  const result = await resolveIdentity(
    request.headers.get("authorization"),
    async (id) => {
      const user = await findUserById(id);
      return user ? toPublicUser(user) : null;
    },
    async (token) => {
      const session = await verifyToken(token);
      return session ? { sub: session.sub } : null;
    },
  );
  return NextResponse.json(result.body, { status: result.status });
}
