// Shared daily-calorie target.
// Used by the quiz mockup (S14), the Plan reveal (S21), and quizResults
// so the user sees one consistent number across the entire flow.

export interface CalorieRange {
  target: number;
  low: number;
  high: number;
  display: string; // e.g. "1,300–1,550"
}

const round50 = (n: number) => Math.round(n / 50) * 50;

export function getCalorieRange(
  answers: Record<string, string | string[] | number> | undefined | null,
): CalorieRange {
  const a = (answers || {}) as Record<string, string | string[] | number>;

  const weightLbs = (a.weight as number) || 180;
  const goalLbs = (a.goalWeight as number) || 150;
  const heightInches = (a.height as number) || 66;
  const ageRaw = (a.age as string) || "40–49";
  const age = ageRaw.includes("Under")
    ? 35
    : ageRaw.includes("70")
    ? 72
    : (parseInt(ageRaw) || 40) + 4;
  const gender = ((a.gender as string) || (a.sex as string) || "Female").toLowerCase();
  const activity = (a.activity as string) || "";

  const weightKg = weightLbs * 0.4536;
  const heightCm = heightInches * 2.54;
  const isMale = gender === "male";

  // Mifflin–St Jeor BMR
  const bmr = isMale
    ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const activityMult: Record<string, number> = {
    "Exercise several times per week": 1.55,
    "Moderate activity some weeks": 1.425,
    "Light activity like walking": 1.35,
    "Light activity (occasional walks etc.)": 1.35,
    "Mostly sedentary": 1.25,
  };
  const tdee = bmr * (activityMult[activity] ?? 1.35);

  // Sustainable deficit as a % of TDEE (Mediterranean = abundance, not crash).
  // Larger goals get a slightly larger deficit, but capped so the plan stays
  // realistic and enjoyable rather than restrictive.
  const toLose = Math.max(0, weightLbs - goalLbs);
  const deficitPct = toLose > 30 ? 0.20 : toLose > 15 ? 0.17 : 0.14;
  let target = tdee * (1 - deficitPct);

  // Hard floors so we never recommend crash-diet numbers.
  // Also scale floor with body size so larger users aren't under-fed.
  const absoluteFloor = isMale ? 1700 : 1500;
  const bodyScaledFloor = weightLbs * (isMale ? 10 : 9); // ~10 cal/lb
  const floor = Math.max(absoluteFloor, bodyScaledFloor);

  target = Math.max(floor, Math.min(2600, target));
  target = round50(target);

  const low = round50(target - 100);
  const high = round50(target + 150);

  return {
    target,
    low,
    high,
    display: `${low.toLocaleString()}–${high.toLocaleString()}`,
  };
}
