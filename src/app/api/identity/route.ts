import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { resolveIdentity } from "@/lib/identity";
import { findUserById, toPublicUser } from "@/lib/store";

const PRODUCT_ORIGIN = process.env.LOST_PETS_APP_URL ?? "http://localhost:5173";

function withCors(response: NextResponse) {
  response.headers.set("Access-Control-Allow-Origin", PRODUCT_ORIGIN);
  response.headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
  response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  return response;
}

export function OPTIONS() {
  return withCors(new NextResponse(null, { status: 204 }));
}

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
  return withCors(NextResponse.json(result.body, { status: result.status }));
}
