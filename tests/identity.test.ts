import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveIdentity } from "../src/lib/identity";

const maria = {
  id: "29632c83-d139-432f-b755-c26169c2795f",
  fullName: "Иванова Мария Сергеевна",
  email: "maria.ivanova@example.com",
};

test("US-8: по токену продукт получает имя и почту", async () => {
  const result = await resolveIdentity(
    "Bearer session-token",
    async (id) => (id === maria.id ? maria : null),
    async (token) => (token === "session-token" ? { sub: maria.id } : null),
  );

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, {
    id: maria.id,
    fullName: "Иванова Мария Сергеевна",
    email: "maria.ivanova@example.com",
  });
  assert.equal("password" in result.body, false);
  assert.equal("passwordHash" in result.body, false);
});

test("US-8: без заголовка Authorization вход отклонён", async () => {
  let lookedUp = false;
  const result = await resolveIdentity(
    null,
    async () => {
      lookedUp = true;
      return maria;
    },
    async () => ({ sub: maria.id }),
  );

  assert.equal(result.status, 401);
  assert.deepEqual(result.body, { error: "Требуется вход" });
  assert.equal("id" in result.body, false);
  assert.equal("fullName" in result.body, false);
  assert.equal("email" in result.body, false);
  assert.equal(lookedUp, false);
});
