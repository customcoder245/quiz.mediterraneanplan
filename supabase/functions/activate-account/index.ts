import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } }
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { sessionId, password, mode } = await req.json();
    if (!sessionId) throw new Error("sessionId required");

    const { data: pending, error: pErr } = await admin
      .from("pending_checkouts")
      .select("*")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();
    if (pErr) throw pErr;
    if (!pending) throw new Error("Checkout not found yet — please wait a moment and retry.");

    // Lookup mode just returns the email so the activation form can pre-fill it.
    if (mode === "lookup") {
      return new Response(
        JSON.stringify({ email: pending.email, claimed: !!pending.claimed_at }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    if (!password || password.length < 8) throw new Error("Password must be at least 8 characters.");
    if (!pending.email) throw new Error("Missing email on checkout.");

    let userId: string | null = null;

    if (pending.claimed_at) {
      // Already activated — just return success so the client can sign in.
      const { data: existing } = await admin.auth.admin.listUsers();
      userId = existing.users.find((u) => u.email?.toLowerCase() === pending.email.toLowerCase())?.id ?? null;
    } else {
      const { data: created, error: cErr } = await admin.auth.admin.createUser({
        email: pending.email,
        password,
        email_confirm: true,
      });
      if (cErr) {
        // If user already exists, update their password instead.
        const { data: list } = await admin.auth.admin.listUsers();
        const found = list.users.find((u) => u.email?.toLowerCase() === pending.email.toLowerCase());
        if (!found) throw cErr;
        userId = found.id;
        await admin.auth.admin.updateUserById(found.id, { password });
      } else {
        userId = created.user?.id ?? null;
      }

      if (!userId) throw new Error("Could not create user.");

      await admin.from("subscriptions").upsert(
        {
          user_id: userId,
          stripe_customer_id: pending.stripe_customer_id,
          stripe_subscription_id: pending.stripe_subscription_id,
          price_id: pending.price_id,
          plan: pending.plan,
          status: "active",
        },
        { onConflict: "user_id" }
      );

      await admin
        .from("pending_checkouts")
        .update({ claimed_at: new Date().toISOString() })
        .eq("stripe_session_id", sessionId);
    }

    return new Response(
      JSON.stringify({ ok: true, email: pending.email }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[activate-account]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
