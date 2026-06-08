import React, { useState } from 'react';
import { PRGoal, WorkoutSessionLog } from '../types';
import { generateProgressionPlan, calculate1RM, calculateSuggestedWeight } from '../utils/mathModel';
import { Dumbbell, Plus, Trash2, Calendar, Target, ChevronLeft, ChevronRight, ClipboardList, History } from 'lucide-react';

interface WorkoutLogProps {
  goal: PRGoal;
  logs: WorkoutSessionLog[];
  onAddLog: (entry: Omit<WorkoutSessionLog, 'id'>) => void;
  onDeleteLog: (id: string) => void;
  weightUnit: string;
}

export default function WorkoutLog({
  goal,
  logs,
  onAddLog,
  onDeleteLog,
  weightUnit,
}: WorkoutLogProps) {
  const plannedSessions = generateProgressionPlan(goal);
  const suggestedWeight = calculateSuggestedWeight(goal, logs);
  
  // Find closest uncompleted session, or default to the last completed session + 1
  const goalLogs = logs.filter(l => l.goalId === goal.id);
  const completedCount = goalLogs.length;
  
  // Default selected session index (1-based index)
  const defaultSessionIndex = Math.min(plannedSessions.length, completedCount + 1);
  const [selectedSessionIndex, setSelectedSessionIndex] = useState(defaultSessionIndex);

  // Clamp selection index bounds
  const currentSessionIdx = Math.max(1, Math.min(plannedSessions.length, selectedSessionIndex));
  const activePlan = plannedSessions[currentSessionIdx - 1] || plannedSessions[0];

  // Active logging states
  const [logWeight, setLogWeight] = useState<string>(String(activePlan.targetWeight));
  const [logReps, setLogReps] = useState<number>(goal.targetReps);
  const [logSets, setLogSets] = useState<number>(3);
  const [logDate, setLogDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Tab state stored in localStorage for collapsing/toggling
  const [activeTab, setActiveTab] = useState<'form' | 'history'>(() => {
    try {
      const saved = localStorage.getItem('workout-log-active-tab');
      return (saved === 'form' || saved === 'history') ? saved : 'form';
    } catch (e) {
      return 'form';
    }
  });

  const handleTabChange = (tab: 'form' | 'history') => {
    setActiveTab(tab);
    try {
      localStorage.setItem('workout-log-active-tab', tab);
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  };

  // Sync log weight state when toggling session index recommendation
  const handleSessionChange = (newIndex: number) => {
    const clamped = Math.max(1, Math.min(plannedSessions.length, newIndex));
    setSelectedSessionIndex(clamped);
    const updatedPlan = plannedSessions[clamped - 1];
    if (updatedPlan) {
      setLogWeight(String(updatedPlan.targetWeight));
    }
  };

  const handleWeightShift = (delta: number) => {
    const current = Number(logWeight) || 0;
    setLogWeight(String(Math.max(0, current + delta)));
  };

  const handleRepsShift = (delta: number) => {
    setLogReps(prev => Math.max(1, prev + delta));
  };

  const handleSetsShift = (delta: number) => {
    setLogSets(prev => Math.max(1, prev + delta));
  };

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const weightNum = Number(logWeight);
    if (!weightNum || !logReps || !logSets) return;

    const estimatedMax = calculate1RM(weightNum, logReps);

    onAddLog({
      goalId: goal.id,
      date: logDate,
      weight: weightNum,
      reps: logReps,
      sets: logSets,
      estimated1RM: Math.round(estimatedMax * 10) / 10,
    });

    // Auto-advance session recommendation on successful log
    if (currentSessionIdx < plannedSessions.length) {
      handleSessionChange(currentSessionIdx + 1);
    }

    // Auto-switch to history tab to view newly added log
    handleTabChange('history');
  };

  // Preview live 1RM of input before saving
  const inputWeightNum = Number(logWeight) || 0;
  const liveEst1RM = calculate1RM(inputWeightNum, logReps);

  return (
    <div id="workout-log-card" className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 text-zinc-100 shadow-xl flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-4">
          <h2 className="text-xs font-black uppercase text-zinc-100 flex items-center gap-2 tracking-[0.1em]">
            <Dumbbell className="w-4 h-4 text-lime-400" />
            Progression Trainer_
          </h2>
          <span className="text-[10px] uppercase font-bold text-zinc-400 bg-zinc-950 border border-zinc-800 px-2 py-1 rounded font-mono">
            OBJ: {goal.exerciseName}
          </span>
        </div>

        {/* Overload prescription section */}
        <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-3.5 mb-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-medium mb-2.5 font-mono">
            <span className="uppercase font-bold text-[9px] tracking-widest flex items-center gap-1 text-zinc-500">
              <Target className="w-3.5 h-3.5 text-lime-400" /> Prescribed Targets
            </span>
            <div className="flex items-center gap-1 bg-zinc-900 rounded border border-zinc-800 p-0.5">
              <button
                type="button"
                id="btn-prev-session"
                onClick={() => handleSessionChange(currentSessionIdx - 1)}
                disabled={currentSessionIdx <= 1}
                className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                title="Previous schedule session"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-[10px] font-mono font-bold text-zinc-200">
                SESS. {currentSessionIdx} / {plannedSessions.length}
              </span>
              <button
                type="button"
                id="btn-next-session"
                onClick={() => handleSessionChange(currentSessionIdx + 1)}
                disabled={currentSessionIdx >= plannedSessions.length}
                className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                title="Next schedule session"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-center">
            <div>
              <div className="text-[8px] text-zinc-500 uppercase font-black tracking-widest font-mono">Planned Weight</div>
              <div className="text-xl font-black text-zinc-150 font-mono mt-0.5">
                {activePlan.targetWeight} <span className="text-[10px] text-zinc-550 font-bold uppercase">{weightUnit}</span>
              </div>
            </div>
            <div className="h-8 w-px bg-zinc-800" />
            <div>
              <div className="text-[8px] text-zinc-500 uppercase font-black tracking-widest font-mono">Reps Goal</div>
              <div className="text-xl font-black text-lime-400 font-mono mt-0.5">
                {activePlan.targetReps} <span className="text-[10px] text-zinc-550 font-bold uppercase">reps</span>
              </div>
            </div>
            <div className="h-8 w-px bg-zinc-800" />
            <div>
              <div className="text-[8px] text-zinc-500 uppercase font-black tracking-widest font-mono">Planned 1RM</div>
              <div className="text-xl font-black text-zinc-300 font-mono mt-0.5">
                {activePlan.target1RM} <span className="text-[10px] text-zinc-550 font-bold uppercase">{weightUnit}</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-zinc-550 mt-2 font-mono flex items-center justify-between">
            <span className="flex items-center gap-1 font-bold uppercase text-[9px] text-zinc-500">
              <Calendar className="w-3 h-3 text-zinc-500" /> Target Lift Date:
            </span>
            <span className="text-zinc-300 font-bold bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 text-[10px]">
              {new Date(activePlan.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>

        {/* Collapsible View Selector: Toggle between form entry and history log */}
        <div className="grid grid-cols-2 gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-850 mb-4 font-mono text-[10px] font-bold">
          <button
            type="button"
            id="tab-workout-log-form"
            onClick={() => handleTabChange('form')}
            className={`py-1.5 rounded-md transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
              activeTab === 'form'
                ? 'bg-lime-400 text-black font-extrabold shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            LOG WORKOUT
          </button>
          <button
            type="button"
            id="tab-workout-log-history"
            onClick={() => handleTabChange('history')}
            className={`py-1.5 rounded-md transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-lime-400 text-black font-extrabold shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            VIEW HISTORY ({completedCount})
          </button>
        </div>

        {/* Conditional container rendering based on tab view */}
        {activeTab === 'form' ? (
          <div>
            {/* Workout recording form */}
            <form id="workout-session-form" onSubmit={handleLogSubmit} className="space-y-3.5">
              {/* Weight selector */}
              <div>
                <div className="flex justify-between items-baseline mb-1.5 font-mono">
                  <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest">
                    Weight Lifted ({weightUnit})
                  </label>
                  <button
                    type="button"
                    id="btn-use-suggested-weight"
                    onClick={() => setLogWeight(String(suggestedWeight))}
                    className="text-[9px] text-lime-400 hover:text-lime-350 hover:border-lime-500/50 transition-all font-black uppercase flex items-center gap-1 cursor-pointer bg-zinc-950 border border-zinc-850 px-1.5 py-0.5 rounded shadow-sm"
                    title="Click to apply suggested weight"
                  >
                    💡 Suggested: {suggestedWeight} {weightUnit}
                  </button>
                </div>
                <div className="flex gap-1.5">
                  <input
                    id="input-workout-weight"
                    type="number"
                    value={logWeight}
                    onChange={(e) => setLogWeight(e.target.value)}
                    className="flex-grow bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm font-semibold text-white focus:outline-none transition-colors font-mono"
                    placeholder="e.g. 115"
                    min="0"
                    step="0.1"
                  />
                  <button
                    type="button"
                    id="btn-shift-weight-minus5"
                    onClick={() => handleWeightShift(-5)}
                    className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-[10px] px-2.5 rounded-lg font-mono font-bold transition-colors cursor-pointer"
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    id="btn-shift-weight-minus2.5"
                    onClick={() => handleWeightShift(-2.5)}
                    className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-[10px] px-2 rounded-lg font-mono font-bold transition-colors cursor-pointer"
                  >
                    -2.5
                  </button>
                  <button
                    type="button"
                    id="btn-shift-weight-plus2.5"
                    onClick={() => handleWeightShift(2.5)}
                    className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-[10px] px-2 rounded-lg font-mono font-bold transition-colors cursor-pointer"
                  >
                    +2.5
                  </button>
                  <button
                    type="button"
                    id="btn-shift-weight-plus5"
                    onClick={() => handleWeightShift(5)}
                    className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-[10px] px-2.5 rounded-lg font-mono font-bold transition-colors cursor-pointer"
                  >
                    +5
                  </button>
                </div>
              </div>

              {/* Reps and Sets selector side-by-side */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
                    Reps Logged
                  </label>
                  <div className="flex bg-zinc-950 border border-zinc-800 rounded-lg items-center justify-between p-1">
                    <button
                      type="button"
                      id="btn-shift-reps-minus"
                      onClick={() => handleRepsShift(-1)}
                      className="px-2.5 py-1 hover:bg-zinc-800 text-zinc-500 hover:text-white rounded transition-colors font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-bold font-mono text-sm">{logReps}</span>
                    <button
                      type="button"
                      id="btn-shift-reps-plus"
                      onClick={() => handleRepsShift(1)}
                      className="px-2.5 py-1 hover:bg-zinc-800 text-zinc-500 hover:text-white rounded transition-colors font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
                    Sets Completed
                  </label>
                  <div className="flex bg-zinc-950 border border-zinc-800 rounded-lg items-center justify-between p-1">
                    <button
                      type="button"
                      id="btn-shift-sets-minus"
                      onClick={() => handleSetsShift(-1)}
                      className="px-2.5 py-1 hover:bg-zinc-800 text-zinc-500 hover:text-white rounded transition-colors font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-bold font-mono text-sm">{logSets}</span>
                    <button
                      type="button"
                      id="btn-shift-sets-plus"
                      onClick={() => handleSetsShift(1)}
                      className="px-2.5 py-1 hover:bg-zinc-800 text-zinc-500 hover:text-white rounded transition-colors font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Date Picker and live calculations */}
              <div className="grid grid-cols-2 gap-3.5 items-end">
                <div>
                  <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
                    Workout Date
                  </label>
                  <input
                    id="input-workout-date"
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none font-mono"
                  />
                </div>
                
                {/* Live calculating dynamic Estimated 1RM */}
                <div className="text-right text-[10px] text-zinc-555 p-1 font-mono font-bold">
                  EST 1RM:{' '}
                  <span className="font-black text-lime-400 text-sm">
                    {liveEst1RM > 0 ? liveEst1RM.toFixed(1) : '0'}
                  </span>{' '}
                  {weightUnit.toUpperCase()}
                </div>
              </div>

              <button
                id="btn-submit-workout-log"
                type="submit"
                className="w-full bg-lime-400 hover:bg-lime-350 text-black font-extrabold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-transform active:scale-[0.99] cursor-pointer shadow-md shadow-lime-950/20 text-xs uppercase tracking-wider font-mono font-bold"
              >
                <Plus className="w-4 h-4" />
                Log Completed Session
              </button>
            </form>

            {/* Sub-toggle link to quickly check history */}
            <div className="mt-4 text-center border-t border-zinc-800/60 pt-3">
              <button
                type="button"
                onClick={() => handleTabChange('history')}
                className="text-[10px] font-mono text-zinc-500 hover:text-lime-400 transition-colors uppercase tracking-wider font-semibold cursor-pointer"
              >
                Show Strength Journal History ({completedCount} lifts) &rarr;
              </button>
            </div>
          </div>
        ) : (
          /* History View: fully expanded for ease of access when browsing logs */
          <div className="flex flex-col flex-grow">
            <div className="flex justify-between items-center mb-2 font-mono text-[10px]">
              <span className="text-zinc-500 uppercase font-black tracking-widest">
                STRENGTH JOURNAL HISTORY ({completedCount} LIFTS)_
              </span>
              <span className="text-zinc-500 font-bold uppercase tracking-wider">
                1RM CALCULATION ({weightUnit.toUpperCase()})
              </span>
            </div>
            
            <div className="max-h-[295px] min-h-[220px] overflow-y-auto space-y-1.5 border border-zinc-850 rounded-lg p-2.5 bg-zinc-950/40 font-mono scrollbar-none flex-grow">
              {goalLogs.length === 0 ? (
                <div className="text-zinc-650 text-center py-16 italic text-xs">
                  No lifts logged for lock-in. Complete a session on the "Log Workout" tab!
                </div>
              ) : (
                [...goalLogs].reverse().map(log => (
                  <div
                    key={log.id}
                    id={`workout-log-${log.id}`}
                    className="flex items-center justify-between text-xs bg-zinc-950/60 border border-zinc-850/60 p-2.5 rounded hover:bg-zinc-955 transition-colors"
                  >
                    <div>
                      <span className="font-bold text-zinc-200 text-sm">{log.weight} {weightUnit}</span>
                      <span className="text-zinc-400 ml-2">x {log.reps} (<span className="text-lime-400 font-bold">{log.sets} sets</span>)</span>
                      <span className="text-[10px] text-zinc-500 block font-mono mt-0.5">
                        Logged: {new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[9px] font-bold text-lime-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                        1RM: {log.estimated1RM} {weightUnit.toUpperCase()}
                      </span>
                      <button
                        id={`btn-delete-workout-${log.id}`}
                        onClick={() => onDeleteLog(log.id)}
                        className="text-zinc-550 hover:text-red-400 transition-colors cursor-pointer"
                        title="Delete log"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Quick action helper to toggle back to workspace */}
            <div className="mt-4 text-center border-t border-zinc-800/60 pt-3">
              <button
                type="button"
                onClick={() => handleTabChange('form')}
                className="text-[10px] font-mono text-zinc-500 hover:text-lime-400 transition-colors uppercase tracking-wider font-semibold cursor-pointer"
              >
                &larr; Return to Workout Logging Form
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
