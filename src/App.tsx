import React, { useState, useEffect } from 'react';
import { PRGoal, WorkoutSessionLog, FoodLogEntry, UserProfile } from './types';
import UserProfileSection from './components/UserProfileSection';
import PRGoalForm from './components/PRGoalForm';
import ProgressionChart from './components/ProgressionChart';
import CalorieTracker from './components/CalorieTracker';
import WorkoutLog from './components/WorkoutLog';
import WeeklyVolumeSummary from './components/WeeklyVolumeSummary';
import { Dumbbell, Flame, TrendingUp, Sparkles, RefreshCw } from 'lucide-react';

// Help helper to get default dates
function getRelativeDateString(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}

// Default initial state matching the user's prompt request exactly
const INITIAL_PROFILE: UserProfile = {
  currentWeight: 150,
  targetWeight: 156, // calorie calculator will adjust for mild calorie surplus to gain muscle mass
  height: 70, // 5'10"
  age: 24,
  gender: 'male',
  activityLevel: 'moderate',
  weightUnit: 'lbs'
};

const INITIAL_GOAL: PRGoal = {
  id: 'bench-pr-goal',
  exerciseName: 'Bench Press',
  currentWeight: 115,
  currentReps: 6,
  targetWeight: 135,
  targetReps: 6,
  startDate: new Date(getRelativeDateString(-20)).toISOString(), // Started 20 days ago
  targetDate: new Date(getRelativeDateString(40)).toISOString(), // Target is 2 months total (40 days left)
  frequencyPerWeek: 3,
  isActive: true
};

const INITIAL_LIFT_LOGS: WorkoutSessionLog[] = [
  {
    id: 'log-1',
    goalId: 'bench-pr-goal',
    date: getRelativeDateString(-20),
    weight: 115,
    reps: 6,
    sets: 3,
    estimated1RM: 138.0 // 115 * (1 + 6/30) = 138
  },
  {
    id: 'log-2',
    goalId: 'bench-pr-goal',
    date: getRelativeDateString(-14),
    weight: 117.5,
    reps: 6,
    sets: 3,
    estimated1RM: 141.0 // 117.5 * 1.2 = 141
  },
  {
    id: 'log-3',
    goalId: 'bench-pr-goal',
    date: getRelativeDateString(-7),
    weight: 120,
    reps: 6,
    sets: 3,
    estimated1RM: 144.0 // 120 * 1.2 = 144
  },
  {
    id: 'log-4',
    goalId: 'bench-pr-goal',
    date: getRelativeDateString(-2),
    weight: 122.5,
    reps: 6,
    sets: 3,
    estimated1RM: 147.0 // 122.5 * 1.2 = 147
  }
];

const INITIAL_FOOD_LOGS: FoodLogEntry[] = [
  {
    id: 'food-1',
    date: getRelativeDateString(0),
    name: 'Greek Yogurt with Oats',
    calories: 320,
    protein: 22,
    mealType: 'breakfast'
  },
  {
    id: 'food-2',
    date: getRelativeDateString(0),
    name: 'Chicken Breast, Rice & Asparagus',
    calories: 550,
    protein: 45,
    mealType: 'lunch'
  }
];

