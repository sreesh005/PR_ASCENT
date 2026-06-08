import React, { useState } from 'react';
import { FoodLogEntry, UserProfile, PRGoal } from '../types';
import { calculateCaloricNeeds } from '../utils/mathModel';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Flame, Plus, Trash2, Utensils, Award, Sparkles } from 'lucide-react';

interface CalorieTrackerProps {
  profile: UserProfile;
  goal: PRGoal;
  foodLogs: FoodLogEntry[];
  onAddFood: (entry: Omit<FoodLogEntry, 'id'>) => void;
  onDeleteFood: (id: string) => void;
}

export default function CalorieTracker({
  profile,
  goal,
  foodLogs,
  onAddFood,
  onDeleteFood,
}: CalorieTrackerProps) {
  // Food preset entries for easy logging
  const foodPresets = [
    { name: 'Chicken Breast & Rice', calories: 550, protein: 45, mealType: 'lunch' as const },
    { name: 'Sirloin Steak & Potatoes', calories: 650, protein: 50, mealType: 'dinner' as const },
    { name: 'Whey Protein Shake', calories: 150, protein: 25, mealType: 'snack' as const },
    { name: 'Greek Yogurt & Berries', calories: 250, protein: 18, mealType: 'breakfast' as const },
    { name: 'Peanut Butter Sandwich', calories: 420, protein: 14, mealType: 'snack' as const },
    { name: 'Whole Eggs & Toast', calories: 380, protein: 20, mealType: 'breakfast' as const }
  ];

  const todayStr = new Date().toISOString().split('T')[0];
  const todaysEntries = foodLogs.filter(log => log.date === todayStr);

  const caloriesEaten = todaysEntries.reduce((sum, log) => sum + log.calories, 0);
  const proteinEaten = todaysEntries.reduce((sum, log) => sum + log.protein, 0);

  // Math calculated goals
  const reco = calculateCaloricNeeds(profile, goal.targetDate);
  const calorieTarget = reco.goalCalories;
  const proteinTarget = reco.proteinTarget;

  const caloriesRemaining = Math.max(0, calorieTarget - caloriesEaten);
  const isOverCalorieTarget = caloriesEaten > calorieTarget;

  // Custom log state
  const [customName, setCustomName] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customMealType, setCustomMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('lunch');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName || !customCalories) return;
    
    onAddFood({
      date: todayStr,
      name: customName,
      calories: Number(customCalories) || 0,
      protein: Number(customProtein) || 0,
      mealType: customMealType
    });

    setCustomName('');
    setCustomCalories('');
    setCustomProtein('');
  };

  // Chart data for Pie Chart
  const pieData = [
    { name: 'Consumed', value: caloriesEaten, color: '#a3e635' }, // lime-400
    { name: 'Remaining', value: caloriesRemaining, color: '#27272a' } // zinc-800
  ];

  // If we are over target, let's represent it beautifully
  const chartData = isOverCalorieTarget
    ? [{ name: 'Over Target', value: caloriesEaten, color: '#f59e0b' }] // Amber
    : pieData;

  const proteinPct = Math.min(100, Math.round((proteinEaten / proteinTarget) * 100));

  return (
    <div id="calorie-tracker-card" className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 text-zinc-100 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      
      {/* 1. Calorie Dashboard Stats & Chart: Left column (5 spans) */}
      <div className="lg:col-span-5 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-zinc-800/80 pb-6 lg:pb-0 lg:pr-6">
        <h3 className="text-xs font-black uppercase text-zinc-100 flex items-center gap-2 mb-1 w-full text-left tracking-[0.1em]">
          <Flame className="w-4 h-4 text-lime-400" />
          PR Calorie Adjuster_
        </h3>
        <p className="text-[11px] text-zinc-500 mb-4 w-full text-left font-mono">
          Supports target bodyweight of <span className="text-zinc-300 font-bold">{profile.targetWeight}{profile.weightUnit}</span>
        </p>

        {/* Donut Chart */}
        <div id="calorie-chart-ring" className="relative w-44 h-44 flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={75}
                paddingAngle={2}
                dataKey="value"
                startAngle={90}
                endAngle={-270}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* Absolute text in centering of Ring */}
          <div className="absolute text-center flex flex-col justify-center items-center">
            <span className="text-2xl font-black tracking-tight font-mono text-zinc-100">
              {isOverCalorieTarget ? caloriesEaten : caloriesRemaining}
            </span>
            <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider font-mono">
              {isOverCalorieTarget ? 'KCAL (TOTAL)' : 'KCAL LEFT'}
            </span>
            <span className="text-[10px] text-zinc-500 font-mono mt-1 font-bold">
              GOAL: {calorieTarget}
            </span>
          </div>
        </div>

        {/* Mini stats table */}
        <div className="grid grid-cols-3 gap-2 w-full mt-4 text-center text-xs">
          <div className="bg-zinc-950/40 p-2 rounded-lg border border-zinc-800/60">
            <div className="text-zinc-500 text-[8px] tracking-wider uppercase font-bold font-mono">TDEE</div>
            <div className="font-bold text-zinc-300 mt-0.5 font-mono text-xs">{reco.tdee}</div>
          </div>
          <div className="bg-zinc-950/40 p-2 rounded-lg border border-zinc-800/60">
            <div className="text-zinc-500 text-[8px] tracking-wider uppercase font-bold font-mono">Surplus</div>
            <div className="font-bold text-lime-400 mt-0.5 font-mono text-xs">
              +{reco.adjustment}
            </div>
          </div>
          <div className="bg-zinc-950/40 p-2 rounded-lg border border-zinc-800/60">
            <div className="text-zinc-500 text-[8px] tracking-wider uppercase font-bold font-mono">Target</div>
            <div className="font-bold text-zinc-200 mt-0.5 font-mono text-xs">{calorieTarget}</div>
          </div>
        </div>

        {/* Protein progress bar */}
        <div id="protein-progress-bar" className="w-full mt-4 bg-zinc-950 p-3 rounded-lg border border-zinc-800/60">
          <div className="flex justify-between items-center text-[10px] mb-1 font-mono">
            <span className="text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1 text-[8px]">
              <Award className="w-3.5 h-3.5 text-lime-400" /> PROTEIN GOAL
            </span>
            <span className="font-mono font-bold text-lime-400 text-xs">
              {proteinEaten}g / {proteinTarget}g
            </span>
          </div>
          <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-lime-400 h-full transition-all duration-300"
              style={{ width: `${proteinPct}%` }}
            ></div>
          </div>
          <div className="flex justify-between items-center text-[9px] text-zinc-500 mt-1.5 font-mono">
            <span>PROGRESS: {proteinPct}%</span>
            <span>HYPERTROPHY ASSIST</span>
          </div>
        </div>
      </div>

      {/* 2. Logging & Presets: Side columns (7 spans) */}
      <div className="lg:col-span-7 flex flex-col justify-between h-full space-y-4">
        <div>
          <h4 className="text-xs font-black uppercase text-zinc-300 flex items-center gap-1.5 mb-3 tracking-[0.05em]">
            <Sparkles className="w-4 h-4 text-lime-400" />
            Quick-Log Presets_
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {foodPresets.map((preset, index) => (
              <button
                key={index}
                id={`btn-preset-food-${index}`}
                onClick={() => onAddFood({ ...preset, date: todayStr })}
                className="bg-zinc-950 border border-zinc-850 hover:border-lime-400/50 hover:bg-zinc-900 p-2.5 rounded-lg text-left transition-all active:scale-95 group text-xs cursor-pointer flex flex-col justify-between"
              >
                <div className="font-bold text-zinc-300 group-hover:text-lime-300 transition-colors line-clamp-1">
                  {preset.name}
                </div>
                <div className="flex justify-between items-center mt-1.5 font-mono text-[9px] text-zinc-500">
                  <span className="text-lime-400 font-bold">+{preset.calories} kcal</span>
                  <span className="bg-zinc-900 px-1 py-0.5 rounded text-zinc-300 border border-zinc-800 text-[8px] font-bold font-mono">+{preset.protein}g</span>
                </div>
              </button>
            ))}
          </div>

          {/* Form to log custom */}
          <form id="custom-food-form" onSubmit={handleCustomSubmit} className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-850 mb-3 mt-3">
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2 font-mono">
              Log Custom Food_
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-5">
                <input
                  id="input-food-name"
                  type="text"
                  placeholder="Meal Name"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-lime-400 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  id="input-food-calories"
                  type="number"
                  placeholder="kcal"
                  value={customCalories}
                  onChange={(e) => setCustomCalories(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-lime-400 font-mono"
                  min="0"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  id="input-food-protein"
                  type="number"
                  placeholder="Pro"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-lime-400 font-mono"
                  min="0"
                />
              </div>
              <div className="sm:col-span-2">
                <select
                  id="select-food-type"
                  value={customMealType}
                  onChange={(e: any) => setCustomMealType(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-1.5 py-1.5 text-xs text-zinc-300 font-mono focus:outline-none focus:border-lime-400 cursor-pointer uppercase"
                >
                  <option value="breakfast">BREAKFAST</option>
                  <option value="lunch">LUNCH</option>
                  <option value="dinner">DINNER</option>
                  <option value="snack">SNACK</option>
                </select>
              </div>
              <div className="sm:col-span-1">
                <button
                  id="btn-food-submit"
                  type="submit"
                  className="w-full bg-lime-400 hover:bg-lime-350 text-black font-extrabold rounded-lg py-1.5 flex items-center justify-center transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* List of today's eaten meal logs */}
        <div>
          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 font-mono">
            <Utensils className="w-3.5 h-3.5 text-zinc-500" />
            Today's Burn Journal
          </div>
          <div className="max-h-[135px] overflow-y-auto space-y-1.5 border border-zinc-850 rounded-lg p-2 bg-zinc-950/30 scrollbar-none">
            {todaysEntries.length === 0 ? (
              <div className="text-zinc-600 text-center py-6 text-xs italic">
                No food logged today. Click a preset or log custom meals.
              </div>
            ) : (
              todaysEntries.map((log) => (
                <div
                  key={log.id}
                  id={`food-entry-${log.id}`}
                  className="flex items-center justify-between text-xs bg-zinc-950/60 hover:bg-zinc-955 p-1.5 rounded border border-zinc-850/60"
                >
                  <div>
                    <span className="font-bold text-zinc-300">{log.name}</span>
                    <span className="text-[9px] text-zinc-500 ml-2 font-mono uppercase bg-zinc-900 border border-zinc-850 px-1.5 py-0.5 rounded font-bold">
                      {log.mealType}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-lime-400 font-bold">+{log.calories} kcal</span>
                    <span className="text-zinc-400 bg-zinc-900 border border-zinc-850 px-1.5 py-0.5 rounded text-[10px]">
                      {log.protein}g P
                    </span>
                    <button
                      id={`btn-delete-food-${log.id}`}
                      onClick={() => onDeleteFood(log.id)}
                      className="text-zinc-550 hover:text-red-400 ml-1 transition-colors cursor-pointer"
                      title="Remove food log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
