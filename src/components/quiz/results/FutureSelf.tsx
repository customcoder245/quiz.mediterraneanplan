import { motion } from "framer-motion";
import { ArrowRight, User, TrendingDown, Quote } from "lucide-react";
import { HormoneResult } from "@/lib/hormonePatterns";
import mdLogoWhite from "@/assets/md-white-logo.webp";
import coachKimberly from "@/assets/coach-kimberly.webp";

interface Props {
  answers: Record<string, string | string[] | number>;
  hormoneResult: HormoneResult;
  onContinue: () => void;
}

function getBmiCategory(bmi: number): string {
  if (bmi < 18.5) return "below healthy range";
  if (bmi < 25) return "healthy range";
  return "above healthy range";
}

/* ─── Personalized observation copy ───
 * Structured so dynamic logic can be expanded later. Reads cravings, energy,
 * hunger patterns, sleep, stress, eating habits, lifestyle answers and picks
 * the most relevant variant.
 */
function buildPersonalObservation(answers: Record<string, string | string[] | number>): string {
  const energy = ((answers.energyLevels as string) || "").toLowerCase();
  const hunger = ((answers.hungerPattern as string) || "").toLowerCase();
  const sleep = ((answers.sleepQuality as string) || "").toLowerCase();
  const balance = ((answers.dietBalance as string) || "").toLowerCase();
  const sweet = ((answers.sweetTooth as string) || "").toLowerCase();

  const cravingsEvening = hunger.includes("night") || sweet === "yes";
  const energyDips = energy.includes("low") || energy.includes("afternoon") || energy.includes("before");
  const inconsistentMeals = balance.includes("not") || balance.includes("inconsistent");
  const poorSleep = sleep.includes("poor") || sleep.includes("broken");

  if (cravingsEvening && energyDips) {
    return "You mentioned that evenings tend to be when cravings feel strongest, and that your energy can fluctuate throughout the day. These are common signs that your current eating rhythm may not be keeping you full and energized consistently.";
  }
  if (inconsistentMeals || poorSleep) {
    return "It sounds like appetite swings, evening cravings, and inconsistent energy may be some of the biggest things affecting how you currently feel day to day. These patterns are extremely common, particularly when meals are irregular or not keeping you satisfied for long enough.";
  }
  return "Your responses suggest that building more consistency into your meals — especially around protein, fiber, and meal timing — could make a meaningful difference to energy, fullness, and cravings over time.";
}

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };

