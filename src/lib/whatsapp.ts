/**
 * WE REELS WhatsApp Notification Engine
 * Providers (first match wins):
 *  1. Meta WhatsApp Cloud API — WHATSAPP_API_KEY + WHATSAPP_PHONE_NUMBER_ID
 *  2. Twilio WhatsApp — TWILIO_SID + TWILIO_AUTH_TOKEN + TWILIO_WHATSAPP_FROM
 * Falls back to structured console logging when credentials are absent.
 */

export type WhatsAppSendResult = {
  ok: boolean;
  provider: "meta" | "twilio" | "log";
  messageId?: string;
  logged?: boolean;
  error?: string;
};

export type WhatsAppProviderStatus = {
  active: boolean;
  provider: "meta" | "twilio" | "log";
  label: string;
};

type NotifyPayload = {
  phoneNumber: string;
  body: string;
  templateName?: string;
  templateParams?: string[];
};

function env(name: string) {
  return process.env[name]?.trim() || "";
}

export function getWhatsAppProviderStatus(): WhatsAppProviderStatus {
  if (env("WHATSAPP_API_KEY") && env("WHATSAPP_PHONE_NUMBER_ID")) {
    return {
      active: true,
      provider: "meta",
      label: "WhatsApp Auto-Alerts: Active",
    };
  }
  if (env("TWILIO_SID") && env("TWILIO_AUTH_TOKEN") && env("TWILIO_WHATSAPP_FROM")) {
    return {
      active: true,
      provider: "twilio",
      label: "WhatsApp Auto-Alerts: Active",
    };
  }
  return {
    active: false,
    provider: "log",
    label: "WhatsApp Auto-Alerts: Log Mode",
  };
}

export function isWhatsAppConfigured() {
  return getWhatsAppProviderStatus().active;
}

/** Normalize to E.164 for Sri Lanka / international numbers. */
export function normalizeWhatsAppNumber(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  const withPlus = trimmed.replace(/[^\d+]/g, "");
  if (withPlus.startsWith("+")) {
    return `+${withPlus.slice(1).replace(/\D/g, "")}`;
  }
  const digits = withPlus.replace(/\D/g, "");
  if (digits.startsWith("94") && digits.length >= 11) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 10) {
    return `+94${digits.slice(1)}`;
  }
  if (digits.length === 9) return `+94${digits}`;
  return digits ? `+${digits}` : "";
}

