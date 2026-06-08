export interface UserProfile {
  currentWeight: number; // in lbs
  targetWeight: number;  // in lbs
  height: number;        // in inches
  age: number;
  gender: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'extra';
  weightUnit: 'lbs' | 'kg';
}

export interface PRGoal {
  id: string;
  exerciseName: string;
  currentWeight: number;
  currentReps: number;
  targetWeight: number;
  targetReps: number;
  startDate: string; // ISO date string
  targetDate: string;  // ISO date string
  frequencyPerWeek: number; // e.g. 3 sessions a week
  isActive: boolean;
}

export interface WorkoutSessionLog {
  id: string;
  goalId: string;
  date: string; // YYYY-MM-DD
  weight: number;
  reps: number;
  sets: number;
  estimated1RM: number; // Epley: weight * (1 + reps/30)
}

export interface FoodLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  calories: number;
  protein: number; // in grams
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}
