// Stripe publishable key is safe to expose in client code.
export const STRIPE_PUBLISHABLE_KEY =
  "pk_live_51Qke4206pMl6kSgepoW5Iv9jVK66XmvdwyIauuNjh6lIZF9pismk6zl4jAFvoca18eXaFWRk440tAXoGdCsv65EV00eNWPBe59";

export type PlanKey = "1month" | "3month" | "6month";

export const PRICE_IDS: Record<PlanKey, string> = {
  "1month": "price_1Tep2Z06pMl6kSgehnYu3VTr",
  "3month": "price_1TepGw06pMl6kSgeA4TzSZUa",
  "6month": "price_1TepGw06pMl6kSgePTGllPQG",
};

export const PLAN_LABELS: Record<PlanKey, string> = {
  "1month": "Monthly",
  "3month": "Quarterly",
  "6month": "6-Month",
};
