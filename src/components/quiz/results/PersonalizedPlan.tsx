import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Shield, Lock, Check, Star, ArrowRight, CheckCircle2, Scale, Activity,
  Utensils, Smartphone, BookOpen, ShoppingCart, LineChart, Clock, MapPin, MessageCircle
} from "lucide-react";
import { HormoneResult } from "@/lib/hormonePatterns";
import { track } from "@/lib/tracking";
import mdLogoWhite from "@/assets/md-white-logo.webp";
import productMockup from "@/assets/product-mockup-med.webp";
import baFeatured from "@/assets/ba-featured.webp";
import sharonBA from "@/assets/sharon-ba.jpg";
import lisaBA from "@/assets/lisa-ba.jpg";
import naomiBA from "@/assets/naomi-ba.jpg";
import janelleBA from "@/assets/janelle-ba.jpg";
import janelleBANew from "@/assets/janelle-ba-new.jpg.asset.json";
import tylerBA from "@/assets/tyler-ba.jpg";
import baBmiLean from "@/assets/ba-bmi-lean.webp";
import baBmiNormal from "@/assets/ba-bmi-normal.webp";
import baBmiOverweight from "@/assets/ba-bmi-overweight.webp";
import baBmiObese from "@/assets/ba-bmi-obese.webp";
import maleBaLean from "@/assets/ba-bmi-male-lean.jpg";
import maleBaNormal from "@/assets/ba-bmi-male-normal.jpg";
import maleBaOverweight from "@/assets/ba-bmi-male-overweight.jpg";
import maleBaObese from "@/assets/ba-bmi-male-obese.jpg";
import maleBaYoungLean from "@/assets/ba-bmi-male-young-lean.jpg";
import maleBaYoungNormal from "@/assets/ba-bmi-male-young-normal.jpg";
import maleBaYoungOverweight from "@/assets/ba-bmi-male-young-overweight.jpg";
import maleBaYoungObese from "@/assets/ba-bmi-male-young-obese.jpg";
import { CheckoutModal } from "@/components/CheckoutModal";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface Props {
  hormoneResult: HormoneResult;
  userEmail: string;
}

/* ═══ PAYMENT LOGOS ═══ */
const PaymentLogos = () => (
  <div className="space-y-4 mt-5">
    <div className="text-center">
      <div className="flex items-center justify-center gap-2 mb-3">
        <div className="h-px flex-1 max-w-[80px] bg-border" />
        <span className="text-xs font-body font-semibold text-muted-foreground tracking-wide">Secure Payment By:</span>
        <div className="h-px flex-1 max-w-[80px] bg-border" />
      </div>
      <div className="flex items-center justify-center gap-1.5">
        <div className="bg-card rounded-md px-2 py-1.5 border border-border shadow-sm">
          <span className="font-display font-bold text-[11px]" style={{ color: '#003087' }}>Pay<span style={{ color: '#009cde' }}>Pal</span></span>
        </div>
        <div className="bg-card rounded-md px-2 py-1.5 border border-border shadow-sm flex items-center gap-0.5">
          <svg width="18" height="12" viewBox="0 0 24 16"><circle cx="9" cy="8" r="7" fill="#EB001B" /><circle cx="15" cy="8" r="7" fill="#F79E1B" /><path d="M12 2.4a7 7 0 0 1 0 11.2A7 7 0 0 1 12 2.4Z" fill="#FF5F00" /></svg>
        </div>
        <div className="bg-card rounded-md px-2 py-1.5 border border-border shadow-sm">
          <span className="font-display font-bold text-[11px] tracking-tight" style={{ color: '#1A1F71' }}>VISA</span>
        </div>
        <div className="rounded-md px-2 py-1.5 border border-border shadow-sm" style={{ backgroundColor: '#006FCF' }}>
          <span className="font-display font-bold text-[8px] text-white tracking-tight leading-none block">AMEX</span>
        </div>
        <div className="bg-card rounded-md px-2 py-1.5 border border-border shadow-sm">
          <span className="font-display font-bold text-[10px] tracking-tight text-foreground">DISC<span style={{ color: '#FF6600' }}>●</span>VER</span>
        </div>
      </div>
    </div>
    <div className="flex items-center justify-center gap-2">
      {[
        { icon: Shield, label: "McAfee®", color: '#C1272D' },
        { icon: Check, label: "TrustedSite", color: undefined },
        { icon: Lock, label: "Norton", color: '#FFCD00' },
        { icon: Check, label: "VeriSign", color: '#C1272D' },
      ].map(({ icon: Icon, label, color }) => (
        <div key={label} className="flex items-center gap-1 border border-border rounded-md px-2 py-1.5 bg-card shadow-sm">
          <Icon className="w-3.5 h-3.5" style={color ? { color } : undefined} />
          <span className="text-[9px] font-display font-bold text-foreground">{label}</span>
        </div>
      ))}
    </div>
  </div>
);

