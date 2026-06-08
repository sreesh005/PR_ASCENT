import { PRGoal, WorkoutSessionLog, UserProfile } from '../types';

// Epley Formula for 1RM: 1RM = Weight * (1 + Reps / 30) or Weight if Reps = 1
export function calculate1RM(weight: number, reps: number): number {
  if (reps <= 0) return 0;
  if (reps === 1) return weight;
  return weight * (1 + reps / 30);
}

// Convert 1RM back to target weight for a given number of target reps
export function calculateWeightFrom1RM(oneRepMax: number, reps: number): number {
  if (reps <= 0) return 0;
  if (reps === 1) return oneRepMax;
  return oneRepMax / (1 + reps / 30);
}

// Helpers for dates
export function getDaysBetween(start: string | Date, end: string | Date): number {
  const d1 = new Date(start);
  const d2 = new Date(end);
  const diffTime = d2.getTime() - d1.getTime();
  return Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
}

export function formatDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

// Generate the progressive overload targets from start to end date
export interface PlannedSession {
  index: number;
  date: string;
  targetWeight: number;
  targetReps: number;
  target1RM: number;
}

export function generateProgressionPlan(goal: PRGoal): PlannedSession[] {
  const daysSpan = getDaysBetween(goal.startDate, goal.targetDate);
  
  // Total sessions based on target frequency per week
  const totalSessions = Math.max(2, Math.ceil((daysSpan / 7) * goal.frequencyPerWeek));
  
  const current1RM = calculate1RM(goal.currentWeight, goal.currentReps);
  const target1RM = calculate1RM(goal.targetWeight, goal.targetReps);
  
  const planned: PlannedSession[] = [];
  const startMs = new Date(goal.startDate).getTime();
  const endMs = new Date(goal.targetDate).getTime();
  const stepMs = (endMs - startMs) / (totalSessions - 1 || 1);

  for (let i = 0; i < totalSessions; i++) {
    const sessionDate = new Date(startMs + i * stepMs);
    
    // Linear regression of target strength (1RM progression over sessions)
    const factor = i / (totalSessions - 1 || 1);
    const session1RM = current1RM + (target1RM - current1RM) * factor;
    
    // Convert session 1RM into weight for target reps
    const sessionWeight = calculateWeightFrom1RM(session1RM, goal.targetReps);

    planned.push({
      index: i + 1,
      date: formatDateString(sessionDate),
      targetWeight: Math.round(sessionWeight * 2) / 2, // Round to nearest 0.5 unit (lb or kg)
      targetReps: goal.targetReps,
      target1RM: Math.round(session1RM * 10) / 10,
    });
  }

  return planned;
}

// Linear Regression Model: y = mx + c
// x = days elapsed since goal.startDate
// y = estimated 1RM from workout log
export interface RegressionResult {
  slope: number; // strength gain per day (1RM in units/day)
  intercept: number; // starting strength (estimated 1RM)
  projected1RMAtTarget: number; // projected strength on targeted end date
  projectedWeightAtTarget: number; // projected weight the user can lift for targetReps on targetDate
  isOnTrack: boolean;
  correlation: number; // how strong is the progress fit (-1 to 1)
}

