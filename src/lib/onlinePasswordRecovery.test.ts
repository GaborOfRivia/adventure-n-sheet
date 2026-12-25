// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { requestPasswordRecovery, updateAccountPassword } from "./onlinePasswordRecovery";
const mocks = vi.hoisted(() => ({ reset: vi.fn(), update: vi.fn() }));
vi.mock("./onlineAuthClient", () => ({ getOnlineAuthClient: () => ({ auth: { resetPasswordForEmail: mocks.reset, updateUser: mocks.update } }) }));
describe("password recovery", () => {
  it("uses only the fixed same-origin callback", async () => {
    mocks.reset.mockResolvedValueOnce({ error: null });
    expect(await requestPasswordRecovery(" test@example.invalid ")).toEqual({ ok: true });
    expect(mocks.reset).toHaveBeenCalledWith("test@example.invalid", { redirectTo: window.location.origin + "/auth/recovery" });
  });
  it("returns a safe error if the password update is rejected", async () => {
    mocks.update.mockResolvedValueOnce({ error: { code: "weak_password" } });
    expect(await updateAccountPassword("example")).toEqual({ ok: false, message: "Válassz erősebb jelszót." });
  });
});
