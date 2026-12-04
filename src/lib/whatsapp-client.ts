"use client";

export type WhatsAppNotifyRequest =
  | {
      type: "page_approved";
      phoneNumber: string;
      handle: string;
    }
  | {
      type: "page_rejected";
      phoneNumber: string;
      handle: string;
      reason?: string;
    }
  | {
      type: "payout_processed";
      phoneNumber: string;
      amountNet: number;
      bankName: string;
      refCode: string;
    }
  | {
      type: "payout_processed_batch";
      items: Array<{
        phoneNumber: string;
        amountNet: number;
        bankName: string;
        refCode: string;
      }>;
    }
  | {
      type: "new_campaign";
      phoneNumber: string;
      songTitle: string;
      cpmRate: number;
    }
  | {
      type: "new_campaign_broadcast";
      songTitle: string;
      cpmRate: number;
      phoneNumbers: string[];
    }
  | {
      type: "clip_rejected";
      phoneNumber: string;
      songTitle: string;
      reason: string;
    };

export async function notifyWhatsApp(payload: WhatsAppNotifyRequest) {
  try {
    const response = await fetch("/api/whatsapp/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return response.json();
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Notify request failed",
    };
  }
}

export async function fetchWhatsAppStatus(): Promise<{
  active: boolean;
  label: string;
  provider: string;
}> {
  try {
    const response = await fetch("/api/whatsapp/notify", { method: "GET" });
    if (!response.ok) {
      return {
        active: false,
        label: "WhatsApp Auto-Alerts: Log Mode",
        provider: "log",
      };
    }
    const json = (await response.json()) as {
      active?: boolean;
      label?: string;
      provider?: string;
    };
    return {
      active: Boolean(json.active),
      label: json.label || "WhatsApp Auto-Alerts: Active",
      provider: json.provider || "log",
    };
  } catch {
    return {
      active: false,
      label: "WhatsApp Auto-Alerts: Log Mode",
      provider: "log",
    };
  }
}
