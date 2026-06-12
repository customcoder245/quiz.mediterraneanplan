import { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { STRIPE_PUBLISHABLE_KEY, PRICE_IDS, PlanKey } from "@/config/stripe";

const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

interface Props {
  open: boolean;
  onClose: () => void;
  plan: PlanKey;
  email?: string;
}

export const CheckoutModal = ({ open, onClose, plan, email }: Props) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setClientSecret(null);
      setError(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("create-checkout", {
          body: { priceId: PRICE_IDS[plan], email },
        });
        if (error) throw error;
        if (cancelled) return;
        if (!data?.clientSecret) throw new Error("No client secret returned");
        setClientSecret(data.clientSecret);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not start checkout");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, plan, email]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl p-0 max-h-[90vh] overflow-y-auto">
        <DialogTitle className="sr-only">Secure checkout</DialogTitle>
        {error && (
          <div className="p-6 text-center">
            <p className="text-sm text-destructive font-body">{error}</p>
          </div>
        )}
        {!error && !clientSecret && (
          <div className="p-12 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
            <p className="text-sm font-body text-muted-foreground">Loading secure checkout…</p>
          </div>
        )}
        {clientSecret && (
          <div id="checkout">
            <EmbeddedCheckoutProvider stripe={stripePromise} options={{ clientSecret }}>
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