export function calculateStrengthRegression(
  goal: PRGoal,
  logs: WorkoutSessionLog[]
): RegressionResult {
  const goalLogs = logs
    .filter(log => log.goalId === goal.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const target1RM = calculate1RM(goal.targetWeight, goal.targetReps);
  const daysSpan = getDaysBetween(goal.startDate, goal.targetDate);

  // If we have fewer than 2 distinct logs, we perform simple projection
  if (goalLogs.length < 2) {
    const defaultStart1RM = calculate1RM(goal.currentWeight, goal.currentReps);
    // Standard growth estimate based on current logs or base target
    const currentMax = goalLogs.length === 1 
      ? calculate1RM(goalLogs[0].weight, goalLogs[0].reps) 
      : defaultStart1RM;
      
    // Assume slope based on start to current, or simple 0 slope
    const daysElapsed = goalLogs.length === 1 ? getDaysBetween(goal.startDate, goalLogs[0].date) : 0;
    const slope = daysElapsed > 0 ? (currentMax - defaultStart1RM) / daysElapsed : 0.05; // 0.05 units of 1RM per day as mild progress default

    const projected1RMAtTarget = defaultStart1RM + (slope * daysSpan);
    const projectedWeightAtTarget = calculateWeightFrom1RM(projected1RMAtTarget, goal.targetReps);

    return {
      slope,
      intercept: defaultStart1RM,
      projected1RMAtTarget,
      projectedWeightAtTarget: Math.round(projectedWeightAtTarget * 2) / 2,
      isOnTrack: projected1RMAtTarget >= target1RM,
      correlation: 1.0
    };
  }

  // Calculate coordinates: x_i = days elapsed since startDate, y_i = estimated1RM
  const startDateMs = new Date(goal.startDate).getTime();
  const data = goalLogs.map(log => {
    const logDateMs = new Date(log.date).getTime();
    const days = (logDateMs - startDateMs) / (1000 * 60 * 60 * 24);
    return {
      x: days,
      y: log.estimated1RM
    };
  });

  const n = data.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  let sumYY = 0;

  for (const point of data) {
    sumX += point.x;
    sumY += point.y;
    sumXY += point.x * point.y;
    sumXX += point.x * point.x;
    sumYY += point.y * point.y;
  }

  const denominator = (n * sumXX) - (sumX * sumX);
  
  // Guard against division by zero (e.g. all logs on same day)
  let slope = 0;
  let intercept = sumY / n;

  if (Math.abs(denominator) > 0.0001) {
    slope = ((n * sumXY) - (sumX * sumY)) / denominator;
    intercept = (sumY - (slope * sumX)) / n;
  }

  // Correlation coefficient
  const rDenom = Math.sqrt(((n * sumXX) - (sumX * sumX)) * ((n * sumYY) - (sumY * sumY)));
  const correlation = rDenom !== 0 ? ((n * sumXY) - (sumX * sumY)) / rDenom : 1;

  // Predict strength on target day
  const projected1RMAtTarget = intercept + (slope * daysSpan);
  const projectedWeightAtTarget = calculateWeightFrom1RM(projected1RMAtTarget, goal.targetReps);

  return {
    slope,
    intercept,
    projected1RMAtTarget: Math.max(goal.currentWeight, Math.round(projected1RMAtTarget * 10) / 10),
    projectedWeightAtTarget: Math.max(goal.currentWeight, Math.round(projectedWeightAtTarget * 2) / 2),
    isOnTrack: projected1RMAtTarget >= target1RM,
    correlation: Math.round(correlation * 100) / 100
  };
}

// Calorie & TDEE predictions
export interface CaloricRecommendation {
  bmr: number;
  tdee: number;
  goalCalories: number;
  adjustment: number; // surplus (+) or deficit (-)
  proteinTarget: number; // in grams
  isOnTargetWeight: boolean;
}

export function calculateCaloricNeeds(
  profile: UserProfile,
  targetDate: string
): CaloricRecommendation {
  // Convert units to metric for Mifflin-St Jeor
  const isLbs = profile.weightUnit === 'lbs';
  const weightKg = isLbs ? profile.currentWeight * 0.453592 : profile.currentWeight;
  const targetWeightKg = isLbs ? profile.targetWeight * 0.453592 : profile.targetWeight;
  const heightCm = profile.height * 2.54; // assuming height input is inches if lbs, else inches (let's standardize height input as inches but we can show nicely)

  // BMR (Mifflin-St Jeor)
  let bmr = 0;
  if (profile.gender === 'male') {
    bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * profile.age) + 5;
  } else if (profile.gender === 'female') {
    bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * profile.age) - 161;
  } else {
    // Other / average
    bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * profile.age) - 78;
  }

  // Activity level multiplier
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    extra: 1.9
  };

  const multiplier = activityMultipliers[profile.activityLevel] || 1.2;
  const tdee = bmr * multiplier;

  // Weight goal adjustment
  const daysLeft = getDaysBetween(new Date(), targetDate);
  const weightChangeNeededKg = targetWeightKg - weightKg;

  // 1kg of fat ~ 7700 kcal, 1lb of fat ~ 3500 kcal
  const totalCalorieAdjustment = weightChangeNeededKg * 7700;
  
  // Distribute needed calorie excess/deficit over the remaining days
  let dailyAdjustment = totalCalorieAdjustment / daysLeft;

  // Safety caps: allow max 1000 surplus or deficit to keep recommendations healthy
  const maxSafeAdjustment = 1000;
  if (dailyAdjustment > maxSafeAdjustment) {
    dailyAdjustment = maxSafeAdjustment;
  } else if (dailyAdjustment < -maxSafeAdjustment) {
    dailyAdjustment = -maxSafeAdjustment;
  }

  let goalCalories = tdee + dailyAdjustment;
  
  // Safe lower bound (e.g. at least 1200 for crash dieting prevention)
  if (goalCalories < 1200) {
    goalCalories = 1200;
  }

  // Protein target: 1g per lb of CURRENT bodyweight (or 2.2g per kg) for lifting recovery
  const proteinTarget = isLbs ? profile.currentWeight * 1.0 : profile.currentWeight * 2.2;

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    goalCalories: Math.round(goalCalories),
    adjustment: Math.round(dailyAdjustment),
    proteinTarget: Math.round(proteinTarget),
    isOnTargetWeight: Math.abs(profile.currentWeight - profile.targetWeight) < 0.5
  };
}