function formatLkr(amount: number) {
  return `LKR ${Number(amount).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function logFallback(
  event: string,
  phoneNumber: string,
  body: string,
  extra?: Record<string, unknown>,
): WhatsAppSendResult {
  const payload = {
    channel: "whatsapp",
    event,
    to: normalizeWhatsAppNumber(phoneNumber) || phoneNumber,
    body,
    at: new Date().toISOString(),
    ...extra,
  };
  console.info("[whatsapp:fallback]", JSON.stringify(payload));
  return {
    ok: true,
    provider: "log",
    logged: true,
    messageId: `log_${Date.now()}`,
  };
}

async function sendViaMeta(to: string, body: string): Promise<WhatsAppSendResult> {
  const token = env("WHATSAPP_API_KEY");
  const phoneNumberId = env("WHATSAPP_PHONE_NUMBER_ID");
  const apiVersion = env("WHATSAPP_API_VERSION") || "v21.0";

  const response = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: to.replace(/^\+/, ""),
        type: "text",
        text: { preview_url: false, body },
      }),
    },
  );

  const json = (await response.json().catch(() => ({}))) as {
    messages?: Array<{ id?: string }>;
    error?: { message?: string };
  };

  if (!response.ok) {
    return {
      ok: false,
      provider: "meta",
      error: json.error?.message || `Meta WhatsApp HTTP ${response.status}`,
    };
  }

  return {
    ok: true,
    provider: "meta",
    messageId: json.messages?.[0]?.id,
  };
}

async function sendViaTwilio(to: string, body: string): Promise<WhatsAppSendResult> {
  const sid = env("TWILIO_SID");
  const token = env("TWILIO_AUTH_TOKEN");
  const from = env("TWILIO_WHATSAPP_FROM"); // e.g. whatsapp:+14155238886

  const params = new URLSearchParams({
    From: from.startsWith("whatsapp:") ? from : `whatsapp:${from}`,
    To: `whatsapp:${to}`,
    Body: body,
  });

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    },
  );

  const json = (await response.json().catch(() => ({}))) as {
    sid?: string;
    message?: string;
    error_message?: string;
  };

  if (!response.ok) {
    return {
      ok: false,
      provider: "twilio",
      error:
        json.error_message ||
        json.message ||
        `Twilio WhatsApp HTTP ${response.status}`,
    };
  }

  return {
    ok: true,
    provider: "twilio",
    messageId: json.sid,
  };
}

async function dispatchWhatsApp(
  event: string,
  payload: NotifyPayload,
): Promise<WhatsAppSendResult> {
  const to = normalizeWhatsAppNumber(payload.phoneNumber);
  if (!to) {
    return {
      ok: false,
      provider: "log",
      error: "Missing or invalid WhatsApp phone number",
    };
  }

  const status = getWhatsAppProviderStatus();

  try {
    if (status.provider === "meta") {
      const result = await sendViaMeta(to, payload.body);
      if (!result.ok) {
        console.warn("[whatsapp:meta:error]", result.error);
        return logFallback(event, to, payload.body, { providerError: result.error });
      }
      return result;
    }

    if (status.provider === "twilio") {
      const result = await sendViaTwilio(to, payload.body);
      if (!result.ok) {
        console.warn("[whatsapp:twilio:error]", result.error);
        return logFallback(event, to, payload.body, { providerError: result.error });
      }
      return result;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown send error";
    console.warn("[whatsapp:exception]", message);
    return logFallback(event, to, payload.body, { exception: message });
  }

  return logFallback(event, to, payload.body);
}

export async function sendPageApprovedAlert(
  phoneNumber: string,
  handle: string,
): Promise<WhatsAppSendResult> {
  const body = [
    "✅ WE REELS — Page verified",
    "",
    `Your page ${handle} is approved and Unique DB Lock is active.`,
    "You can now submit clips to live campaigns.",
  ].join("\n");

  return dispatchWhatsApp("page_approved", { phoneNumber, body });
}

export async function sendPageRejectedAlert(
  phoneNumber: string,
  handle: string,
  reason: string,
): Promise<WhatsAppSendResult> {
  const body = [
    "⚠️ WE REELS — Verification rejected",
    "",
    `Page: ${handle}`,
    `Reason: ${reason}`,
    "",
    "Please update your bio code screenshot and resubmit from Creator Studio.",
  ].join("\n");

  return dispatchWhatsApp("page_rejected", {
    phoneNumber,
    body,
    templateParams: [handle, reason],
  });
}

export async function sendPayoutProcessedAlert(
  phoneNumber: string,
  amountNet: number,
  bankName: string,
  refCode: string,
): Promise<WhatsAppSendResult> {
  const body = [
    "💸 WE REELS — Payout processed",
    "",
    `Net transfer: ${formatLkr(amountNet)}`,
    `Bank: ${bankName}`,
    `Reference: ${refCode}`,
    "",
    "Funds typically settle within 1 banking day after Corporate Pay upload.",
  ].join("\n");

  return dispatchWhatsApp("payout_processed", { phoneNumber, body });
}

export async function sendNewCampaignAlertToCreators(
  phoneNumber: string,
  songTitle: string,
  cpmRate: number,
): Promise<WhatsAppSendResult> {
  const body = [
    "🎵 WE REELS — New campaign live",
    "",
    `Track: ${songTitle}`,
    `CPM: ${formatLkr(cpmRate)} / 1K views`,
    "",
    "Open Creator Studio → Campaigns to submit your clip.",
  ].join("\n");

  return dispatchWhatsApp("new_campaign", { phoneNumber, body });
}

export async function sendClipRejectedAlert(
  phoneNumber: string,
  songTitle: string,
  reason: string,
): Promise<WhatsAppSendResult> {
  const body = [
    "⚠️ WE REELS — Clip rejected",
    "",
    `Campaign: ${songTitle}`,
    `Reason: ${reason}`,
    "",
    "This clip will not receive any payout. Fix the issue and resubmit if applicable.",
  ].join("\n");

  return dispatchWhatsApp("clip_rejected", {
    phoneNumber,
    body,
    templateParams: [songTitle, reason],
  });
}
