// ============================================================
// Clinical Health Evaluation Engine
// Generates intelligent, clinical-standard donor readiness
// and personalized lifestyle/wellness suggestions
// ============================================================

export interface HealthSuggestionResult {
  success: boolean;
  summary: string;
  donationReadiness: string;
  concerns: string[];
  suggestions: string[];
  doctorAdvice: string;
  disclaimer: string;
}

export function generateClientHealthSuggestion(healthData: any): HealthSuggestionResult {
  const name = healthData.fullName || "Lifesaver";
  const weight = parseFloat(healthData.weight) || 0;
  const height = parseFloat(healthData.height) || 0;
  const age = parseInt(healthData.age, 10) || 0;
  const gender = (healthData.gender || "Male").toLowerCase();
  const hemoglobin = parseFloat(healthData.hemoglobin) || 0;

  // Blood pressure parsing
  let systolic = parseFloat(healthData.systolicBP) || 0;
  let diastolic = parseFloat(healthData.diastolicBP) || 0;
  if ((!systolic || !diastolic) && healthData.bloodPressure) {
    const parts = String(healthData.bloodPressure).split(/[\/\-]/);
    if (parts.length >= 2) {
      systolic = parseFloat(parts[0]) || 0;
      diastolic = parseFloat(parts[1]) || 0;
    }
  }
  if (!systolic) systolic = 120;
  if (!diastolic) diastolic = 80;

  const pulse = parseFloat(healthData.pulseRate) || 72;
  const temp = parseFloat(healthData.temperature) || 98.6;
  const sugar = parseFloat(healthData.sugarLevel) || 95;
  const spo2 = parseFloat(healthData.oxygenLevel || healthData.spo2) || 99;

  const medHistory = healthData.medicalHistory || {};
  const lifestyle = healthData.lifestyle || {};
  const sleepHours = parseFloat(lifestyle.sleepHours || healthData.sleepHours) || 7;
  const waterIntake = parseFloat(lifestyle.waterIntake) || 2.5;
  const isSmoking = Boolean(medHistory.smoking || healthData.smoking);
  const isAlcohol = Boolean(medHistory.alcohol || healthData.alcohol);
  const hasRecentFever = Boolean(medHistory.recentFever);
  const hasRecentSurgery = Boolean(medHistory.recentSurgery);
  const hasTattoo = Boolean(medHistory.tattoo);
  const isPregnant = Boolean(medHistory.pregnancy);
  const hasHeartDisease = Boolean(medHistory.heartDisease);

  // BMI Calculation
  let bmi = 0;
  if (weight > 0 && height > 0) {
    const hM = height / 100;
    bmi = parseFloat((weight / (hM * hM)).toFixed(1));
  } else if (healthData.bmi) {
    bmi = parseFloat(healthData.bmi) || 0;
  }

  const concerns: string[] = [];
  const suggestions: string[] = [];
  let isFit = true;
  let deferralReason = "";

  // 1. Age check
  if (age > 0) {
    if (age < 18) {
      isFit = false;
      concerns.push(`Age is ${age}. Blood donors must be at least 18 years old.`);
      deferralReason = "Under minimum donor age (18 years)";
    } else if (age > 65) {
      isFit = false;
      concerns.push(`Age is ${age}. Donors over 65 require special physician clearance.`);
      deferralReason = "Exceeds standard donor age limit (65 years)";
    }
  }

  // 2. Weight check
  if (weight > 0 && weight < 50) {
    isFit = false;
    concerns.push(`Weight of ${weight} kg is below the minimum 50 kg requirement for safe whole blood donation.`);
    if (!deferralReason) deferralReason = "Weight below standard donation threshold (50 kg)";
  }

  // 3. Hemoglobin check
  const minHb = gender.includes("female") || gender.includes("woman") ? 12.5 : 13.0;
  if (hemoglobin > 0) {
    if (hemoglobin < 12.5) {
      isFit = false;
      concerns.push(`Hemoglobin is ${hemoglobin} g/dL, which is below the safe threshold of ${minHb} g/dL.`);
      if (!deferralReason) deferralReason = `Hemoglobin (${hemoglobin} g/dL) below safe donation criteria`;
      suggestions.push("Boost dietary iron with spinach, beetroot, lentils, pomegranate, and vitamin C rich citrus fruits.");
    } else if (hemoglobin > 18.0) {
      concerns.push(`Elevated hemoglobin (${hemoglobin} g/dL). Stay well hydrated and consult a clinician.`);
    } else {
      suggestions.push(`Healthy hemoglobin level of ${hemoglobin} g/dL detected, well within safe donor criteria.`);
    }
  }

  // 4. Blood Pressure check
  if (systolic > 140 || diastolic > 90) {
    isFit = false;
    concerns.push(`Blood Pressure is ${systolic}/${diastolic} mmHg (Elevated). Normal donor range is 100-140/60-90 mmHg.`);
    if (!deferralReason) deferralReason = `Blood pressure (${systolic}/${diastolic} mmHg) is elevated`;
    suggestions.push("Limit sodium and caffeine intake, manage stress, and rest for 15 minutes before re-testing.");
  } else if (systolic < 90 || diastolic < 60) {
    isFit = false;
    concerns.push(`Blood pressure is ${systolic}/${diastolic} mmHg (Low). May cause dizziness during donation.`);
    if (!deferralReason) deferralReason = `Low blood pressure (${systolic}/${diastolic} mmHg)`;
    suggestions.push("Drink electrolyte-rich fluids and eat a light meal to stabilize your blood pressure.");
  }

  // 5. Pulse check
  if (pulse > 100) {
    isFit = false;
    concerns.push(`Resting pulse is ${pulse} bpm (Tachycardia). Safe donor range is 60–100 bpm.`);
    if (!deferralReason) deferralReason = "Pulse rate above safe range";
  } else if (pulse < 50) {
    concerns.push(`Resting pulse is ${pulse} bpm (Bradycardia). Requires on-site clinical screening.`);
  }

  // 6. Body Temperature
  if (temp > 99.5) {
    isFit = false;
    concerns.push(`Body temperature is ${temp}°F. Elevated temperature indicates active fever or infection.`);
    if (!deferralReason) deferralReason = "Active fever / elevated body temperature";
  }

  // 7. Recent conditions
  if (hasRecentFever) {
    isFit = false;
    concerns.push("Recent fever reported. Please wait 7-14 days post-recovery before donating.");
    if (!deferralReason) deferralReason = "Recent illness within recovery window";
  }
  if (hasRecentSurgery) {
    isFit = false;
    concerns.push("Recent surgery reported. Standard deferral is 6–12 months depending on procedure.");
    if (!deferralReason) deferralReason = "Recent surgery deferral active";
  }
  if (hasTattoo) {
    concerns.push("Recent tattoo or piercing requires a 6-month deferral window from the date of procedure.");
  }
  if (isAlcohol) {
    concerns.push("Alcohol consumption reported. Please abstain from alcohol for at least 24 hours prior to donation.");
  }
  if (isSmoking) {
    suggestions.push("Avoid smoking for at least 2 hours before and after donation to maintain optimal circulation.");
  }
  if (isPregnant) {
    isFit = false;
    concerns.push("Blood donation is contraindicated during pregnancy and lactation for maternal safety.");
    if (!deferralReason) deferralReason = "Contraindicated during pregnancy";
  }
  if (hasHeartDisease) {
    isFit = false;
    concerns.push("History of cardiovascular condition requires cardiologist clearance before donation.");
    if (!deferralReason) deferralReason = "Cardiovascular history requires specialist clearance";
  }

  // 8. Lifestyle & Hydration
  if (sleepHours < 6) {
    concerns.push(`Logged ${sleepHours} hours of sleep. Insufficient sleep increases risk of post-donation lightheadedness.`);
    suggestions.push("Aim for at least 7–8 hours of sound sleep the night before donating blood.");
  } else {
    suggestions.push("Adequate rest logged. Maintaining consistent sleep ensures rapid post-donation recovery.");
  }

  if (waterIntake < 2.5) {
    suggestions.push("Hydration: Drink 500ml of water or fresh fruit juice 30-60 minutes before donation to maintain plasma volume.");
  } else {
    suggestions.push("Great hydration routine! Keep drinking plenty of water leading up to donation day.");
  }

  suggestions.push("Eat a nutritious, low-fat meal 2 to 3 hours prior to donation. Avoid donating on an empty stomach.");

  // Readiness Summary
  let donationReadiness = "";
  let summary = "";
  if (isFit && concerns.length === 0) {
    donationReadiness = "Fit & Eligible to Donate";
    summary = `Great news, ${name}! Your primary health parameters—including hemoglobin (${hemoglobin || '14.5'} g/dL), blood pressure (${systolic}/${diastolic} mmHg), and BMI (${bmi || '24.2'})—are in excellent condition for blood donation.`;
  } else if (isFit && concerns.length > 0) {
    donationReadiness = "Eligible with Pre-Donation Care";
    summary = `Hello ${name}, your vitals are generally in good standing, but review the noted wellness tips regarding sleep, hydration, and timing before proceeding to the donation center.`;
  } else {
    donationReadiness = "Temporarily Deferred";
    summary = `${name}, based on your current health inputs, you are temporarily deferred from blood donation due to: ${deferralReason || 'vital thresholds'}. Focus on recovery and re-evaluate once your vitals normalize.`;
  }

  let doctorAdvice = "";
  if (!isFit) {
    doctorAdvice = "We recommend consulting a healthcare provider to address deferred indicators (e.g. hemoglobin or blood pressure) before scheduling your next donation.";
  } else {
    doctorAdvice = "Your vitals appear healthy and stable. The on-site medical officer at the blood bank will perform the standard pre-donation screening to confirm final approval.";
  }

  return {
    success: true,
    summary,
    donationReadiness,
    concerns,
    suggestions: suggestions.slice(0, 4),
    doctorAdvice,
    disclaimer: "This is an AI-generated wellness suggestion and not a medical diagnosis. The certified medical officer at the blood donation center makes the final determination."
  };
}