export default function App() {
  // Sync core state to localStorage
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('pr_ascent_profile');
    return saved ? JSON.parse(saved) : INITIAL_PROFILE;
  });

  const [activeGoal, setActiveGoal] = useState<PRGoal>(() => {
    const saved = localStorage.getItem('pr_ascent_goal');
    return saved ? JSON.parse(saved) : INITIAL_GOAL;
  });

  const [workoutLogs, setWorkoutLogs] = useState<WorkoutSessionLog[]>(() => {
    const saved = localStorage.getItem('pr_ascent_workout_logs');
    return saved ? JSON.parse(saved) : INITIAL_LIFT_LOGS;
  });

  const [foodLogs, setFoodLogs] = useState<FoodLogEntry[]>(() => {
    const saved = localStorage.getItem('pr_ascent_food_logs');
    return saved ? JSON.parse(saved) : INITIAL_FOOD_LOGS;
  });

  // Effects to write state adjustments safely to client storage
  useEffect(() => {
    localStorage.setItem('pr_ascent_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('pr_ascent_goal', JSON.stringify(activeGoal));
  }, [activeGoal]);

  useEffect(() => {
    localStorage.setItem('pr_ascent_workout_logs', JSON.stringify(workoutLogs));
  }, [workoutLogs]);

  useEffect(() => {
    localStorage.setItem('pr_ascent_food_logs', JSON.stringify(foodLogs));
  }, [foodLogs]);

  // Handle food logging interactions
  const handleAddFood = (entry: Omit<FoodLogEntry, 'id'>) => {
    const newEntry: FoodLogEntry = {
      ...entry,
      id: `food-entry-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`
    };
    setFoodLogs((prev) => [...prev, newEntry]);
  };

  const handleDeleteFood = (id: string) => {
    setFoodLogs((prev) => prev.filter((item) => item.id !== id));
  };

  // Handle lifting logs
  const handleAddWorkoutLog = (entry: Omit<WorkoutSessionLog, 'id'>) => {
    const newEntry: WorkoutSessionLog = {
      ...entry,
      id: `lift-log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`
    };
    setWorkoutLogs((prev) => [...prev, newEntry]);
  };

  const handleDeleteWorkoutLog = (id: string) => {
    setWorkoutLogs((prev) => prev.filter((item) => item.id !== id));
  };

  // Reset all to defaults to clean state
  const handleResetAllData = () => {
    if (window.confirm('Are you sure you want to reset all data back to the default benchmark? This will overwrite your current progress.')) {
      setProfile(INITIAL_PROFILE);
      setActiveGoal(INITIAL_GOAL);
      setWorkoutLogs(INITIAL_LIFT_LOGS);
      setFoodLogs(INITIAL_FOOD_LOGS);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 flex flex-col selection:bg-lime-400 selection:text-black">
      {/* Sleek, High-precision Header */}
      <header id="app-header" className="border-b border-zinc-800 bg-zinc-950 px-4 py-4 md:px-8 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-lime-400 flex items-center justify-center border border-lime-300 shadow-md">
            <Dumbbell className="w-5.5 h-5.5 text-black" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-extrabold tracking-tight text-white font-mono uppercase">
                PR_Ascent
              </h1>
              <span className="text-[10px] bg-zinc-800 text-lime-400 font-bold px-1.5 py-0.5 rounded font-mono">v4.2</span>
            </div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono font-medium">STRENGTH REGRESSION ENGINE ACTIVE</p>
          </div>
        </div>

        <div className="flex gap-6 items-center">
          <div className="text-right hidden sm:block">
            <span className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest font-mono">Active Goal</span>
            <span className="text-sm font-semibold text-zinc-100">{activeGoal.exerciseName} {activeGoal.targetWeight}{profile.weightUnit} x {activeGoal.targetReps}</span>
          </div>
          <div className="text-right border-l border-zinc-800 pl-6 hidden sm:block">
            <span className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest font-mono">Deadline Target</span>
            <span className="text-sm font-extrabold text-lime-400 font-mono">
              {(() => {
                const daysLeft = Math.max(0, Math.ceil((new Date(activeGoal.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)));
                return `${daysLeft} Days Remaining`;
              })()}
            </span>
          </div>
          
          <button
            id="btn-reset-global"
            onClick={handleResetAllData}
            className="text-xs text-zinc-400 bg-zinc-900 hover:text-red-400 hover:bg-zinc-850 px-3 py-1.5 rounded-lg border border-zinc-800 transition-colors cursor-pointer flex items-center gap-1.5 font-mono"
            title="Reset back to default demo setup"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow p-4 md:p-6 lg:p-8 max-w-[1700px] mx-auto w-full space-y-6">
        
        {/* Row 1: The Linear Regression and Progression Overload Visualization (Full width) */}
        <section id="chart-section" aria-label="Visualizations Dashboard">
          <ProgressionChart
            goal={activeGoal}
            logs={workoutLogs}
            weightUnit={profile.weightUnit}
          />
        </section>

        {/* Row 1.5: Total Volume Capacity & Workload Summary Tracker (Full width) */}
        <section id="weekly-volume-section" aria-label="Weekly Volume capacity stats">
          <WeeklyVolumeSummary
            logs={workoutLogs}
            profile={profile}
          />
        </section>

        {/* Row 2: Interactive Bento Modules (Profile/Goal, Calorie Tracker, Trainer Workout Log) */}
        <section id="bento-modules-section" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Bento Column A: User Profile Metric Config + Goal Settings */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <UserProfileSection
              profile={profile}
              onChange={setProfile}
            />
            
            <PRGoalForm
              goal={activeGoal}
              onSubmit={setActiveGoal}
              weightUnit={profile.weightUnit}
            />
          </div>

          {/* Bento Column B: Caloric Needs Tracker & Burn Log */}
          <div className="lg:col-span-4 h-full">
            <CalorieTracker
              profile={profile}
              goal={activeGoal}
              foodLogs={foodLogs}
              onAddFood={handleAddFood}
              onDeleteFood={handleDeleteFood}
            />
          </div>

          {/* Bento Column C: Overload prescription & direct Log Input */}
          <div className="lg:col-span-4 h-full">
            <WorkoutLog
              goal={activeGoal}
              logs={workoutLogs}
              onAddLog={handleAddWorkoutLog}
              onDeleteLog={handleDeleteWorkoutLog}
              weightUnit={profile.weightUnit}
            />
          </div>
          
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-6 text-center text-xs text-zinc-650 bg-zinc-950 font-mono mt-12">
        <p>PR Ascent Workout Tracker • Engineered with Strength Science Regression Math • Local Storage Persistent</p>
      </footer>
    </div>
  );
}