// Weekly Workload Volume types and calculation
export interface WeeklyVolumeData {
  weekStart: string; // YYYY-MM-DD
  weekLabel: string; // e.g. "Jun 8"
  totalVolume: number; // sets * reps * weight
  totalSets: number;
  totalReps: number;
  workoutCount: number;
}

export function getWeeksWithVolume(
  logs: WorkoutSessionLog[],
  weightUnit: 'lbs' | 'kg',
  weeksCount: number = 4
): WeeklyVolumeData[] {
  const weeks: WeeklyVolumeData[] = [];
  const today = new Date();
  
  // Find Monday of the current week (ISO weeks or standard start-of-week)
  const currentDay = today.getDay(); // 0-6
  const diffToMonday = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
  const currentMonday = new Date(today.getFullYear(), today.getMonth(), diffToMonday);
  
  // Parse all log dates locally to group them correctly
  const parsedLogs = logs.map(log => {
    const [year, month, day] = log.date.split('-').map(Number);
    const logDate = new Date(year, month - 1, day);
    
    // Find Monday of that log's week
    const logDay = logDate.getDay();
    const diff = logDate.getDate() - logDay + (logDay === 0 ? -6 : 1);
    const mondayOfLog = new Date(logDate.getFullYear(), logDate.getMonth(), diff);
    const mondayStr = mondayOfLog.toISOString().split('T')[0];
    
    return {
      ...log,
      mondayStr,
      volume: log.sets * log.reps * log.weight
    };
  });

  // Generate recent weeks (e.g. from 3 weeks ago to this week)
  for (let i = weeksCount - 1; i >= 0; i--) {
    const loopMonday = new Date(currentMonday.getTime());
    loopMonday.setDate(currentMonday.getDate() - (i * 7));
    const loopMondayStr = loopMonday.toISOString().split('T')[0];
    
    // Filter logs for this specific Monday-started calendar week
    const weekLogs = parsedLogs.filter(log => log.mondayStr === loopMondayStr);
    
    const totalVolume = weekLogs.reduce((sum, log) => sum + log.volume, 0);
    const totalSets = weekLogs.reduce((sum, log) => sum + log.sets, 0);
    const totalReps = weekLogs.reduce((sum, log) => sum + (log.reps * log.sets), 0);
    
    // Human-readable labels like "Jun 8"
    const labelOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    const label = `${loopMonday.toLocaleDateString(undefined, labelOptions)}`;
    
    weeks.push({
      weekStart: loopMondayStr,
      weekLabel: label,
      totalVolume,
      totalSets,
      totalReps,
      workoutCount: weekLogs.length
    });
  }

  return weeks;
}

/**
 * Calculates a simple suggested weight for the next workout based on a 2.5% progression increment
 * using the last 3 logs. If there are fewer than 3 logs, it uses all available logs for the goal.
 * If there are no logs, it falls back to the goal's currentWeight.
 */
export function calculateSuggestedWeight(
  goal: PRGoal,
  logs: WorkoutSessionLog[]
): number {
  const goalLogs = logs
    .filter(log => log.goalId === goal.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (goalLogs.length === 0) {
    return goal.currentWeight;
  }

  // Get up to the last 3 logs
  const lastThree = goalLogs.slice(-3);
  
  // Calculate average weight of the last 3 workouts (or fewer if we have less)
  const sumWeights = lastThree.reduce((sum, log) => sum + log.weight, 0);
  const avgWeight = sumWeights / lastThree.length;
  
  // Apply a 2.5% progression increment
  const suggestedWeight = avgWeight * 1.025;
  
  // Round to nearest 0.5 unit (lb or kg)
  return Math.round(suggestedWeight * 2) / 2;
}

