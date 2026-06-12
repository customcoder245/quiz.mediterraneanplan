import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const PRICE_TO_PLAN: Record<string, string> = {
  price_1Tep2Z06pMl6kSgehnYu3VTr: "monthly",
  price_1TepGw06pMl6kSgeA4TzSZUa: "quarterly",
  price_1TepGw06pMl6kSgePTGllPQG: "six_month",
};

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2025-08-27.basil",
});

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } }
);

const SENDLANE_API = "a714b6fde61a6c9";
const SENDLANE_HASH = "4e1a9003ec7b27711d64bb9c5b85d75c";
const SENDLANE_BASE = "https://hotskinnytea.sendlane.com/api/v1";
const SENDLANE_CUSTOMER_LIST = "146856";
const SENDLANE_LEAD_LIST = "124090";

async function syncSendlaneCustomer({
  email,
  firstName,
  lastName,
}: { email: string; firstName: string; lastName: string }) {
  try {
    const addParams = new URLSearchParams({
      api: SENDLANE_API,
      hash: SENDLANE_HASH,
      list_id: SENDLANE_CUSTOMER_LIST,
      email,
      first_name: firstName,
      last_name: lastName,
    });
    const addRes = await fetch(`${SENDLANE_BASE}/list-subscribers-add`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: addParams.toString(),
    });
    console.log("[sendlane] add customer", addRes.status, await addRes.text());

    // Remove from lead/opt-in list (best-effort)
    const removeParams = new URLSearchParams({
      api: SENDLANE_API,
      hash: SENDLANE_HASH,
      list_id: SENDLANE_LEAD_LIST,
      email,
    });
    const removeRes = await fetch(`${SENDLANE_BASE}/list-subscribers-remove`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: removeParams.toString(),
    });
    console.log("[sendlane] remove lead", removeRes.status, await removeRes.text());
  } catch (e) {
    console.error("[sendlane] sync error", e);
  }
}

Deno.serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const body = await req.text();
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

  let event: Stripe.Event;
  try {
    if (webhookSecret && signature) {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } else {
      // Fallback (testing only). Strongly recommend STRIPE_WEBHOOK_SECRET in production.
      event = JSON.parse(body);
    }
  } catch (e) {
    console.error("[stripe-webhook] signature error", e);
    return new Response("Bad signature", { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const subId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id;
      const email = session.customer_details?.email || session.customer_email || "";

      let priceId = "";
      if (subId) {
        const sub = await stripe.subscriptions.retrieve(subId);
        priceId = sub.items.data[0]?.price.id || "";
      }
      const plan = PRICE_TO_PLAN[priceId] || "unknown";

      await supabase.from("pending_checkouts").insert({
        stripe_session_id: session.id,
        stripe_customer_id: customerId || "",
        stripe_subscription_id: subId || "",
        email,
        price_id: priceId,
        plan,
      });

      // Add to Sendlane "Med Diet Customers - Stripe" list (and remove from lead list)
      if (email) {
        const fullName = session.customer_details?.name || "";
        const [firstName, ...rest] = fullName.trim().split(/\s+/);
        const lastName = rest.join(" ");
        await syncSendlaneCustomer({
          email,
          firstName: firstName || "",
          lastName: lastName || "",
        });
      }
    }

    if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const sub = event.data.object as Stripe.Subscription;
      const priceId = sub.items.data[0]?.price.id || "";
      // @ts-ignore - current_period_end exists at runtime
      const periodEnd = sub.current_period_end
        // @ts-ignore
        ? new Date(sub.current_period_end * 1000).toISOString()
        : null;
      await supabase
        .from("subscriptions")
        .update({
          status: sub.status,
          price_id: priceId,
          plan: PRICE_TO_PLAN[priceId] || "unknown",
          current_period_end: periodEnd,
        })
        .eq("stripe_subscription_id", sub.id);
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (e) {
    console.error("[stripe-webhook] handler error", e);
    return new Response("Handler error", { status: 500 });
  }
});
