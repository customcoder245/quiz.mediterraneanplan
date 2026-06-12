import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

interface Sub {
  plan: string;
  status: string;
  current_period_end: string | null;
}

const PLAN_LABEL: Record<string, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  six_month: "6-Month",
};

const MemberPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string | null>(null);
  const [sub, setSub] = useState<Sub | null>(null);
  const [loading, setLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!mounted) return;
      if (!data.user) {
        navigate("/login");
        return;
      }
      setEmail(data.user.email ?? null);
      const { data: subRow } = await supabase
        .from("subscriptions")
        .select("plan, status, current_period_end")
        .eq("user_id", data.user.id)
        .maybeSingle();
      setSub(subRow as Sub | null);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [navigate]);

  const manage = async () => {
    setPortalLoading(true);
    const { data, error } = await supabase.functions.invoke("customer-portal");
    setPortalLoading(false);
    if (error || !data?.url) {
      toast({ title: "Could not open billing portal", variant: "destructive" });
      return;
    }
    window.location.href = data.url;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-sand px-6 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="bg-card rounded-2xl shadow-card border border-border p-8">
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Welcome back</h1>
          <p className="text-muted-foreground font-body mb-6">{email}</p>

          <div className="rounded-xl border border-border p-5 mb-6">
            <p className="text-xs font-body text-muted-foreground uppercase tracking-wide mb-1">Your plan</p>
            <p className="text-xl font-display font-bold text-foreground">
              {sub ? PLAN_LABEL[sub.plan] || sub.plan : "—"}
            </p>
            {sub?.status && (
              <p className="text-sm font-body text-muted-foreground mt-1 capitalize">Status: {sub.status}</p>
            )}
            {sub?.current_period_end && (
              <p className="text-sm font-body text-muted-foreground">
                Renews: {new Date(sub.current_period_end).toLocaleDateString()}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={manage} disabled={portalLoading} className="flex-1">
              {portalLoading ? "Opening…" : "Manage subscription"}
            </Button>
            <Button onClick={signOut} variant="outline" className="flex-1">
              Sign out
            </Button>
          </div>

          <p className="text-xs text-muted-foreground font-body mt-6 text-center">
            Member dashboard content coming soon.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MemberPage;
