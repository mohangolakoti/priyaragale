declare module "@cashfreepayments/cashfree-js" {
  export interface CashfreeInstance {
    checkout(params: {
      paymentSessionId: string;
      redirectTarget?: "_self" | "_blank" | "_modal";
    }): Promise<{ error?: { message?: string } } | undefined>;
  }

  export function load(options: {
    mode: "sandbox" | "production";
  }): Promise<CashfreeInstance>;
}
