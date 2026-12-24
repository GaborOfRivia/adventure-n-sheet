import { getOnlineAuthClient } from "./onlineAuthClient";
import { accountErrorMessage, type AccountResult } from "./onlineAccount";

/** Fixed same-origin callback; never accept a redirect from user input. */
export async function requestPasswordRecovery(email: string): Promise<AccountResult> {
  try {
    const client = getOnlineAuthClient();
    if (!client) return { ok: false, message: "Az online mód jelenleg nem érhető el." };
    const redirectTo = new URL("/auth/recovery", window.location.origin).href;
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    return error ? { ok: false, message: accountErrorMessage(error.code) } : { ok: true };
  } catch {
    return { ok: false, message: accountErrorMessage() };
  }
}

/** Call only after a recovery session has been established by the SDK.
 * Supabase validates the authenticated session and password policy.
 */
export async function updateAccountPassword(password: string): Promise<AccountResult> {
  try {
    const client = getOnlineAuthClient();
    if (!client) return { ok: false, message: "Az online mód jelenleg nem érhető el." };
    const { error } = await client.auth.updateUser({ password });
    return error ? { ok: false, message: accountErrorMessage(error.code) } : { ok: true };
  } catch {
    return { ok: false, message: accountErrorMessage() };
  }
}
