import { motion } from "framer-motion";
import {
  ArrowRight, User, Flame,
} from "lucide-react";
import { HormoneResult } from "@/lib/hormonePatterns";
import mdLogoWhite from "@/assets/md-white-logo.webp";
import programDevicesAsset from "@/assets/program-devices.png.asset.json";
import { getCalorieRange } from "@/lib/calorieTarget";



interface Props {
  answers: Record<string, string | string[] | number>;
  hormoneResult: HormoneResult;
  onContinue: () => void;
}

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };

/* ─── Macro Ring (light card variant) ─── */
const MacroRing = ({ label, value, color }: { label: string; value: number; color: string }) => {
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="36" fill="none" strokeWidth="6" className="stroke-muted" />
          <motion.circle
            cx="40" cy="40" r="36" fill="none" strokeWidth="6"
            stroke={color} strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-base font-display font-bold text-foreground">{value}%</span>
      </div>
      <span className="mt-2 text-xs font-body font-medium text-muted-foreground">{label}</span>
    </div>
  );
};


const YourPlan = ({ answers, hormoneResult, onContinue }: Props) => {
  const weight = (answers.weight as number) || 180;
  const goalWeight = (answers.goalWeight as number) || 150;
  const heightInches = (answers.height as number) || 66;
  const ageRaw = (answers.age as string) || "40–49";
  const age = ageRaw.includes("Under") ? 35 : ageRaw.includes("70") ? 72 : parseInt(ageRaw) + 4 || 45;
  const gender = (answers.gender as string) || "Female";
  const dietary = (answers.dietary as string) || (answers.currentDiet as string) || "Everything";
  const proteins = (answers.proteins as string[]) || [];
  const vegetables = (answers.vegetables as string[]) || [];

  const unit: "lbs" | "kg" = (answers.weightUnit as string) === "kg" ? "kg" : "lbs";
  const toUnit = (lbs: number) => (unit === "kg" ? Math.round(lbs / 2.205) : Math.round(lbs));
  const heightCm = Math.round(heightInches * 2.54);
  const weightKg = Math.round(weight * 0.4536);
  const weightToLose = Math.max(0, weight - goalWeight);
  const weightToLoseDisplay = Math.max(0, toUnit(weight) - toUnit(goalWeight));

  // Calorie estimates — shared util ensures consistency across the quiz.
  const calRange = getCalorieRange(answers);
  const calLow = calRange.low;
  const calHigh = calRange.high;


  // Macros
  const frustration = (answers.frustration as string) || "";
  const macros = frustration.includes("energy") || frustration.includes("Energy")
    ? { protein: 25, carbs: 45, fat: 30 }
    : frustration.includes("Weight") || frustration.includes("belly")
    ? { protein: 30, carbs: 35, fat: 35 }
    : { protein: 25, carbs: 40, fat: 35 };

  // Dress sizes
  const dressSizes = weightToLose >= 30 ? "3–4" : weightToLose >= 20 ? "2–3" : "1–2";

  // Dynamic meals
  const getMealSuggestions = () => {
    const hasProtein = (k: string) => proteins.some((p) => p.toLowerCase().includes(k));
    const hasVeg = (k: string) => vegetables.some((v) => v.toLowerCase().includes(k));
    const isVegan = dietary === "Vegan";
    const isVegetarian = dietary === "Vegetarian" || isVegan;
    const isPescatarian = dietary === "Pescatarian";
    const isDairyFree = dietary === "Dairy Free";

    let breakfast = "Greek yogurt bowl with honey, walnuts & berries";
    if (isVegan) breakfast = "Overnight oats with almond butter, chia & berries";
    else if (isDairyFree) breakfast = "Overnight oats with coconut yogurt & berries";
    else if (hasProtein("egg")) breakfast = "Shakshuka with crusty whole grain bread";

    let lunch = "Mediterranean chickpea salad with feta & lemon";
    if (isVegan) lunch = "Roasted chickpea & quinoa bowl with tahini";
    else if (isVegetarian) lunch = "Mediterranean farro bowl with roasted vegetables & feta";
    else if (hasProtein("chicken")) lunch = "Grilled chicken souvlaki bowl with tzatziki & greens";
    else if (hasProtein("fish") || isPescatarian) lunch = "Tuna niçoise salad with olives & lemon vinaigrette";

    let snack = "Hummus with cucumber & bell pepper sticks";
    if (isVegan) snack = "Marinated olives with sun-dried tomatoes & almonds";

    let dinner = "Grilled sea bass with olive tapenade & roasted vegetables";
    if (isVegan) dinner = "Stuffed bell peppers with lentils, rice & herbs";
    else if (isVegetarian) dinner = "Stuffed peppers with feta, rice & herbs";
    else if (hasProtein("fish") || isPescatarian) {
      const side = hasVeg("zucchini") ? "grilled zucchini" : "roasted vegetables";
      dinner = `Herb-crusted salmon with ${side} & quinoa`;
    } else if (hasProtein("chicken")) {
      dinner = "Lemon herb chicken with sweet potatoes & greens";
    }

    // Sweet tooth → swap snack for a Mediterranean dessert
    const sweetTooth = answers.sweetTooth as string | undefined;
    if (sweetTooth === "Yes" || sweetTooth === "Occasionally") {
      snack = "Greek yogurt with honey, pistachios & dark chocolate shavings";
    }
    // Alcohol → pair dinner with a glass of red wine
    const alcohol = answers.alcohol as string | undefined;
    if (alcohol && alcohol !== "Rarely or never") {
      dinner = `${dinner} + a glass of red wine 🍷`;
    }

    return [
      { meal: "Breakfast", description: breakfast },
      { meal: "Lunch", description: lunch },
      { meal: "Snack", description: snack },
      { meal: "Dinner", description: dinner },
    ];
  };
  const dynamicMeals = getMealSuggestions();
  const todayFormatted = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  // Profile summary rows (mirrors FutureSelf)
  const heightM = heightInches * 0.0254;
  const bmi = Math.round((weight * 0.4536 / (heightM * heightM)) * 10) / 10;
  const bmiCat = bmi < 18.5 ? "below healthy range" : bmi < 25 ? "healthy range" : "above healthy range";
  const heightFeet = Math.floor(heightInches / 12);
  const heightRem = Math.round(heightInches % 12);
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



  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-background"
    >
      {/* Sticky top */}
      <header className="sticky top-0 z-50 bg-footer text-primary-foreground py-3.5 px-4 flex items-center justify-between">
        <img src={mdLogoWhite} alt="Mediterranean Diet" className="h-8" loading="lazy" decoding="async" />
        <button
          onClick={onContinue}
          className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground font-body font-semibold text-sm hover:opacity-90 transition-opacity">
          Get My Plan
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* HEADER */}
        <motion.div {...fadeUp} transition={{ delay: 0.1 }} className="text-center">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground tracking-tight">
            Your Plan
          </h1>
          <p className="text-sm font-body text-muted-foreground mt-1.5">
            Built around your goal to lose <span className="font-bold text-foreground">{weightToLoseDisplay} {unit}</span>.
          </p>
        </motion.div>

        {/* DEVICE MOCKUP — slim, framed in soft accent so it reads as supporting visual */}
        <motion.div
          {...fadeUp}
          transition={{ delay: 0.15 }}
          className="rounded-2xl bg-muted/30 border border-border p-4 md:p-5 flex justify-center"
        >
          <img
            src={programDevicesAsset.url}
            alt="Your Mediterranean Plan shown on laptop, tablet, and mobile devices"
            className="w-full h-auto max-w-md"
            loading="lazy"
            decoding="async"
          />
        </motion.div>


        {/* ─── DAILY TARGETS (calories + macros) ─── */}
        <motion.div
          {...fadeUp}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border shadow-card p-5 md:p-6"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-[11px] font-body uppercase tracking-wider text-muted-foreground">Step 1</p>
              <h2 className="text-xl md:text-2xl font-display font-bold text-foreground leading-tight">
                Your daily targets
              </h2>
            </div>
          </div>

          {/* Calories headline */}
          <div className="rounded-xl bg-muted/40 border border-border px-5 py-4 mb-5 flex items-baseline justify-between">
            <div>
              <p className="text-[11px] font-body uppercase tracking-wider text-muted-foreground">Daily calories</p>
              <p className="text-3xl md:text-4xl font-display font-bold tabular-nums leading-tight mt-0.5 text-foreground">
                {calLow.toLocaleString()}–{calHigh.toLocaleString()}
              </p>
            </div>
            <p className="text-xs font-body text-muted-foreground">
              for steady,<br />sustainable loss
            </p>
          </div>


          {/* Macro rings */}
          <div className="grid grid-cols-3 gap-2">
            <MacroRing label="Protein" value={macros.protein} color="hsl(340, 80%, 58%)" />
            <MacroRing label="Carbs" value={macros.carbs} color="hsl(38, 85%, 55%)" />
            <MacroRing label="Fats" value={macros.fat} color="hsl(30, 25%, 70%)" />
          </div>
        </motion.div>

        {/* ─── PROFILE SUMMARY ─── */}
        <motion.div
          {...fadeUp}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl border border-border shadow-card p-5 md:p-6"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-[11px] font-body uppercase tracking-wider text-muted-foreground">Step 2</p>
              <h2 className="text-xl md:text-2xl font-display font-bold text-foreground leading-tight">
                Your profile summary
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {profileRows.map((row) => (
              <div key={row.label} className="rounded-xl bg-muted/40 border border-border/60 p-3">
                <p className="text-[11px] font-body text-muted-foreground uppercase tracking-wide">{row.label}</p>
                <p className="text-sm md:text-base font-display font-bold text-foreground mt-1 leading-snug">{row.value}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ─── NEXT 4 WEEKS — hidden per request ─── */}

        {/* CTA */}
        <motion.button
          {...fadeUp}
          transition={{ delay: 0.55 }}
          onClick={onContinue}
          className="w-full py-4 rounded-xl bg-gradient-hero text-primary-foreground font-body font-semibold text-lg shadow-medium hover:shadow-glow transition-all flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          See My Projection & Pricing
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default YourPlan;

