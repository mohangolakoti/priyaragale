import crypto from "crypto";
import { getAppUrl } from "@/lib/constants";

function getCashfreeConfig() {
  const env: "sandbox" | "production" =
    process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";
  const baseUrl =
    env === "production"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";

  const appId = process.env.CASHFREE_APP_ID;
  const secretKey = process.env.CASHFREE_SECRET_KEY;
  const webhookSecret = process.env.CASHFREE_WEBHOOK_SECRET || secretKey;
  const apiVersion = process.env.CASHFREE_API_VERSION || "2023-08-01";

  return { env, baseUrl, appId, secretKey, webhookSecret, apiVersion };
}

export function getCashfreeMode(): "sandbox" | "production" {
  return process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";
}

export interface CreateCashfreeOrderInput {
  orderId: string;
  amount: number;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
}

export interface CreateCashfreeOrderResult {
  cfOrderId: string;
  paymentSessionId: string;
  environment: "sandbox" | "production";
}

export interface CashfreeOrderStatus {
  orderStatus: string;
  orderAmount: number;
}

function normalizeCashfreePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export async function createCashfreeOrder(
  input: CreateCashfreeOrderInput
): Promise<CreateCashfreeOrderResult> {
  const { env, baseUrl, appId, secretKey, apiVersion } = getCashfreeConfig();

  if (!appId || !secretKey) {
    throw new Error(
      "Cashfree credentials missing. Set CASHFREE_APP_ID and CASHFREE_SECRET_KEY in your environment."
    );
  }

  const appUrl = getAppUrl();
  const safeCustomerId = `buyer_${input.orderId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32)}`;

  const payload = {
    order_id: input.orderId,
    order_amount: Number(input.amount.toFixed(2)),
    order_currency: "INR",
    customer_details: {
      customer_id: safeCustomerId,
      customer_name: input.buyerName.slice(0, 100),
      customer_email: input.buyerEmail,
      customer_phone: normalizeCashfreePhone(input.buyerPhone),
    },
    order_meta: {
      return_url: `${appUrl}/payment/status?order_id=${encodeURIComponent(input.orderId)}`,
      notify_url: `${appUrl}/api/cashfree/webhook`,
      payment_methods: "cc,dc,upi,nb",
    },
    order_note: "Priya Raagale – A Jamming Session (15–17 Jan 2027, Kakinada)",
  };

  const response = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": apiVersion,
      "x-client-id": appId,
      "x-client-secret": secretKey,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = (await response.json()) as {
    cf_order_id?: string | number;
    payment_session_id?: string;
    message?: string;
    code?: string;
  };

  if (!response.ok || !data.payment_session_id) {
    throw new Error(
      data.message || `Cashfree order creation failed (HTTP ${response.status})`
    );
  }

  return {
    cfOrderId: String(data.cf_order_id ?? input.orderId),
    paymentSessionId: data.payment_session_id,
    environment: env,
  };
}

/**
 * Fetches the authoritative order state directly from Cashfree.
 */
export async function getCashfreeOrderStatus(
  orderId: string
): Promise<CashfreeOrderStatus> {
  const { baseUrl, appId, secretKey, apiVersion } = getCashfreeConfig();

  if (!appId || !secretKey) {
    throw new Error("Cashfree credentials are not configured.");
  }

  const response = await fetch(
    `${baseUrl}/orders/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      headers: {
        "x-api-version": apiVersion,
        "x-client-id": appId,
        "x-client-secret": secretKey,
      },
      cache: "no-store",
    }
  );
  const data = (await response.json()) as {
    order_status?: unknown;
    order_amount?: unknown;
    message?: string;
  };

  if (!response.ok) {
    throw new Error(
      data.message || `Cashfree order lookup failed (HTTP ${response.status})`
    );
  }

  const orderAmount = Number(data.order_amount);
  if (
    typeof data.order_status !== "string" ||
    !Number.isFinite(orderAmount)
  ) {
    throw new Error("Cashfree returned an invalid order status response.");
  }

  return {
    orderStatus: data.order_status.toUpperCase(),
    orderAmount,
  };
}

/**
 * Verifies Cashfree webhook HMAC-SHA256 signature using raw request body.
 * Expected: base64(HMAC_SHA256(webhookSecret, timestamp + rawBody))
 */
export function verifyCashfreeWebhookSignature(
  rawBody: string,
  timestamp: string | null,
  signature: string | null
): boolean {
  const { webhookSecret } = getCashfreeConfig();
  if (!webhookSecret || !timestamp || !signature) {
    return false;
  }

  // Reject invalid or stale webhook timestamps older than 10 minutes to limit replay risk
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || tsNum <= 0) {
    return false;
  }
  const tsMs = tsNum > 1e12 ? tsNum : tsNum * 1000;
  const skewMs = Math.abs(Date.now() - tsMs);
  if (skewMs > 10 * 60 * 1000) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(timestamp + rawBody)
    .digest("base64");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export interface ParsedCashfreeWebhook {
  eventType: string;
  cashfreeOrderId: string | null;
  cashfreePaymentId: string | null;
  paymentStatus: string | null;
  orderAmount: number | null;
  paymentAmount: number | null;
}

export function parseCashfreeWebhookPayload(
  body: Record<string, unknown>
): ParsedCashfreeWebhook {
  const eventType = String(body.type ?? "");
  const data = (body.data ?? {}) as Record<string, unknown>;
  const order = (data.order ?? {}) as Record<string, unknown>;
  const payment = (data.payment ?? {}) as Record<string, unknown>;

  const cashfreeOrderId = order.order_id ? String(order.order_id) : null;
  const cashfreePaymentId = payment.cf_payment_id
    ? String(payment.cf_payment_id)
    : null;
  const paymentStatus = payment.payment_status
    ? String(payment.payment_status).toUpperCase()
    : null;
  const orderAmount =
    typeof order.order_amount === "number"
      ? order.order_amount
      : order.order_amount
      ? Number(order.order_amount)
      : null;
  const paymentAmount =
    typeof payment.payment_amount === "number"
      ? payment.payment_amount
      : payment.payment_amount
      ? Number(payment.payment_amount)
      : null;

  return {
    eventType,
    cashfreeOrderId,
    cashfreePaymentId,
    paymentStatus,
    orderAmount,
    paymentAmount,
  };
}
