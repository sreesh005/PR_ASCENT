import React from 'react';
import { UserProfile } from '../types';
import { User, Activity, Dumbbell, ArrowRightLeft } from 'lucide-react';

interface UserProfileSectionProps {
  profile: UserProfile;
  onChange: (profile: UserProfile) => void;
}

export default function UserProfileSection({ profile, onChange }: UserProfileSectionProps) {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onChange({
      ...profile,
      [name]: name === 'gender' || name === 'activityLevel' || name === 'weightUnit'
        ? value
        : Number(value) || 0
    });
  };

  const handleUnitToggle = () => {
    const nextUnit = profile.weightUnit === 'lbs' ? 'kg' : 'lbs';
    // Convert weights: 1 kg = 2.20462 lbs
    const factor = nextUnit === 'lbs' ? 2.20462 : 1 / 2.20462;
    onChange({
      ...profile,
      weightUnit: nextUnit,
      currentWeight: Math.round(profile.currentWeight * factor),
      targetWeight: Math.round(profile.targetWeight * factor),
    });
  };

  return (
    <div id="user-profile-section" className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 text-zinc-100 shadow-xl">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-800">
        <h2 className="text-xs font-black uppercase text-zinc-100 flex items-center gap-2 tracking-[0.1em]">
          <User className="w-4 h-4 text-lime-400" />
          Athlete Profile_
        </h2>
        <button
          id="btn-unit-toggle"
          onClick={handleUnitToggle}
          className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono px-2.5 py-1 rounded border border-zinc-750 flex items-center gap-1.5 transition-colors cursor-pointer uppercase font-bold"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-lime-400" />
          Units: {profile.weightUnit}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Current Weight */}
        <div>
          <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
            Current Weight ({profile.weightUnit})
          </label>
          <input
            id="input-profile-currentWeight"
            type="number"
            name="currentWeight"
            value={profile.currentWeight || ''}
            onChange={handleInputChange}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm font-semibold tracking-tight text-white focus:outline-none transition-colors font-mono"
            placeholder="e.g. 150"
            min="0"
          />
        </div>

        {/* Target Weight */}
        <div>
          <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
            Target Weight ({profile.weightUnit})
          </label>
          <input
            id="input-profile-targetWeight"
            type="number"
            name="targetWeight"
            value={profile.targetWeight || ''}
            onChange={handleInputChange}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm font-semibold tracking-tight text-white focus:outline-none transition-colors font-mono"
            placeholder="e.g. 155"
            min="0"
          />
        </div>

        {/* Height */}
        <div>
          <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
            Height ({profile.weightUnit === 'lbs' ? 'In' : 'cm'})
          </label>
          <input
            id="input-profile-height"
            type="number"
            name="height"
            value={profile.height || ''}
            onChange={handleInputChange}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm font-semibold tracking-tight text-white focus:outline-none transition-colors font-mono"
            placeholder={profile.weightUnit === 'lbs' ? '68' : '173'}
            min="0"
          />
        </div>

        {/* Age */}
        <div>
          <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
            Age (Years)
          </label>
          <input
            id="input-profile-age"
            type="number"
            name="age"
            value={profile.age || ''}
            onChange={handleInputChange}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm font-semibold tracking-tight text-white focus:outline-none transition-colors font-mono"
            placeholder="25"
            min="0"
          />
        </div>

        {/* Gender */}
        <div>
          <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
            Gender
          </label>
          <select
            id="select-profile-gender"
            name="gender"
            value={profile.gender}
            onChange={handleInputChange}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none cursor-pointer transition-colors font-mono"
          >
            <option value="male">MALE</option>
            <option value="female">FEMALE</option>
            <option value="other">OTHER</option>
          </select>
        </div>

        {/* Activity Level */}
        <div>
          <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1.5 font-mono">
            Activity Level
          </label>
          <select
            id="select-profile-activity"
            name="activityLevel"
            value={profile.activityLevel}
            onChange={handleInputChange}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer transition-colors font-mono"
          >
            <option value="sedentary">SEDENTARY (OFFICE)</option>
            <option value="light">LIGHT (1-3 DAYS/WK)</option>
            <option value="moderate">MODERATE (3-5 DAYS/WK)</option>
            <option value="active">ACTIVE (6-7 DAYS/WK)</option>
            <option value="extra">EXTRA (manual labor)</option>
          </select>
        </div>
      </div>

      <div className="mt-4 bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/80 text-[11px] text-zinc-400 flex items-start gap-2.5">
        <Activity className="w-4.5 h-4.5 text-lime-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-zinc-300">Why profile details matter?</span> BMR and TDEE equations estimate correct baseline metabolism. If you intend to hit progressive lift milestones by gaining lean mass, the planner uses bodyweight trends to calculate accurate calorie requirements.
        </div>
      </div>
    </div>
  );
}
