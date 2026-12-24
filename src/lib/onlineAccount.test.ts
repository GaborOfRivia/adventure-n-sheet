import { describe, expect, it, vi } from "vitest";
import { accountErrorMessage, registerAccount, signInAccount, signOutAccount } from "./onlineAccount";
vi.mock("./onlineAuthClient", () => ({ getOnlineAuthClient: () => null }));
describe("online account", () => {
  it("keeps local mode independent of auth configuration", async () => {
    expect(await registerAccount("test@example.invalid", "test")).toMatchObject({ ok: false });
    expect(await signInAccount("test@example.invalid", "test")).toMatchObject({ ok: false });
    expect(await signOutAccount()).toMatchObject({ ok: false });
  });
  it("does not expose raw backend errors", () => {
    expect(accountErrorMessage("unexpected internal detail")).not.toContain("internal");
    expect(accountErrorMessage("invalid_credentials")).toBe("Hibás e-mail-cím vagy jelszó.");
  });
});
