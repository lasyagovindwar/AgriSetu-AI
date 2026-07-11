/**
 * Deterministic, feature-engineered spoilage risk scoring engine.
 *
 * This deliberately stands in for a trained ML model (e.g. scikit-learn
 * gradient boosting): it combines the same feature set a real model would
 * use -- temperature/humidity deviation from a product's ideal range,
 * time-to-expiry, transit time, storage duration, delay hours, and distance
 * -- into a weighted 0-100 risk score, with a confidence score that reflects
 * how much evidence backs the prediction. It is documented here as a rule-
 * based scoring engine, not a literal neural network, so the reasoning
 * behind every prediction is auditable.
 */

export type RiskInput = {
  idealTempMin: number;
  idealTempMax: number;
  idealHumidityMin: number;
  idealHumidityMax: number;
  shelfLifeDays: number;
  temperature: number;
  humidity: number;
  transitTimeHours: number;
  storageDurationDays: number;
  distanceKm: number;
  delayHours: number;
  manufacturingDate: Date;
  expiryDate: Date;
};

export type SpoilageLabel = "low" | "medium" | "high";

export type RiskPrediction = {
  riskScore: number;
  spoilageLabel: SpoilageLabel;
  remainingShelfLifeDays: number;
  confidenceScore: number;
  recommendedAction: string;
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function deviation(value: number, min: number, max: number): number {
  if (value < min) return min - value;
  if (value > max) return value - max;
  return 0;
}

export function predictRisk(input: RiskInput): RiskPrediction {
  const now = new Date();

  const tempDeviation = deviation(input.temperature, input.idealTempMin, input.idealTempMax);
  const humidityDeviation = deviation(input.humidity, input.idealHumidityMin, input.idealHumidityMax);

  const totalShelfLifeMs = input.expiryDate.getTime() - input.manufacturingDate.getTime();
  const elapsedMs = now.getTime() - input.manufacturingDate.getTime();
  const remainingShelfLifeDays = Math.max(
    0,
    (input.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );
  const shelfLifeConsumedRatio =
    totalShelfLifeMs > 0 ? clamp(elapsedMs / totalShelfLifeMs, 0, 1.5) : 1;

  // Weighted feature contributions, each normalized to a 0-100 scale.
  const tempScore = clamp(tempDeviation * 8, 0, 100); // ~12.5C over range maxes out
  const humidityScore = clamp(humidityDeviation * 3, 0, 100); // ~33% over range maxes out
  const shelfLifeScore = clamp(shelfLifeConsumedRatio * 100, 0, 100);
  const transitScore = clamp((input.transitTimeHours / 48) * 100, 0, 100);
  const storageScore = clamp((input.storageDurationDays / Math.max(input.shelfLifeDays, 1)) * 100, 0, 100);
  const delayScore = clamp((input.delayHours / 24) * 100, 0, 100);
  const distanceScore = clamp((input.distanceKm / 1500) * 100, 0, 100);

  const weights = {
    temp: 0.28,
    humidity: 0.14,
    shelfLife: 0.28,
    transit: 0.1,
    storage: 0.1,
    delay: 0.06,
    distance: 0.04,
  };

  const weightedScore =
    tempScore * weights.temp +
    humidityScore * weights.humidity +
    shelfLifeScore * weights.shelfLife +
    transitScore * weights.transit +
    storageScore * weights.storage +
    delayScore * weights.delay +
    distanceScore * weights.distance;

  const riskScore = Math.round(clamp(weightedScore, 0, 100));

  const spoilageLabel: SpoilageLabel =
    riskScore >= 66 ? "high" : riskScore >= 33 ? "medium" : "low";

  // Confidence reflects how much the input features agree with each other:
  // extreme, consistent signals (all pointing high or all pointing low)
  // yield high confidence; mixed/contradictory signals reduce it.
  const featureScores = [tempScore, humidityScore, shelfLifeScore, transitScore, storageScore, delayScore, distanceScore];
  const mean = featureScores.reduce((a, b) => a + b, 0) / featureScores.length;
  const variance =
    featureScores.reduce((acc, score) => acc + (score - mean) ** 2, 0) / featureScores.length;
  const spread = Math.sqrt(variance);
  const confidenceScore = clamp(0.95 - spread / 200, 0.55, 0.98);

  const recommendedAction = buildRecommendation(spoilageLabel, {
    tempDeviation,
    humidityDeviation,
    remainingShelfLifeDays,
    delayHours: input.delayHours,
  });

  return {
    riskScore,
    spoilageLabel,
    remainingShelfLifeDays: Math.round(remainingShelfLifeDays * 10) / 10,
    confidenceScore: Math.round(confidenceScore * 100) / 100,
    recommendedAction,
  };
}

function buildRecommendation(
  label: SpoilageLabel,
  ctx: { tempDeviation: number; humidityDeviation: number; remainingShelfLifeDays: number; delayHours: number },
): string {
  if (label === "high") {
    if (ctx.tempDeviation > 2) {
      return "Move to cold storage immediately and prioritize for same-day dispatch or disposal review.";
    }
    if (ctx.remainingShelfLifeDays < 1) {
      return "Expiry imminent -- prioritize immediate sale, redirect to nearest outlet, or dispose responsibly.";
    }
    return "High spoilage risk -- expedite shipment and flag for priority delivery within 24 hours.";
  }
  if (label === "medium") {
    if (ctx.delayHours > 4) {
      return "Delay detected -- reroute or expedite transit to avoid escalation to high risk.";
    }
    return "Monitor closely; schedule for delivery within the next 2-3 days to stay ahead of quality decline.";
  }
  return "Within safe parameters -- continue standard storage and delivery scheduling.";
}
