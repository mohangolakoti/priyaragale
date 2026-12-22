import crypto from "crypto";
import fs from "fs";
import path from "path";

// Load .env.local if present (without adding dotenv as a dependency)
function loadEnvLocal(): void {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main(): Promise<void> {
  loadEnvLocal();

  const orderId = process.argv[2]?.trim();
  const amountArg = process.argv[3]?.trim();

  if (!orderId) {
    console.error(
      "Usage: npm run simulate:webhook -- <cashfree_order_id> [order_amount]"
    );
    console.error("Example: npm run simulate:webhook -- PR27_abcd1234efgh5678ijkl 648");
    process.exit(1);
  }

  const secret =
    process.env.CASHFREE_WEBHOOK_SECRET || process.env.CASHFREE_SECRET_KEY;

  if (!secret) {
    console.error(
      "Missing CASHFREE_WEBHOOK_SECRET (or CASHFREE_SECRET_KEY) in environment / .env.local."
    );
    process.exit(1);
  }

  const baseUrl = (
    process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
  const webhookUrl = `${baseUrl}/api/cashfree/webhook`;

  const payload: {
    type: string;
    event_time: string;
    data: {
      order: { order_id: string; order_amount?: number; order_currency: string };
      payment: {
        cf_payment_id: string;
        payment_status: string;
        payment_currency: string;
        payment_group: string;
      };
    };
  } = {
    type: "PAYMENT_SUCCESS_WEBHOOK",
    event_time: new Date().toISOString(),
    data: {
      order: {
        order_id: orderId,
        order_currency: "INR",
      },
      payment: {
        cf_payment_id: `sim_${Date.now()}`,
        payment_status: "SUCCESS",
        payment_currency: "INR",
        payment_group: "upi",
      },
    },
  };

  if (amountArg !== undefined) {
    const parsedAmount = Number(amountArg);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      console.error(`Invalid order_amount: ${amountArg}`);
      process.exit(1);
    }
    payload.data.order.order_amount = parsedAmount;
  }

  const rawBody = JSON.stringify(payload);
  const timestamp = String(Date.now());
  const signature = crypto
    .createHmac("sha256", secret)
    .update(timestamp + rawBody)
    .digest("base64");

  console.log(`Sending signed PAYMENT_SUCCESS_WEBHOOK to ${webhookUrl}`);
  console.log(`Order ID: ${orderId}`);

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-webhook-timestamp": timestamp,
      "x-webhook-signature": signature,
    },
    body: rawBody,
  });

  const text = await response.text();
  console.log(`HTTP ${response.status}`);
  console.log(text);

  if (!response.ok) {
    process.exit(1);
  }
}

main().catch((err: unknown) => {
  console.error("Failed to simulate webhook:", err);
  process.exit(1);
});
