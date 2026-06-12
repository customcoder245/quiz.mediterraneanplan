import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, Mail, Bookmark, LifeBuoy, Users, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import devicesAsset from "@/assets/thank-you-devices.png.asset.json";

const programDevices = devicesAsset.url;
const appMockup = devicesAsset.url;

const FACEBOOK_GROUP_URL = "https://www.facebook.com/groups/mediterraneanplan";

const buildMembersUrl = (email: string, name: string) => {
  const params = new URLSearchParams();
  if (email) params.set("cemail", email);
  if (name) params.set("cname", name);
  return `https://mediterraneanplan.com/members/access-members/?${params.toString()}`;
};

const ThankYouPage = () => {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase.functions.invoke("get-checkout-session", {
          body: { sessionId },
        });
        if (cancelled) return;
        if (data?.email) setEmail(data.email);
        if (data?.name) setName(data.name);
      } catch {
        // non-blocking — fall back to base members URL
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  // Google Ads conversion tracking
  useEffect(() => {
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    if (typeof w.gtag === "function") {
      w.gtag("event", "conversion", {
        send_to: "AW-663136888/fwg9CI3O4ZUZEPjUmrwC",
        value: 1.0,
        currency: "USD",
      });
    }
  }, []);

  const membersUrl = buildMembersUrl(email, name);
  const firstName = name ? name.split(" ")[0] : "";

  return (
    <div className="min-h-screen bg-white">
      {/* SECTION 1 — Confirmation Hero */}
      <section className="px-6 pt-12 md:pt-20 pb-16 md:pb-24">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-body font-semibold mb-5">
              <Check className="w-3.5 h-3.5" />
              Payment confirmed
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-foreground leading-tight mb-4">
              {firstName ? `${firstName}, your` : "Your"} Mediterranean Plan is ready
            </h1>
            <p className="text-base md:text-lg text-muted-foreground font-body mb-8 leading-relaxed">
              Thank you for joining Mediterranean Plan. Your personalised meal
              plans, recipes, shopping lists and member resources are now ready
              to access.
            </p>
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto text-base px-8 h-12"
              disabled={loading}
            >
              <a href={membersUrl}>
                Access My Mediterranean Plan
                <ArrowRight className="w-4 h-4" />
              </a>
            </Button>
            <p className="mt-4 text-sm text-muted-foreground font-body flex items-center justify-center md:justify-start gap-2">
              <Mail className="w-4 h-4 text-primary" />
              Your login details have also been sent to{" "}
              {email ? <span className="font-semibold text-foreground">{email}</span> : "your email address"}.
            </p>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 blur-3xl rounded-full" />
            <img
              src={programDevices}
              alt="Mediterranean Plan on desktop, tablet and mobile"
              className="relative w-full h-auto drop-shadow-2xl"
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* SECTION 2 — What Happens Next */}
      <section className="px-6 py-16 md:py-24 bg-gradient-sand">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-4xl font-display font-bold text-center text-foreground mb-3">
            What happens next
          </h2>
          <p className="text-center text-muted-foreground font-body mb-12 max-w-2xl mx-auto">
            Three simple steps to get the most out of your Mediterranean Plan.
          </p>
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {[
              {
                n: "01",
                title: "Access your plan",
                copy: "Log in and explore your personalised recommendations.",
              },
              {
                n: "02",
                title: "Explore your resources",
                copy: "Access recipes, meal plans, shopping lists and bonus materials.",
              },
              {
                n: "03",
                title: "Start building healthy habits",
                copy: "Follow your plan and track your progress over time.",
              },
            ].map((step) => (
              <div
                key={step.n}
                className="bg-card rounded-2xl border border-border p-7 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="text-primary font-display font-bold text-sm mb-3">
                  {step.n}
                </div>
                <h3 className="font-display font-bold text-lg text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground font-body leading-relaxed">
                  {step.copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3 — Helpful Information */}
      <section className="px-6 py-16 md:py-24">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <img
            src={appMockup}
            alt="Mediterranean Plan member app"
            className="w-full max-w-sm mx-auto h-auto"
            loading="lazy"
          />
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-6">
              A few helpful things to know
            </h2>
            <ul className="space-y-5">
              <li className="flex gap-4">
                <div className="shrink-0 w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-display font-semibold text-foreground mb-1">
                    Bookmark your members area
                  </p>
                  <p className="text-sm text-muted-foreground font-body leading-relaxed">
                    Be sure to bookmark the members area so you can easily access your plan in the future.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="shrink-0 w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-display font-semibold text-foreground mb-1">
                    Check your inbox
                  </p>
                  <p className="text-sm text-muted-foreground font-body leading-relaxed">
                    Your login details have been sent via email along with helpful tips to get you started.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="shrink-0 w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <LifeBuoy className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-display font-semibold text-foreground mb-1">
                    Support whenever you need it
                  </p>
                  <p className="text-sm text-muted-foreground font-body leading-relaxed">
                    If you need help getting started or require substitutions for particular foods, our support team is here to help.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 4 — Community */}
      <section className="px-6 py-16 md:py-24 bg-gradient-sand">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mb-5">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="text-2xl md:text-4xl font-display font-bold text-foreground mb-4">
            Join our members community
          </h2>
          <p className="text-base md:text-lg text-muted-foreground font-body mb-8 leading-relaxed">
            Connect with other Mediterranean Plan members, share your progress, ask questions and stay motivated.
          </p>
          <Button asChild size="lg" variant="outline" className="text-base px-8 h-12">
            <a href={FACEBOOK_GROUP_URL} target="_blank" rel="noopener noreferrer">
              Join Our Facebook Community
            </a>
          </Button>
        </div>
      </section>

      {/* SECTION 5 — Final CTA */}
      <section className="px-6 py-20 md:py-28">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-display font-bold text-foreground mb-5">
            Ready to get started?
          </h2>
          <p className="text-base md:text-lg text-muted-foreground font-body mb-10 leading-relaxed">
            We look forward to supporting you on your health journey and helping you achieve your goals.
          </p>
          <Button asChild size="lg" className="text-base px-10 h-14" disabled={loading}>
            <a href={membersUrl}>
              Access My Mediterranean Plan
              <ArrowRight className="w-4 h-4" />
            </a>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default ThankYouPage;
