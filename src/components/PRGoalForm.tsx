import React, { useState } from 'react';
import { PRGoal } from '../types';
import { Dumbbell, PlusCircle, Sparkles, RefreshCcw, Save } from 'lucide-react';

interface PRGoalFormProps {
  goal: PRGoal;
  onSubmit: (goal: PRGoal) => void;
  weightUnit: string;
}

export default function PRGoalForm({ goal, onSubmit, weightUnit }: PRGoalFormProps) {
  const [exerciseName, setExerciseName] = useState(goal.exerciseName);
  const [currentWeight, setCurrentWeight] = useState(goal.currentWeight);
  const [currentReps, setCurrentReps] = useState(goal.currentReps);
  const [targetWeight, setTargetWeight] = useState(goal.targetWeight);
  const [targetReps, setTargetReps] = useState(goal.targetReps);
  const [startDate, setStartDate] = useState(goal.startDate.split('T')[0]);
  const [targetDate, setTargetDate] = useState(goal.targetDate.split('T')[0]);
  const [frequencyPerWeek, setFrequencyPerWeek] = useState(goal.frequencyPerWeek);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exerciseName || !currentWeight || !targetWeight) return;

    onSubmit({
      id: goal.id,
      exerciseName,
      currentWeight: Number(currentWeight),
      currentReps: Number(currentReps),
      targetWeight: Number(targetWeight),
      targetReps: Number(targetReps),
      startDate: new Date(startDate).toISOString(),
      targetDate: new Date(targetDate).toISOString(),
      frequencyPerWeek: Number(frequencyPerWeek),
      isActive: true,
    });
  };

  const handleResetToBenchPr = () => {
    // Exact prompt benchmark: Bench 115 for 6 reps -> 135 for 6 reps in 2 months (60 days)
    const today = new Date();
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + 2); // 2 months from now

    setExerciseName('Bench Press');
    setCurrentWeight(115);
    setCurrentReps(6);
    setTargetWeight(135);
    setTargetReps(6);
    setStartDate(today.toISOString().split('T')[0]);
    setTargetDate(futureDate.toISOString().split('T')[0]);
    setFrequencyPerWeek(3);
  };

  return (
    <div id="pr-goal-form-card" className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 text-zinc-100 shadow-xl h-full flex flex-col justify-between">
      <form id="pr-goal-editor-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          <h3 className="text-xs font-black uppercase text-zinc-100 flex items-center gap-2 tracking-[0.1em]">
            <Dumbbell className="w-4 h-4 text-lime-400" />
            Active PR Objective_
          </h3>
          <button
            id="btn-reset-benchmark"
            type="button"
            onClick={handleResetToBenchPr}
            className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono px-2 py-1 rounded border border-zinc-750 flex items-center gap-1 transition-all cursor-pointer uppercase font-bold"
            title="Reset form to the standard 115 -> 135 bench press prompt example"
          >
            <RefreshCcw className="w-3 h-3 text-lime-400" />
            Load Prompt Bench
          </button>
        </div>

        {/* Exercise Name */}
        <div>
          <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
            Lifting Exercise Name
          </label>
          <input
            id="input-goal-exercise"
            type="text"
            required
            value={exerciseName}
            onChange={(e) => setExerciseName(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors font-mono"
            placeholder="e.g. Bench Press"
          />
        </div>

        {/* Current Weight & Reps */}
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
              Current Weight ({weightUnit})
            </label>
            <input
              id="input-goal-currentWeight"
              type="number"
              required
              min="1"
              value={currentWeight || ''}
              onChange={(e) => setCurrentWeight(Number(e.target.value) || 0)}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm font-semibold tracking-tight text-white focus:outline-none transition-colors font-mono"
              placeholder="e.g. 115"
            />
          </div>
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
              Current Reps
            </label>
            <input
              id="input-goal-currentReps"
              type="number"
              required
              min="1"
              max="30"
              value={currentReps || ''}
              onChange={(e) => setCurrentReps(Number(e.target.value) || 0)}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm font-semibold tracking-tight text-white focus:outline-none transition-colors font-mono"
              placeholder="e.g. 6"
            />
          </div>
        </div>

        {/* Target Weight & Reps */}
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
              Target Weight ({weightUnit})
            </label>
            <input
              id="input-goal-targetWeight"
              type="number"
              required
              min="1"
              value={targetWeight || ''}
              onChange={(e) => setTargetWeight(Number(e.target.value) || 0)}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm font-semibold tracking-tight text-white focus:outline-none transition-colors font-mono"
              placeholder="e.g. 135"
            />
          </div>
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
              Target Reps Goal
            </label>
            <input
              id="input-goal-targetReps"
              type="number"
              required
              min="1"
              max="30"
              value={targetReps || ''}
              onChange={(e) => setTargetReps(Number(e.target.value) || 0)}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm font-semibold tracking-tight text-white focus:outline-none transition-colors font-mono"
              placeholder="e.g. 6"
            />
          </div>
        </div>

        {/* Timeline Dates */}
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
              Start Date
            </label>
            <input
              id="input-goal-startDate"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none font-mono"
            />
          </div>
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
              Target Date
            </label>
            <input
              id="input-goal-targetDate"
              type="date"
              required
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none font-mono"
            />
          </div>
        </div>

        {/* Frequency & Submitting */}
        <div>
          <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
            Sessions Weekly (Frequency)
          </label>
          <select
            id="select-goal-frequency"
            value={frequencyPerWeek}
            onChange={(e) => setFrequencyPerWeek(Number(e.target.value))}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none cursor-pointer transition-colors font-mono"
          >
            <option value="1">1 LIFT PER WEEK</option>
            <option value="2">2 LIFTS PER WEEK</option>
            <option value="3">3 LIFTS PER WEEK (REC)</option>
            <option value="4">4 LIFTS PER WEEK</option>
            <option value="5">5 LIFTS PER WEEK</option>
          </select>
        </div>

        <button
          id="btn-save-pr-goal"
          type="submit"
          className="w-full bg-lime-400 hover:bg-lime-350 text-black font-extrabold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-transform active:scale-[0.99] cursor-pointer text-xs uppercase tracking-wider font-mono shadow-md shadow-lime-950/20"
        >
          <Save className="w-4 h-4" />
          Update active objective
        </button>
      </form>

      <div className="mt-4 bg-zinc-950/40 p-3 rounded-lg border border-zinc-850 text-[11px] text-zinc-450 flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-lime-450 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-zinc-300">Goal Adjustments:</span> Adjusting targets automatically creates a recalculated overload timeline session-by-session, mapping your strength curve instantly on the chart.
        </div>
      </div>
    </div>
  );
}
