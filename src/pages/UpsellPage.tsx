import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const UpsellPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = params.get("session_id");

  const goActivate = () => {
    navigate(`/activate?session_id=${sessionId || ""}`);
  };

  return (
    <div className="min-h-screen bg-gradient-sand flex items-center justify-center px-6 py-12">
      <div className="max-w-xl w-full bg-card rounded-2xl shadow-card border border-border p-8 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-4">
          <Check className="w-7 h-7 text-primary" />
        </div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
          Payment confirmed
        </h1>
        <p className="text-muted-foreground font-body mb-8">
          Your Mediterranean Plan is reserved. Before you set up your account, would you like to add our optional bonus?
        </p>

        <div className="rounded-xl border border-border p-5 mb-6 text-left">
          <p className="font-display font-bold text-foreground mb-1">Upsell placeholder</p>
          <p className="text-sm text-muted-foreground font-body">
            Final upsell content will live here.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Button onClick={goActivate} className="w-full" size="lg">
            Continue
          </Button>
          <button
            onClick={goActivate}
            className="text-xs text-muted-foreground font-body underline"
          >
            No thanks, continue to account setup
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpsellPage;
