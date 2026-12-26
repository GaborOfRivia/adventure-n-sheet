import { getOnlineAuthClient } from "./onlineAuthClient";

export type AccountResult = { ok: true; confirmationRequired?: boolean } | { ok: false; message: string };

export function accountErrorMessage(code?: string): string {
  switch (code) {
    case "invalid_credentials": return "Hibás e-mail-cím vagy jelszó.";
    case "email_not_confirmed": return "Erősítsd meg az e-mail-címedet.";
    case "signup_disabled": return "A regisztráció jelenleg le van tiltva.";
    case "email_address_invalid": return "Adj meg érvényes e-mail-címet.";
    case "email_address_not_authorized": return "Az e-mail-küldés ehhez a címhez jelenleg nem engedélyezett.";
    case "user_already_exists":
    case "email_exists": return "Ha már van fiókod, válaszd a bejelentkezést.";
    case "weak_password": return "Válassz erősebb jelszót.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit": return "Túl sok kérés. Próbáld újra később.";
    default: return "A művelet nem sikerült. Próbáld újra később.";
  }
}

async function perform(operation: (client: NonNullable<ReturnType<typeof getOnlineAuthClient>>) => Promise<AccountResult>): Promise<AccountResult> {
  try {
    const client = getOnlineAuthClient();
    if (!client) return { ok: false, message: "Az online mód jelenleg nem érhető el." };
    return await operation(client);
  } catch {
    return { ok: false, message: accountErrorMessage() };
  }
}

export function registerAccount(email: string, password: string): Promise<AccountResult> {
  return perform(async client => {
    const { data, error } = await client.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin + "/" } });
    return error ? { ok: false, message: accountErrorMessage(error.code) } : { ok: true, confirmationRequired: !data.session };
  });
}

export function signInAccount(email: string, password: string): Promise<AccountResult> {
  return perform(async client => {
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    return error ? { ok: false, message: accountErrorMessage(error.code) } : { ok: true };
  });
}

export function signOutAccount(): Promise<AccountResult> {
  return perform(async client => {
    const { error } = await client.auth.signOut({ scope: "local" });
    return error ? { ok: false, message: accountErrorMessage(error.code) } : { ok: true };
  });
}
