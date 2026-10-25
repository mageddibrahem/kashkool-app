import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolveLoginRouteState } from "./login-route-state.ts";

describe("resolveLoginRouteState", () => {
  it("returns pending while session is still loading", () => {
    assert.equal(
      resolveLoginRouteState({ isPending: true, hasUser: false }),
      "pending",
    );
    assert.equal(
      resolveLoginRouteState({ isPending: true, hasUser: true }),
      "pending",
    );
  });

  it("redirects authenticated users to dashboard", () => {
    assert.equal(
      resolveLoginRouteState({ isPending: false, hasUser: true }),
      "redirect_dashboard",
    );
  });

  it("shows the login page only when signed out", () => {
    assert.equal(
      resolveLoginRouteState({ isPending: false, hasUser: false }),
      "show_login",
    );
  });
});
