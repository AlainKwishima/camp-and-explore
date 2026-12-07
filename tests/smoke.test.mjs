import assert from "node:assert/strict";
import test from "node:test";

const origin = process.env.SMOKE_TEST_ORIGIN ?? "http://localhost:3100";

async function get(path, redirect = "follow") {
  return fetch(new URL(path, origin), { redirect });
}

test("public pages and admin sign-in render in production mode", async (t) => {
  for (const [path, expectedText] of [
    ["/", "Outdoor Adventures"],
    ["/tours/hiking", "Hiking"],
    ["/booking/hiking", "Book your experience"],
    ["/login", "Admin sign in"],
  ]) {
    await t.test(path, async () => {
      const response = await get(path);
      assert.equal(response.status, 200, `${path} should return HTTP 200`);
      assert.match(await response.text(), new RegExp(expectedText));
    });
  }
});

test("every admin section redirects visitors without a session to sign in", async (t) => {
  for (const path of [
    "/admin", "/admin/analytics", "/admin/bookings", "/admin/bookings/new",
    "/admin/customers", "/admin/reviews", "/admin/settings", "/admin/staff",
    "/admin/tours", "/admin/tours/new",
  ]) {
    await t.test(path, async () => {
      const response = await get(path, "manual");
      assert.ok([302, 307, 308].includes(response.status), `Expected redirect, got ${response.status}`);
      assert.match(response.headers.get("location") ?? "", /\/login\?/);
    });
  }
});

test("unknown routes return a not-found response", async () => {
  const response = await get("/not-a-real-page");
  assert.equal(response.status, 404);
});
