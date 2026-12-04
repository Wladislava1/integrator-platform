import type { PublicUser } from "./types";

export type IdentityBody = {
  id: string;
  fullName: string;
  email: string;
};

export function readBearerToken(header: string | null): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  return match ? match[1] : null;
}

export function toIdentityBody(user: Pick<PublicUser, "id" | "fullName" | "email">): IdentityBody {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
  };
}

export async function resolveIdentity(
  authorization: string | null,
  lookup: (id: string) => Promise<Pick<PublicUser, "id" | "fullName" | "email"> | null>,
  verify: (token: string) => Promise<{ sub: string } | null>,
): Promise<{ status: 200; body: IdentityBody } | { status: 401; body: { error: string } }> {
  const token = readBearerToken(authorization);
  const session = token ? await verify(token) : null;
  const user = session ? await lookup(session.sub) : null;
  if (!user) return { status: 401, body: { error: "Требуется вход" } };
  return { status: 200, body: toIdentityBody(user) };
}
