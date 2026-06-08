import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { PRGoal, WorkoutSessionLog } from '../types';
import { generateProgressionPlan, calculateStrengthRegression, calculate1RM, calculateWeightFrom1RM, getDaysBetween } from '../utils/mathModel';
import { TrendingUp, CheckCircle, AlertTriangle, HelpCircle } from 'lucide-react';

interface ProgressionChartProps {
  goal: PRGoal;
  logs: WorkoutSessionLog[];
  weightUnit: string;
}

export default function ProgressionChart({ goal, logs, weightUnit }: ProgressionChartProps) {
  // Pre-generate overload targets
  const plannedSessions = generateProgressionPlan(goal);
  
  // Calculate regression results from actual logs
  const regression = calculateStrengthRegression(goal, logs);

  // Combine target dates and user logs into unified chart points
  const startDate = new Date(goal.startDate);
  const targetDate = new Date(goal.targetDate);

  // Group logs by date (for multiple exercises, filter by this goal)
  const goalLogs = logs
    .filter(log => log.goalId === goal.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Let's create a fully merged chronologically continuous chart data array:
  const allTimelinePointsSet = new Map<string, {
    date: string;
    displayDate: string;
    targetLift?: number;
    actualLift?: number;
    projectedLift?: number;
  }>();

  // 1. Add planned points
  plannedSessions.forEach(p => {
    allTimelinePointsSet.set(p.date, {
      date: p.date,
      displayDate: new Date(p.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      targetLift: p.targetWeight,
    });
  });

  // 2. Add actual log points (normalized to goal reps)
  goalLogs.forEach(log => {
    const log1RM = calculate1RM(log.weight, log.reps);
    const normalizedWeightForTargetReps = calculateWeightFrom1RM(log1RM, goal.targetReps);
    const roundedActual = Math.round(normalizedWeightForTargetReps * 10) / 10;
    
    const existing = allTimelinePointsSet.get(log.date);
    if (existing) {
      existing.actualLift = roundedActual;
    } else {
      allTimelinePointsSet.set(log.date, {
        date: log.date,
        displayDate: new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        actualLift: roundedActual,
      });
    }
  });

  // 3. Build projection line: y = slope * x + intercept
  const sortedPoints = Array.from(allTimelinePointsSet.values())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const startMs = startDate.getTime();
  const sortedAndProjectedPoints = sortedPoints.map(point => {
    const elapsedDays = (new Date(point.date).getTime() - startMs) / (1000 * 60 * 60 * 24);
    const est1RM = regression.intercept + (regression.slope * elapsedDays);
    const estWeightForGoalReps = calculateWeightFrom1RM(est1RM, goal.targetReps);
    
    return {
      ...point,
      // Only show projection if we have at least one actual log (regression becomes active)
      'Regression Forecast': logs.filter(l => l.goalId === goal.id).length > 0
        ? Math.max(goal.currentWeight, Math.round(estWeightForGoalReps * 10) / 10)
        : undefined,
      'Target Plan Path': point.targetLift,
      'Actual Lift (Norm)': point.actualLift
    };
  });

  return (
    <div id="progression-chart-card" className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 text-white shadow-xl flex flex-col h-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-2">
        <div>
          <h3 className="text-xs font-black uppercase text-zinc-100 flex items-center gap-2 tracking-[0.1em]">
            <TrendingUp className="w-4 h-4 text-lime-400" />
            Progression Overload & Regression Projection_
          </h3>
          <p className="text-[11px] text-zinc-500 mt-0.5 font-mono">
            Targeting {goal.targetWeight}{weightUnit} for {goal.targetReps} reps by {new Date(goal.targetDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        {/* Projection Verdict badge */}
        {goalLogs.length > 0 && (
          <div className="mt-2 md:mt-0 flex items-center gap-2">
            {regression.isOnTrack ? (
              <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] px-2.5 py-1 rounded font-mono font-bold uppercase">
                <CheckCircle className="w-3.5 h-3.5" />
                On Track to Hit PR!
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-450 text-[10px] px-2.5 py-1 rounded font-mono font-bold uppercase">
                <AlertTriangle className="w-3.5 h-3.5" />
                Behind Schedule
              </span>
            )}
          </div>
        )}
      </div>

      {/* Regression breakdown and analytics summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-zinc-950/60 p-3 rounded-lg border border-zinc-850 my-3 text-center">
        <div>
          <div className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold font-mono">Current Peak</div>
          <div className="text-base font-black text-zinc-200 font-mono mt-0.5">
            {goalLogs.length > 0 
              ? Math.max(...goalLogs.map(l => l.weight)) 
              : goal.currentWeight} <span className="text-[10px] font-bold text-zinc-500 uppercase">{weightUnit}</span>
          </div>
        </div>
        <div>
          <div className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold font-mono">Target Objective</div>
          <div className="text-base font-black text-lime-400 font-mono mt-0.5">
            {goal.targetWeight} <span className="text-[10px] font-bold text-zinc-500 uppercase">{weightUnit}</span>
          </div>
        </div>
        <div>
          <div className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold font-mono flex items-center justify-center gap-0.5">
            Regression Speed
            <span className="group relative cursor-default">
              <HelpCircle className="w-3 h-3 text-zinc-500 hover:text-zinc-300" />
              <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 rounded bg-zinc-950 border border-zinc-850 p-2 text-[10px] text-zinc-400 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-20 font-sans text-left">
                The computed strength gain velocity calculated by fitting a linear regression line over your logs. Units of 1RM per week.
              </span>
            </span>
          </div>
          <div className="text-base font-black text-lime-400 font-mono mt-0.5">
            +{goalLogs.length >= 2 ? (regression.slope * 7).toFixed(1) : '0.0'} <span className="text-[10px] font-bold text-zinc-500 uppercase">{weightUnit}/wk</span>
          </div>
        </div>
        <div>
          <div className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold font-mono">Projected Limit</div>
          <div className="text-base font-black text-zinc-100 font-mono mt-0.5">
            {goalLogs.length > 0 
              ? regression.projectedWeightAtTarget 
              : 'N/A'} <span className="text-[10px] font-bold text-zinc-500 uppercase">{weightUnit}</span>
          </div>
        </div>
      </div>

      {/* Chart container */}
      <div id="progression-chart-wrapper" className="flex-grow w-full h-[260px] md:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={sortedAndProjectedPoints}
            margin={{ top: 10, right: 15, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis
              dataKey="displayDate"
              stroke="#52525b"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              className="font-mono"
            />
            <YAxis
              stroke="#52525b"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              domain={['dataMin - 10', 'dataMax + 10']}
              unit={` ${weightUnit}`}
              className="font-mono"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#09090b',
                borderColor: '#27272a',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '11px',
                fontFamily: 'monospace'
              }}
            />
            <Legend verticalAlign="top" height={36} iconSize={10} style={{ fontSize: '11px', fontFamily: 'monospace' }} />
            
            {/* Target schedule overload path (Linear curve) */}
            <Line
              name="Overload Plan"
              type="monotone"
              dataKey="Target Plan Path"
              stroke="#e4e4e7"
              strokeWidth={2}
              dot={{ r: 2, fill: '#e4e4e7' }}
              activeDot={{ r: 4 }}
            />
            
            {/* Forecast regression projection extending out */}
            {goalLogs.length > 0 && (
              <Line
                name="Regression Projection"
                type="monotone"
                dataKey="Regression Forecast"
                stroke="#71717a"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
              />
            )}

            {/* Actual workouts completed matching the goal */}
            {goalLogs.length > 0 && (
              <Line
                name="Actual (Norm for Reps)"
                type="monotone"
                dataKey="Actual Lift (Norm)"
                stroke="#a3e635"
                strokeWidth={0}
                dot={{ r: 5, fill: '#a3e635', stroke: '#000', strokeWidth: 1.5 }}
                activeDot={{ r: 7 }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 text-[11px] text-zinc-500 bg-zinc-950/40 border border-zinc-850 p-2.5 rounded-lg flex items-start gap-2">
        <HelpCircle className="w-4 h-4 text-zinc-450 mt-0.5 flex-shrink-0" />
        <div>
          <span className="font-bold text-zinc-450">Interpretation Guidelines:</span> The light lime dots represent your actual lifts converted into their mathematical equivalency for your goal of <span className="font-bold text-zinc-300">{goal.targetReps} reps</span>. The dashed grey line fits a least-squares linear progression slope on your actual lifts and extends to the final date. It warns you instantly if your actual progression velocity is lagging behind the required overload rate.
        </div>
      </div>
    </div>
  );
}
