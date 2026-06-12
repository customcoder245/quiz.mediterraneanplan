import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const ActivatePage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = params.get("session_id") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [lookupErr, setLookupErr] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setLookupErr("Missing checkout reference.");
      return;
    }
    let cancelled = false;
    const tryLookup = async (attempt = 0) => {
      const { data, error } = await supabase.functions.invoke("activate-account", {
        body: { sessionId, mode: "lookup" },
      });
      if (cancelled) return;
      if (error || data?.error) {
        // Webhook may not have written the row yet — retry a few times.
        if (attempt < 6) {
          setTimeout(() => tryLookup(attempt + 1), 1500);
          return;
        }
        setLookupErr("We couldn't find your checkout. Please contact support.");
        return;
      }
      setEmail(data.email || "");
    };
    tryLookup();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast({ title: "Password too short", description: "Use at least 8 characters.", variant: "destructive" });
      return;
    }
    if (password !== confirm) {
      toast({ title: "Passwords don't match", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("activate-account", {
      body: { sessionId, password },
    });
    if (error || data?.error) {
      setLoading(false);
      toast({ title: "Could not create account", description: data?.error || error?.message, variant: "destructive" });
      return;
    }
    const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInErr) {
      toast({ title: "Account created — please sign in", variant: "default" });
      navigate("/member");
      return;
    }
    navigate("/member");
  };

  return (
    <div className="min-h-screen bg-gradient-sand flex items-center justify-center px-6 py-12">
      <div className="max-w-md w-full bg-card rounded-2xl shadow-card border border-border p-8">
        <h1 className="text-2xl font-display font-bold text-foreground mb-1">Set up your account</h1>
        <p className="text-sm text-muted-foreground font-body mb-6">
          Create a password to access your Mediterranean Plan dashboard.
        </p>

        {lookupErr ? (
          <p className="text-sm text-destructive font-body">{lookupErr}</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} readOnly disabled />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
              />
            </div>
            <div>
              <Label htmlFor="confirm">Confirm password</Label>
              <Input
                id="confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={loading || !email}>
              {loading ? "Creating account…" : "Create account"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ActivatePage;