/* ═══ PRICING SECTION (stacked, HRD-01 style with Mediterranean plans) ═══ */
const PricingSection = ({
  selectedPlan,
  setSelectedPlan,
  handleClaim,
}: {
  selectedPlan: string;
  setSelectedPlan: (p: "1month" | "3month" | "6month") => void;
  handleClaim: () => void;
}) => {
  const plans = {
    "1month": {
      label: "1-Month",
      total: "$39",
      lines: ["Billed monthly", "Renews automatically"],
      recommended: false,
    },
    "3month": {
      label: "3-Month",
      total: "$69",
      lines: ["One payment today", "Renews every 3 months", "Default selected"],
      recommended: true,
    },
    "6month": {
      label: "6-Month",
      total: "$99",
      lines: ["One payment today", "Renews every 6 months"],
      recommended: false,
    },
  } as const;

  const planOrder: (keyof typeof plans)[] = ["1month", "3month", "6month"];

  return (
    <div className="py-8 px-5">
      {/* Mobile: stacked single-column (unchanged formatting). Desktop: wider 3-column grid per spec. */}
      <div className="mx-auto max-w-lg md:max-w-5xl">
        <div className="flex flex-col md:grid md:grid-cols-3 md:items-stretch gap-4 md:gap-5 mb-6">
          {planOrder.map((key) => {
            const plan = plans[key];
            const isSelected = selectedPlan === key;
            return (
              <button
                key={key}
                onClick={() => setSelectedPlan(key)}
                style={isSelected ? { borderColor: "hsl(var(--primary))", boxShadow: "0 0 0 4px hsl(var(--primary) / 0.25)" } : undefined}
                className={`relative rounded-2xl border-2 transition-all duration-200 text-left md:text-center bg-card ${
                  isSelected ? "" : "border-border hover:border-primary/50"
                } ${plan.recommended ? "mt-3 md:mt-0" : ""}`}
              >
                {plan.recommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <span className="px-4 py-1 bg-primary text-primary-foreground text-xs font-display font-bold rounded-full whitespace-nowrap shadow-sm tracking-wide">
                      MOST POPULAR · BEST VALUE
                    </span>
                  </div>
                )}

                {/* Mobile layout: side-by-side label/price (current formatting). Hidden on md+. */}
                <div className="md:hidden flex items-center justify-between gap-4 px-5 py-5">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-display font-bold text-foreground leading-tight">{plan.label}</h3>
                    {plan.lines.map((line, i) => (
                      <p
                        key={i}
                        className={`text-xs font-body mt-1 ${
                          line === "Default selected" ? "font-semibold text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                  <div className="rounded-2xl bg-muted/40 px-5 py-3 flex flex-col items-end flex-shrink-0">
                    <span className="text-3xl font-display font-bold text-foreground leading-none">{plan.total}</span>
                  </div>
                </div>

                {/* Desktop layout: centered card per reference. Hidden below md. */}
                <div className="hidden md:flex flex-col items-center justify-start px-6 pt-8 pb-7 h-full">
                  <h3 className="text-lg font-display font-bold text-foreground leading-tight">{plan.label}</h3>
                  <div className="text-5xl font-display font-bold text-foreground leading-none mt-4">{plan.total}</div>
                  <div className="mt-4 space-y-1">
                    {plan.lines.map((line, i) => (
                      <p
                        key={i}
                        className={`text-sm font-body ${
                          line === "Default selected" ? "font-semibold text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Below-pricing content uses the standard results-page width */}
      <div className="mx-auto max-w-2xl">
        {/* Stars row */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1 mb-6">
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-4 h-4 text-primary fill-primary" />
            ))}
          </div>
          <span className="text-sm font-body text-muted-foreground sm:ml-2">
            4.8 from <span className="font-bold text-foreground">25K+</span> reviews · <span className="font-bold text-foreground">527K+</span> members
          </span>
        </div>

        {/* CTA — glowing/pulsing */}
        <motion.button
          onClick={handleClaim}
          className="relative group w-full flex items-center justify-center gap-3 px-8 py-5 rounded-xl bg-gradient-hero text-primary-foreground font-body font-bold text-xl shadow-medium overflow-hidden mb-6"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          animate={{
            boxShadow: [
              "0 0 0 0 hsl(var(--primary) / 0.55)",
              "0 0 0 14px hsl(var(--primary) / 0)",
              "0 0 0 0 hsl(var(--primary) / 0)",
            ],
          }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
        >
          Get My Plan
          <ArrowRight className="w-5 h-5" />
        </motion.button>

        {/* Guarantee badge — bordered, sits directly below the CTA */}
        <div className="mx-auto max-w-md text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 border-primary/30 bg-muted/40 mb-3">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-xs font-display font-bold text-foreground tracking-wide">
              60-DAY MONEY-BACK GUARANTEE
            </span>
          </div>
          <p className="text-xs font-body text-muted-foreground leading-relaxed px-2">
            Follow your plan for 60 days. If you don't see measurable progress, email us and we'll refund you in full — no questions asked.
          </p>
        </div>


        <PaymentLogos />
      </div>
    </div>
  );
};

/* ═══ TESTIMONIALS ═══ */
const testimonials = [
  {
    name: "Janelle R.",
    age: 41,
    image: janelleBANew.url,
    title: "I feel like myself again — confident and strong",
    text: "I never thought I'd feel this good in my own skin again. The meals are simple, satisfying, and I've finally stopped obsessing over food. The weight just keeps coming off.",
    featured: true,
  },
  {
    name: "Lisa W.",
    age: 45,
    image: lisaBA,
    title: "I didn't feel like I was dieting once",
    text: "The plan was not difficult to follow. The foods were pretty easy to find and with consistency, I found myself dropping pounds of fat each week. My friends are astounded by how different I look!",
    featured: false,
  },
  {
    name: "Naomi O.",
    age: 62,
    image: naomiBA,
    title: "I've tried everything. This is the only thing that actually stuck",
    text: "Feels really good to be shedding stubborn weight finally after years of trying every other diet under the sun with no success. This REALLY works!",
    featured: false,
  },
  {
    name: "Sharon F.",
    age: 38,
    image: sharonBA,
    title: "27 lbs in 8 weeks — and I actually have energy now",
    text: "Everyone says the Mediterranean Diet helps you shed excess weight - and I have to say they're right! I've already lost 27 lbs in just 8 weeks! The feeling of great health and fresh food is giving me new strong bursts of energy!",
    featured: false,
  },
  {
    name: "Tyler M.",
    age: 52,
    image: tylerBA,
    title: "Down 34 lbs and stronger than I've been in years",
    text: "I expected to lose some weight, but I didn't expect to feel this good. My energy is through the roof, my workouts are stronger, and the belly fat I've carried for a decade is finally gone.",
    featured: false,
  },
];

const TestimonialsSection = () => {
  const featured = testimonials.find((t) => t.featured)!;
  const rest = testimonials.filter((t) => !t.featured);



  return (
    <div className="py-8 px-5">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground text-center mb-2">
          Hear success stories from our users
        </h2>
        <div className="rounded-xl border border-border bg-card p-4 mb-4">
          <img src={featured.image} alt={featured.name} className="w-full aspect-[4/3] rounded-lg mb-3 object-cover object-top" width={400} height={300} loading="lazy" decoding="async" />
          <h3 className="text-sm font-display font-bold text-foreground mb-1">{featured.title}</h3>
          <div className="flex gap-0.5 mb-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            ))}
          </div>
          <p className="text-xs font-body text-muted-foreground leading-relaxed mb-2">{featured.text}</p>
          <p className="text-xs font-body text-muted-foreground">
            {featured.name}, {featured.age} <span className="text-primary font-medium">✓ Verified</span>
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rest.map((t) => (
            <div key={t.name} className="rounded-xl border border-border bg-card p-4">
              <img src={t.image} alt={t.name} className="w-full aspect-[4/3] rounded-lg mb-3 object-cover object-top" width={400} height={300} loading="lazy" decoding="async" />
              <h3 className="text-sm font-display font-bold text-foreground mb-1">{t.title}</h3>
              <div className="flex gap-0.5 mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs font-body text-muted-foreground leading-relaxed mb-2">{t.text}</p>
              <p className="text-xs font-body text-muted-foreground">
                {t.name}, {t.age} <span className="text-primary font-medium">✓ Verified</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ═══ FAQ ═══ */
const faqs = [
  { q: "What is your money-back guarantee?", a: "If you follow the plan for 60 days and don't see results, we'll refund every cent — no questions asked. Just email us and your refund is processed within 24 hours." },
  { q: "How much weight can I expect to lose?", a: "Many of our members achieve incredible results of over 7 pounds in their first week. Your commitment and determination will affect your overall weight loss. If you are committed and follow the plan diligently, you can definitely achieve your goal weight." },
  { q: "Will this help with my cholesterol?", a: "Yes! The Mediterranean Diet is clinically shown to support healthy cholesterol levels. Many members report improved lipid panels within 8–12 weeks." },
  { q: "Will this help with my blood sugar levels?", a: "Absolutely. The meals are designed to stabilize blood sugar by balancing proteins, healthy fats, and complex carbs — reducing spikes and crashes throughout the day." },
];

const FAQSection = () => (
  <div className="py-8 px-5">
    <div className="mx-auto max-w-2xl">
      <h2 className="text-2xl font-display font-bold text-foreground text-center mb-6">
        People <span className="text-primary">often</span> ask
      </h2>
      <Accordion type="single" collapsible className="space-y-2">
        {faqs.map((faq, i) => (
          <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded-xl px-4 bg-card">
            <AccordionTrigger className="text-sm font-body font-medium text-foreground py-4 hover:no-underline">
              {faq.q}
            </AccordionTrigger>
            <AccordionContent className="text-sm font-body text-muted-foreground pb-4">
              {faq.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </div>
);

/* ═══ MAIN COMPONENT ═══ */
const PersonalizedPlan = ({ hormoneResult, userEmail }: Props) => {
  const [selectedPlan, setSelectedPlan] = useState<"1month" | "3month" | "6month">("3month");
  const [minutes, setMinutes] = useState(8);
  const [seconds, setSeconds] = useState(17);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((s) => {
        if (s === 0) {
          setMinutes((m) => (m === 0 ? 0 : m - 1));
          return 59;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const handleClaim = () => {
    track("order_form_view", "/results/order", { answer_value: selectedPlan });
    setCheckoutOpen(true);
  };

  // Personalized hero — BMI-based template
  const answersRaw = typeof window !== "undefined" ? sessionStorage.getItem("quizAnswers") : null;
  const quizAnswers = answersRaw ? JSON.parse(answersRaw) : {};
  const heroWeight = (quizAnswers.weight as number) || 160;
  const heroGoal = (quizAnswers.goalWeight as number) || 140;
  const heroHeightIn = (quizAnswers.height as number) || 66;
  const heroUnit = (quizAnswers.weightUnit as string) === "kg" ? "kg" : "lbs";

  const heightM = heroHeightIn * 0.0254;
  const weightKgNow = heroUnit === "kg" ? heroWeight : heroWeight * 0.4536;
  const weightKgGoal = heroUnit === "kg" ? heroGoal : heroGoal * 0.4536;
  // BMI to one decimal for accuracy
  const bmiNow = Math.round((weightKgNow / (heightM * heightM)) * 10) / 10;
  const bmiGoal = Math.round((weightKgGoal / (heightM * heightM)) * 10) / 10;

  const genderAns = ((quizAnswers.gender as string) || "Female").toLowerCase();
  const isMale = genderAns.includes("male") && !genderAns.includes("female");
  const gender: "male" | "female" = isMale ? "male" : "female";

  const ageRaw = (quizAnswers.age as string) || "40–49";
  const ageNum = ageRaw.includes("Under") ? 28 : ageRaw.includes("70") ? 70 : parseInt(ageRaw) || 40;
  const ageBucket: "30s" | "40s" | "50s" | "60s" =
    ageNum < 40 ? "30s" : ageNum < 50 ? "40s" : ageNum < 60 ? "50s" : "60s";
  const isYoung = ageNum < 40;

  const weightToLoseDisplay = Math.max(0, Math.round(heroWeight - heroGoal));

  // Body fat % via Deurenberg formula — responsive to age, gender, and goal weight
  const sexFactor = isMale ? 1 : 0;
  const bfFromBmi = (b: number) => Math.max(8, Math.round(1.20 * b + 0.23 * ageNum - 10.8 * sexFactor - 5.4));
  const nowBodyFatRange = `${bfFromBmi(bmiNow)}%`;
  const goalBodyFatRange = `${bfFromBmi(bmiGoal)}%`;


  const heroImage = (() => {
    if (isMale) {
      if (isYoung) {
        if (bmiNow < 23) return maleBaYoungLean;
        if (bmiNow < 27) return maleBaYoungNormal;
        if (bmiNow < 32) return maleBaYoungOverweight;
        return maleBaYoungObese;
      }
      if (bmiNow < 23) return maleBaLean;
      if (bmiNow < 27) return maleBaNormal;
      if (bmiNow < 32) return maleBaOverweight;
      return maleBaObese;
    }
    if (bmiNow < 23) return baBmiLean;
    if (bmiNow < 27) return baBmiNormal;
    if (bmiNow < 32) return baBmiOverweight;
    return baBmiObese;
  })();


  const scrollToPricing = () => document.getElementById("results-pricing")?.scrollIntoView({ behavior: "smooth" });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-background"
    >
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        plan={selectedPlan}
      />

      {/* STICKY TOP BAR — Mediterranean */}
      <header className="sticky top-0 z-50 bg-footer text-primary-foreground py-3.5 px-4 flex items-center justify-between">
        <img src={mdLogoWhite} alt="Mediterranean Diet" className="h-8" loading="lazy" decoding="async" />
        <nav className="flex items-center gap-3" aria-label="Plan navigation">
          <span className="font-body text-sm font-medium hidden sm:inline">
            Your plan is reserved for{" "}
            <span className="font-bold text-honey">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
          </span>
          <button
            onClick={scrollToPricing}
            className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground font-body font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            Get Your Plan
          </button>
        </nav>
      </header>

      {/* HERO — before/after */}
      <section className="px-5 pt-6 pb-4" aria-label="Your transformation">
        <div className="mx-auto max-w-md text-center">
          <div className="rounded-2xl overflow-hidden border border-border shadow-card bg-card relative">
            <div className="grid grid-cols-2 border-b border-border">
              <p className="py-2.5 text-sm font-display font-semibold text-foreground text-center border-r border-border">Now</p>
              <p className="py-2.5 text-sm font-display font-semibold text-primary text-center">Goal</p>
            </div>
            <img
              src={heroImage}
              alt="Your personalized before and after transformation"
              className="w-full h-auto block"
              loading="eager"
              decoding="async"
            />
            {(() => {
              const energyAns = (quizAnswers.energyLevels as string) || "";
              const lowEnergy = /low|crash|drag|tired|exhaust/i.test(energyAns);
              const nowEnergy = lowEnergy ? "Low" : "Inconsistent";
              const goalEnergy = "High & steady";
              const nowBars = lowEnergy ? 1 : 2;
              const goalBars = 5;
              const Bars = ({ filled, color }: { filled: number; color: string }) => (
                <div className="flex items-end gap-0.5 mt-1">
                  {[1,2,3,4,5].map((i) => (
                    <div
                      key={i}
                      className={`w-1.5 rounded-sm ${i <= filled ? color : "bg-muted"}`}
                      style={{ height: `${6 + i * 2}px` }}
                    />
                  ))}
                </div>
              );
              return (
                <div className="grid grid-cols-2 border-t border-border">
                  <div className="px-4 py-3 text-left border-r border-border">
                    <p className="text-[10px] font-display font-semibold tracking-wider uppercase text-muted-foreground">Body fat</p>
                    <p className="text-sm font-display font-bold text-foreground mt-0.5">{nowBodyFatRange}</p>
                    <p className="text-[10px] font-display font-semibold tracking-wider uppercase text-muted-foreground mt-3">Energy level</p>
                    <p className="text-sm font-display font-bold text-foreground mt-0.5">{nowEnergy}</p>
                    <Bars filled={nowBars} color="bg-foreground/70" />
                  </div>
                  <div className="px-4 py-3 text-left">
                    <p className="text-[10px] font-display font-semibold tracking-wider uppercase text-muted-foreground">Body fat</p>
                    <p className="text-sm font-display font-bold text-primary mt-0.5">{goalBodyFatRange}</p>
                    <p className="text-[10px] font-display font-semibold tracking-wider uppercase text-muted-foreground mt-3">Energy level</p>
                    <p className="text-sm font-display font-bold text-primary mt-0.5">{goalEnergy}</p>
                    <Bars filled={goalBars} color="bg-primary" />
                  </div>
                </div>
              );
            })()}
          </div>



          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground leading-tight mt-12 text-center md:whitespace-nowrap">
            Your Mediterranean plan is ready!
          </h1>
          <div className="mt-5 flex items-center justify-center">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-full bg-muted/60">
                <Scale className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-body uppercase tracking-wider text-muted-foreground">Target weight</p>
                <p className="text-base md:text-lg font-display font-bold text-foreground leading-tight">
                  {(() => {
                    const goalLbs = (quizAnswers.goalWeight as number) || 150;
                    const u = (quizAnswers.weightUnit as string) === "kg" ? "kg" : "lbs";
                    return `${u === "kg" ? Math.round(goalLbs / 2.205) : Math.round(goalLbs)} ${u}`;
                  })()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="results-pricing" aria-label="Pricing plans">
        <h1 className="sr-only">Your Personalized Mediterranean Diet Plan</h1>
        <PricingSection
          selectedPlan={selectedPlan}
          setSelectedPlan={setSelectedPlan}
          handleClaim={handleClaim}
        />
      </section>

      {/* EVERYTHING YOU NEED */}
      <section className="px-6 py-10 bg-background" aria-label="Everything you need">
        <div className="mx-auto max-w-2xl">
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground leading-tight">
              Everything you need to transform your health.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: Utensils, title: "Personalized Mediterranean Meal Plan", description: "Every meal mapped out, tailored to your goals, preferences, and lifestyle." },
              { icon: Smartphone, title: "Mediterranean Plan App", description: "Your meals, recipes, shopping lists, and progress in one place." },
              { icon: BookOpen, title: "500+ Recipe Combinations", description: "Flexible Mediterranean meals with simple ingredient swaps." },
              { icon: ShoppingCart, title: "Smart Shopping Lists", description: "Automatically generated from your weekly plan." },
              { icon: LineChart, title: "Progress Tracking", description: "Track your weight, energy, hydration, and habits." },
              { icon: Clock, title: "30-Minute Meals", description: "Quick, nourishing recipes for real life." },
              { icon: MapPin, title: "Eating Out Guide", description: "Simple strategies for restaurants, cafés, and travel." },
              { icon: MessageCircle, title: "Nutritionist Support", description: "Meal swaps, guidance, and answers when you need them." },
            ].map((feature) => (
              <div key={feature.title} className="bg-card rounded-xl p-5 border border-border shadow-card">
                <feature.icon className="w-5 h-5 text-primary mb-3" />
                <h3 className="text-base font-display font-bold text-foreground mb-1.5">{feature.title}</h3>
                <p className="text-sm text-muted-foreground font-body leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <TestimonialsSection />

      {/* CTA before FAQ */}
      <div className="px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <motion.button
            onClick={handleClaim}
            className="relative group w-full inline-flex items-center justify-center gap-3 px-8 py-5 rounded-xl bg-gradient-hero text-primary-foreground font-body font-bold text-xl shadow-medium overflow-hidden"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            animate={{
              boxShadow: [
                "0 0 0 0 hsl(var(--primary) / 0.55)",
                "0 0 0 14px hsl(var(--primary) / 0)",
                "0 0 0 0 hsl(var(--primary) / 0)",
              ],
            }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
          >
            Get My Plan
            <ArrowRight className="w-5 h-5" />
          </motion.button>
          <PaymentLogos />
        </div>
      </div>

      {/* FAQ */}
      <FAQSection />

      {/* FOOTER — Mediterranean */}
      <footer className="bg-footer mt-8">
        <div className="mx-auto px-6 py-5">
          <div className="flex flex-wrap items-center justify-center gap-8">
            <span className="text-sm font-body font-medium text-white/70">Dietitian-Backed Plans</span>
            <span className="text-sm font-body font-medium text-white/70">100% Real Food</span>
            <span className="text-sm font-body font-medium text-white/70">Results in 6 Weeks</span>
          </div>
        </div>
        <div className="border-t border-white/10 px-6 py-3 mb-16 md:mb-0">
          <p className="text-center text-xs text-white/40 font-body mb-2">
            © 2026 <a href="https://mediterraneanplan.com" className="underline hover:text-white/60 transition-colors">mediterraneanplan.com</a>. All rights reserved. Results may vary.
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-white/40 font-body">
            <a href="https://mediterraneanplan.com/privacy" className="hover:text-white/60 transition-colors">Privacy Policy</a>
            <span>|</span>
            <a href="https://mediterraneanplan.com/terms" className="hover:text-white/60 transition-colors">Terms</a>
          </div>
        </div>
      </footer>

      {/* STICKY MOBILE CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background border-t border-border px-4 py-3 shadow-medium">
        <motion.button
          onClick={handleClaim}
          className="w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-gradient-hero text-primary-foreground font-body font-bold text-lg shadow-medium"
          whileTap={{ scale: 0.98 }}
        >
          <span className="font-display text-primary-foreground/90 border-r border-primary-foreground/30 pr-3">
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </span>
          Select Plan
        </motion.button>
      </div>
    </motion.div>
  );
};

export default PersonalizedPlan;