const FutureSelf = ({ answers, hormoneResult, onContinue }: Props) => {
  const weight = (answers.weight as number) || 180;
  const goalWeight = (answers.goalWeight as number) || 150;
  const heightInches = (answers.height as number) || 66;
  const unit: "lbs" | "kg" = (answers.weightUnit as string) === "kg" ? "kg" : "lbs";
  const toUnit = (lbs: number) => (unit === "kg" ? Math.round(lbs / 2.205) : Math.round(lbs));
  const ageRaw = (answers.age as string) || "40–49";
  const dietary = (answers.dietary as string) || (answers.currentDiet as string) || "Balanced Mediterranean";
  const name = ((answers.name as string) || "").trim();

  const heightM = heightInches * 0.0254;
  const weightKg = weight * 0.4536;
  const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
  const bmiCat = getBmiCategory(bmi);
  const heightFeet = Math.floor(heightInches / 12);
  const heightRem = Math.round(heightInches % 12);

  /* ─── Projection graph (mirrors WeightProjection break) ─── */
  const now = new Date();
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const weightDiff = weight - goalWeight;
  const totalLoss = Math.min(Math.max(0, weightDiff), 50);
  const monthlyLoss = totalLoss / 3;
  const month1Weight = Math.round(weight - monthlyLoss);
  const month2Weight = Math.round(weight - monthlyLoss * 2);
  const projectedGoalWeight = Math.round(weight - totalLoss);
  const m1 = months[(now.getMonth() + 1) % 12];
  const m2 = months[(now.getMonth() + 2) % 12];
  const m3 = months[(now.getMonth() + 3) % 12];
  const targetMonth = m3;
  const targetDay = now.getDate();

  const graphPoints = [
    { x: 40, y: 30, label: `${toUnit(weight)}`, month: "Now" },
    { x: 140, y: 70, label: `${toUnit(month1Weight)}`, month: m1 },
    { x: 240, y: 110, label: `${toUnit(month2Weight)}`, month: m2 },
    { x: 340, y: 150, label: `${toUnit(projectedGoalWeight)}`, month: m3 },
  ];
  const pathD = `M 40 30 C 60 35, 85 48, 100 52 C 115 56, 125 64, 140 70 C 155 75, 165 79, 180 82 C 200 87, 220 100, 240 110 C 255 117, 265 123, 280 128 C 300 135, 320 143, 340 150`;

  const proteins = (answers.proteins as string[]) || [];
  const vegetables = (answers.vegetables as string[]) || [];
  const buildPreferenceLabel = (): string => {
    if (dietary && !["Everything", "No preference", "No restrictions"].includes(dietary)) return dietary;
    const topProtein = proteins[0];
    const topVeg = vegetables[0];
    if (topProtein && topVeg) return `${topProtein} & ${topVeg}`;
    if (topProtein) return `${topProtein}-forward`;
    if (topVeg) return `${topVeg}-forward`;
    return "Balanced Mediterranean";
  };

  const profileRows: { label: string; value: string }[] = [
    { label: "Age Group", value: ageRaw },
    { label: "Height", value: `${heightFeet}'${heightRem}"` },
    { label: "BMI", value: `${bmi} — ${bmiCat}` },
    { label: "Meal Preference", value: buildPreferenceLabel() },
  ];

  const observation = buildPersonalObservation(answers);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-background"
    >
      {/* Sticky top (kept from previous results page) */}
      <header className="sticky top-0 z-50 bg-footer text-primary-foreground py-3.5 px-4 flex items-center justify-between">
        <img src={mdLogoWhite} alt="Mediterranean Diet" className="h-8" loading="lazy" decoding="async" />
        <button
          onClick={onContinue}
          className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground font-body font-semibold text-sm hover:opacity-90 transition-opacity">
          See My Plan
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {/* HERO HEADLINE */}
        <motion.div {...fadeUp} transition={{ delay: 0.1 }} className="text-center">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground tracking-tight leading-snug">
            {name ? `${name}, meet your future self.` : "Meet your future self."}
            <br className="hidden sm:block" />
            <span className="text-foreground"> Leaner, healthier, and </span>
            <span className="text-primary">at your goal weight</span>
            <span className="text-foreground">.</span>
          </h1>
        </motion.div>

        {/* WEIGHT PROJECTION GRAPH */}
        <motion.div {...fadeUp} transition={{ delay: 0.2 }} className="bg-card rounded-2xl border border-border shadow-card p-5">
          <div className="flex justify-center mb-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-muted-foreground text-xs font-body font-medium">
              <TrendingDown className="w-3.5 h-3.5" />
              3-Month Projection
            </div>
          </div>
          <p className="text-sm text-muted-foreground font-body text-center mb-4">
            We estimate you could reach <span className="font-semibold text-primary">{toUnit(projectedGoalWeight)} {unit}</span> by {targetMonth} {targetDay}
          </p>
          <div className="bg-muted/30 rounded-lg p-3">
            <svg viewBox="0 0 380 190" className="w-full">
              <line x1="40" y1="170" x2="340" y2="170" stroke="hsl(var(--border))" strokeWidth="1" />
              <defs>
                <linearGradient id="futureSelfProjGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(340, 80%, 58%)" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="hsl(4, 80%, 55%)" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path d={`${pathD} L 340 170 L 40 170 Z`} fill="url(#futureSelfProjGrad)" />
              <motion.path
                d={pathD}
                fill="none"
                stroke="hsl(340, 80%, 58%)"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.4, ease: "easeOut", delay: 0.4 }}
              />
              {graphPoints.map((p, i) => (
                <g key={i}>
                  <motion.circle
                    cx={p.x} cy={p.y} r="5"
                    fill={i === graphPoints.length - 1 ? "hsl(340, 80%, 58%)" : "hsl(var(--card))"}
                    stroke="hsl(340, 80%, 58%)" strokeWidth="2"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.15, duration: 0.3 }}
                  />
                  <text x={p.x} y={p.y - 12} textAnchor="middle" className="text-[11px] font-semibold" fill="hsl(var(--foreground))">
                    {p.label} {unit}
                  </text>
                  <text x={p.x} y={185} textAnchor="middle" className="text-[10px]" fill="hsl(var(--muted-foreground))">
                    {p.month}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </motion.div>


        {/* PERSONALIZED OBSERVATION */}
        <motion.section
          {...fadeUp}
          transition={{ delay: 0.35 }}
          className="bg-card rounded-2xl border border-border shadow-card p-5 md:p-6"
          aria-label="Based on what you shared"
        >
          <h2 className="text-lg md:text-xl font-display font-bold text-foreground mb-3">
            Based on what you shared…
          </h2>
          <p className="text-sm md:text-base font-body text-foreground/80 leading-relaxed">
            {observation}
          </p>
        </motion.section>

        {/* DIETITIAN QUOTE CARD */}
        <motion.section
          {...fadeUp}
          transition={{ delay: 0.4 }}
          className="bg-muted/40 rounded-2xl border border-border p-5 md:p-6"
          aria-label="Dietitian note"
        >
          <Quote className="w-6 h-6 text-primary/70 mb-3" aria-hidden="true" />
          <p className="text-sm md:text-base font-body text-foreground/85 leading-relaxed italic">
            “Small nutritional shifts often create noticeable improvements surprisingly quickly when meals become more consistent and satisfying.”
          </p>
          <div className="flex items-center gap-3 mt-4">
            <img
              src={coachKimberly}
              alt="Kimberly Clark, Registered Dietitian"
              className="w-11 h-11 rounded-full object-cover border border-border"
              width={44}
              height={44}
              loading="lazy"
              decoding="async"
            />
            <div>
              <p className="text-sm font-display font-bold text-foreground leading-tight">Kimberly Clark, RD</p>
              <p className="text-xs font-body text-muted-foreground">Registered Dietitian, Mediterranean nutrition</p>
            </div>
          </div>
        </motion.section>

        {/* CTA */}
        <motion.button
          {...fadeUp}
          transition={{ delay: 0.5 }}
          onClick={onContinue}
          className="w-full py-4 rounded-xl bg-gradient-hero text-primary-foreground font-body font-semibold text-lg shadow-medium hover:shadow-glow transition-all flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          See My Personalized Plan
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default FutureSelf;
