import React from 'react';
import { WorkoutSessionLog, UserProfile } from '../types';
import { getWeeksWithVolume, WeeklyVolumeData } from '../utils/mathModel';
import { BarChart2, TrendingUp, Info, HelpCircle, Activity, Sparkles, Award } from 'lucide-react';

interface WeeklyVolumeSummaryProps {
  logs: WorkoutSessionLog[];
  profile: UserProfile;
}

interface CapacityAssessment {
  status: string;
  badgeColor: string;
  borderColor: string;
  textColor: string;
  description: string;
}

export default function WeeklyVolumeSummary({ logs, profile }: WeeklyVolumeSummaryProps) {
  // Extract last 4 calendar weeks
  const weeks = getWeeksWithVolume(logs, profile.weightUnit, 4);
  const currentWeek = weeks[3]; // Current calendar week (the last item in our 4-week array)
  const lastWeek = weeks[2];    // The immediate preceding calendar week

  const currentVolume = currentWeek ? currentWeek.totalVolume : 0;
  const lastVolume = lastWeek ? lastWeek.totalVolume : 0;

  // Calculate percentage change between this week and last week
  let percentChange = 0;
  let hasLaidBaseline = lastVolume > 0;
  if (hasLaidBaseline) {
    percentChange = ((currentVolume - lastVolume) / lastVolume) * 100;
  }

  // Determine workload capacity status and feedback based on training science
  const getCapacityAssessment = (
    curVol: number,
    prevVol: number,
    workoutCount: number
  ): CapacityAssessment => {
    if (workoutCount === 0) {
      return {
        status: 'AWAITING ACTIVE LOGS',
        badgeColor: 'bg-zinc-800/50 text-zinc-400',
        borderColor: 'border-zinc-800',
        textColor: 'text-zinc-400',
        description: 'Complete and record your weights under the "Progression Trainer" module to calculate active training volumes.'
      };
    }
    if (prevVol === 0) {
      return {
        status: 'ESTABLISHING BASELINE',
        badgeColor: 'bg-blue-500/10 text-blue-400',
        borderColor: 'border-blue-500/20',
        textColor: 'text-blue-400',
        description: 'First weekly workload logged. Hit your target schedule frequency to solidify starting strength and regression curves.'
      };
    }

    const changePct = ((curVol - prevVol) / prevVol) * 100;

    if (changePct > 20) {
      return {
        status: 'RAPID PROGRESSION WARNING',
        badgeColor: 'bg-amber-500/10 text-amber-500',
        borderColor: 'border-amber-500/20',
        textColor: 'text-amber-450',
        description: 'Workload volume surged over 20% this week. Ensure deliberate sleep, protein, and joint recovery to adapt safely without injury.'
      };
    } else if (changePct >= 4) {
      return {
        status: 'OPTIMAL PROGRESSIVE OVERLOAD',
        badgeColor: 'bg-lime-400/10 text-lime-400',
        borderColor: 'border-lime-400/20',
        textColor: 'text-lime-400',
        description: 'Volume expanded within the 4-15% peak adaptation corridor. Muscles are perfectly responding and adjusting to progressive stimulus.'
      };
    } else if (changePct >= -5 && changePct < 4) {
      return {
        status: 'CONSOLIDATION / MAINTENANCE',
        badgeColor: 'bg-zinc-100/10 text-zinc-300',
        borderColor: 'border-zinc-700/60',
        textColor: 'text-zinc-300',
        description: 'Workload volume is stable. Perfect physiological phase for joint recovery and solidifying new neuromuscular patterns before pushing next PR weights.'
      };
    } else if (changePct >= -25 && changePct < -5) {
      return {
        status: 'ACTIVE RECOVERY / DELOAD',
        badgeColor: 'bg-indigo-500/10 text-indigo-400',
        borderColor: 'border-indigo-500/20',
        textColor: 'text-indigo-400',
        description: 'Weekly volume reduced by 5-25%. Ideal for systematic fatigue dissipation and nervous system reset while fully preserving muscular mass.'
      };
    } else {
      return {
        status: 'SIGNIFICANT UNDERLOAD / REST',
        badgeColor: 'bg-rose-500/10 text-rose-400',
        borderColor: 'border-rose-500/20',
        textColor: 'text-rose-450',
        description: 'Workload volume dropped significantly. Ensure this resting interval is deliberate to prevent strength regression over longer durations.'
      };
    }
  };

  const assessment = getCapacityAssessment(currentVolume, lastVolume, currentWeek.workoutCount);
  const maxVolumeOfAllWeeks = Math.max(...weeks.map(w => w.totalVolume), 1);

  return (
    <div
      id="weekly-volume-summary-card"
      className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 text-zinc-100 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* Column Left: High Precision stats (total volume, overload %, sets, reps) (Span 5) */}
      <div className="lg:col-span-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-800/80 pb-6 lg:pb-0 lg:pr-6">
        <div>
          <h3 className="text-xs font-black uppercase text-zinc-100 flex items-center gap-2 mb-1 tracking-[0.1em]">
            <BarChart2 className="w-4 h-4 text-lime-400" />
            Weekly Workload Volume Summary_
          </h3>
          <p className="text-[11px] text-zinc-500 mb-4 font-mono">
            Tracks total lifting load capacity (Sets × Reps × Weight)
          </p>

          <div id="volume-main-metric" className="bg-zinc-950/65 border border-zinc-850 p-4 rounded-xl mt-3 text-center lg:text-left">
            <div className="text-[9px] text-zinc-500 uppercase font-black tracking-widest font-mono">
              Total Volume Lifted This Week
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-start justify-center gap-2 mt-1">
              <span className="text-3xl font-black tracking-tight font-mono text-zinc-100">
                {currentVolume.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-zinc-500 uppercase font-mono">
                {profile.weightUnit}
              </span>
            </div>

            {currentWeek.workoutCount > 0 && hasLaidBaseline && (
              <div className="mt-2 text-[11px] font-mono flex items-center gap-1">
                {percentChange >= 0 ? (
                  <span className="text-lime-400 font-bold bg-lime-400/10 px-1.5 py-0.5 rounded border border-lime-400/10">
                    +{percentChange.toFixed(1)}% volume change
                  </span>
                ) : (
                  <span className="text-indigo-400 font-bold bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/10">
                    {percentChange.toFixed(1)}% volume change
                  </span>
                )}
                <span className="text-zinc-500 font-semibold uppercase text-[9px] font-bold">vs. Last Week</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="bg-zinc-950/40 p-2.5 border border-zinc-850/60 rounded-lg text-center">
              <div className="text-[8px] text-zinc-500 uppercase font-bold tracking-widest font-mono">Sets Logged</div>
              <div className="text-base font-extrabold text-zinc-350 tracking-tight font-mono mt-0.5">
                {currentWeek.totalSets} <span className="text-[9px] text-zinc-500 font-medium">sets</span>
              </div>
            </div>
            <div className="bg-zinc-950/40 p-2.5 border border-zinc-850/60 rounded-lg text-center">
              <div className="text-[8px] text-zinc-500 uppercase font-bold tracking-widest font-mono">Total Cumulative Reps</div>
              <div className="text-base font-extrabold text-zinc-350 tracking-tight font-mono mt-0.5">
                {currentWeek.totalReps} <span className="text-[9px] text-zinc-500 font-medium">reps</span>
              </div>
            </div>
          </div>
        </div>

        {/* Capacity status block */}
        <div id="capacity-coach-block" className="mt-4 bg-zinc-950 p-3 rounded-lg border border-zinc-800/60">
          <div className="flex justify-between items-center text-[10px] mb-1 font-mono">
            <span className="text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1 text-[8px]">
              <Activity className="w-3.5 h-3.5 text-lime-400" /> WORKLOAD ASSESSMENT
            </span>
          </div>
          <div className="flex items-center mt-1.5">
            <div className={`px-2 py-0.5 border text-[9px] font-bold font-mono rounded ${assessment.badgeColor} ${assessment.borderColor} ${assessment.textColor}`}>
              {assessment.status}
            </div>
          </div>
          <p className="text-[10px] text-zinc-400 mt-2 font-mono leading-relaxed">
            {assessment.description}
          </p>
        </div>
      </div>

      {/* Column Right: Calendar week visual comparison (horizontal progress-bars) (Span 7) */}
      <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
        <div>
          <h4 className="text-xs font-black uppercase text-zinc-300 flex items-center gap-1.5 mb-3 tracking-[0.05em]">
            <TrendingUp className="w-4 h-4 text-lime-400" />
            Relative 4-Week Volume Progression_
          </h4>
          
          <div className="space-y-2.5" id="volume-weekly-graph">
            {weeks.map((week, idx) => {
              const MathPercentage = (week.totalVolume / maxVolumeOfAllWeeks) * 100;
              // Add safe lower clamp for visual bar display
              const barPercentage = week.totalVolume > 0 ? Math.max(8, MathPercentage) : 0;
              const isCurrent = idx === 3;

              return (
                <div
                  key={week.weekStart}
                  id={`volume-week-row-${week.weekStart}`}
                  className={`flex flex-col space-y-1 p-2.5 rounded-xl transition-all ${
                    isCurrent
                      ? 'bg-zinc-950 border border-zinc-800'
                      : 'bg-zinc-950/20 border border-transparent'
                  }`}
                >
                  <div className="flex justify-between items-baseline text-xs font-mono">
                    <span
                      className={`${
                        isCurrent ? 'text-lime-400 font-black' : 'text-zinc-450 font-bold'
                      } flex items-center gap-1 text-[11px]`}
                    >
                      {isCurrent && (
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
                      )}
                      Week of {week.weekLabel} {isCurrent && '(CURRENT)'}
                    </span>
                    <span
                      className={`${
                        isCurrent ? 'text-zinc-100 font-extrabold' : 'text-zinc-450 font-semibold'
                      } font-mono`}
                    >
                      {week.totalVolume.toLocaleString()}{' '}
                      <span className="text-[9px] text-zinc-550 uppercase font-black">
                        {profile.weightUnit}
                      </span>
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex-grow bg-zinc-950 h-3 rounded-full border border-zinc-900 overflow-hidden relative">
                      {barPercentage > 0 && (
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            isCurrent
                              ? 'bg-gradient-to-r from-lime-500 to-lime-300'
                              : 'bg-zinc-750'
                          }`}
                          style={{ width: `${barPercentage}%` }}
                        />
                      )}
                    </div>
                    <span className="text-[9px] text-zinc-500 font-mono w-14 text-right font-bold uppercase shrink-0">
                      {week.workoutCount} {week.workoutCount === 1 ? 'LIFT' : 'LIFTS'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Coach Hint */}
        <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-850 text-[11px] text-zinc-400 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-lime-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-zinc-300">Volume Coach tip:</span> Focus on systematic weekly overloading rather than daily spikes. Increasing volume by <span className="font-semibold text-lime-300">5% to 10% weekly</span> over a training block forces adaptation at minimal risk. When volume change falls, use it as a deliberate deload period to consolidate strength gains.
          </div>
        </div>
      </div>
    </div>
  );
}
