import React, { useState } from 'react';
import { 
  Shirt, 
  Dumbbell, 
  Car, 
  HeartPulse, 
  AlertTriangle, 
  ShieldCheck, 
  CalendarClock, 
  ChevronRight,
  Info
} from 'lucide-react';
import { WeatherForecastResponse, PlanningActivity } from '../types';
import { generateWeatherAdvisories, evaluateActivityReadiness } from '../utils/weatherUtils';

interface AIPlannerProps {
  data: WeatherForecastResponse;
}

const ACTIVITIES: { value: PlanningActivity; label: string; description: string }[] = [
  { value: 'jogging', label: 'Outdoor Jogging', description: 'Checks wind, thermal comfort, and precipitation' },
  { value: 'picnic', label: 'Family Picnic', description: 'Checks ground saturation, wind, UV, and heat index' },
  { value: 'cycling', label: 'Road Cycling', description: 'Checks wind drag, tire friction, and visibility' },
  { value: 'stargazing', label: 'Cosmic Stargazing', description: 'Checks night status, cloud layers, and frost risk' },
  { value: 'roadtrip', label: 'Scenic Road Trip', description: 'Checks fog levels, black ice hazards, and hydroplaning' },
  { value: 'gardening', label: 'Backyard Gardening', description: 'Checks soil moisture, temperature spikes, and frost' }
];

const TIMEFRAMES = [
  { value: 'now', label: 'Current Hour' },
  { value: 'tonight', label: 'Tonight (7 PM)' },
  { value: 'tomorrow_morning', label: 'Tomorrow Morning (8 AM)' },
  { value: 'tomorrow_afternoon', label: 'Tomorrow Afternoon (2 PM)' }
] as const;

export default function AIPlanner({ data }: AIPlannerProps) {
  const [selectedActivity, setSelectedActivity] = useState<PlanningActivity>('jogging');
  const [selectedTimeframe, setSelectedTimeframe] = useState<typeof TIMEFRAMES[number]['value']>('now');

  const current = data.current;
  const hourly = data.hourly;
  const daily = data.daily;

  // Generate automated advisors
  const advisories = generateWeatherAdvisories(current);

  // Evaluate selected activity
  const report = evaluateActivityReadiness(selectedActivity, selectedTimeframe, hourly, daily);

  // Category Icon helper
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'outfit': return <Shirt className="w-4 h-4" />;
      case 'activities': return <Dumbbell className="w-4 h-4" />;
      case 'commute': return <Car className="w-4 h-4" />;
      case 'health': return <HeartPulse className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  // Severity style helper
  const getSeverityStyle = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'high': return 'bg-rose-500/10 border-rose-500/20 text-rose-400';
      case 'medium': return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      case 'low': return 'bg-slate-700/30 border-slate-700/50 text-slate-300';
    }
  };

  // Report Score color helper
  const getScoreColor = (score: typeof report['score']) => {
    switch (score) {
      case 'excellent': return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
      case 'good': return 'text-sky-400 border-sky-500/20 bg-sky-500/5';
      case 'fair': return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
      case 'poor': return 'text-rose-400 border-rose-500/20 bg-rose-500/5';
    }
  };

  // Score radial gradient color
  const getStrokeColor = (score: typeof report['score']) => {
    switch (score) {
      case 'excellent': return '#34d399'; // Emerald 400
      case 'good': return '#38bdf8'; // Sky 400
      case 'fair': return '#facc15'; // Yellow 400
      case 'poor': return '#f87171'; // Rose 400
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="ai-planner-root">
      {/* Advisories Column */}
      <div className="xl:col-span-5 bg-slate-800/20 border border-slate-700/40 rounded-3xl p-6 shadow-lg flex flex-col justify-between" id="ai-intelligence-board">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 mb-2">
            <span className="w-1.5 h-4 bg-amber-500 rounded-full" />
            Weather Intelligence Advisor
          </h3>
          <p className="text-xs text-slate-400 mb-5">Rule-based automated safety assessments for current conditions</p>

          <div className="space-y-4">
            {advisories.map((adv, idx) => (
              <div 
                key={idx}
                id={`advisory-card-${idx}`}
                className={`p-4 rounded-2xl border transition-all ${getSeverityStyle(adv.severity)} flex gap-3.5`}
              >
                <div className="p-2 rounded-xl bg-slate-900/40 self-start shrink-0">
                  {getCategoryIcon(adv.category)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider">{adv.title}</h4>
                    {adv.severity === 'high' && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 px-1.5 py-0.5 rounded">
                        <AlertTriangle className="w-2.5 h-2.5" /> High Alert
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300/90 leading-relaxed mt-1.5">{adv.recommendation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Small advisory prompt */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 font-mono flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Active parameters: Temp, Humidity, UV, Wind, Precipitation, WMO interpreted.</span>
        </div>
      </div>

      {/* Custom Activity Planner Tester */}
      <div className="xl:col-span-7 bg-slate-800/20 border border-slate-700/40 rounded-3xl p-6 shadow-lg flex flex-col justify-between" id="activity-tester-board">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 mb-2">
            <span className="w-1.5 h-4 bg-teal-500 rounded-full" />
            Interactive Activity Readiness Simulator
          </h3>
          <p className="text-xs text-slate-400 mb-5">Select any scheduled task and timeframe to assess localized atmospheric compatibility</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            {/* Left: Interactive selects */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-2 font-mono uppercase tracking-wider">Select Activity</label>
                <div className="grid grid-cols-1 gap-2">
                  {ACTIVITIES.map((act) => (
                    <button
                      key={act.value}
                      id={`planner-activity-btn-${act.value}`}
                      onClick={() => setSelectedActivity(act.value)}
                      className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between group ${
                        selectedActivity === act.value
                          ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-semibold shadow-inner'
                          : 'bg-slate-800/30 border-slate-700/60 text-slate-300 hover:border-slate-500 hover:bg-slate-800/50'
                      }`}
                    >
                      <div>
                        <p className="font-semibold">{act.label}</p>
                        <p className="text-[10px] text-slate-500 group-hover:text-slate-400 mt-0.5 truncate">{act.description}</p>
                      </div>
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${selectedActivity === act.value ? 'text-teal-400 translate-x-1' : 'text-slate-600'}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Results Display */}
            <div className="flex flex-col justify-between bg-slate-950/20 border border-slate-800/80 rounded-2xl p-4">
              {/* Timeframe selector header */}
              <div className="mb-4">
                <label className="text-[10px] font-bold text-slate-500 block mb-2 font-mono uppercase tracking-wider">Execution Schedule</label>
                <div className="flex flex-wrap gap-1.5" id="timeframe-selectors">
                  {TIMEFRAMES.map((tf) => (
                    <button
                      key={tf.value}
                      id={`timeframe-btn-${tf.value}`}
                      onClick={() => setSelectedTimeframe(tf.value)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        selectedTimeframe === tf.value
                          ? 'bg-teal-500 text-slate-950 shadow'
                          : 'bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Middle: Gauge / Score Circle */}
              <div className="flex items-center gap-4 py-3 border-t border-b border-slate-800/50 my-2">
                {/* SVG circular progress ring */}
                <div className="relative w-20 h-20 shrink-0">
                  <svg className="w-20 h-20 transform -rotate-90">
                    {/* Background track */}
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      stroke="#1e293b"
                      strokeWidth="6"
                      fill="transparent"
                    />
                    {/* Foreground fill */}
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      stroke={getStrokeColor(report.score)}
                      strokeWidth="6"
                      fill="transparent"
                      strokeDasharray={213.62}
                      strokeDashoffset={213.62 - (213.62 * report.scorePercent) / 100}
                      strokeLinecap="round"
                      className="transition-all duration-500 ease-out"
                    />
                  </svg>
                  {/* Central Text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-black text-slate-100 font-mono">{report.scorePercent}%</span>
                    <span className="text-[8px] uppercase tracking-wider text-slate-500 font-bold">score</span>
                  </div>
                </div>

                <div className="min-w-0">
                  <span className={`inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${getScoreColor(report.score)}`}>
                    {report.score}
                  </span>
                  <h4 className="text-sm font-black text-slate-200 mt-1 truncate">{report.title}</h4>
                  <p className="text-xs text-slate-400 leading-normal mt-1">{report.verdict}</p>
                </div>
              </div>

              {/* Bottom: Recommendations/Tips */}
              <div className="space-y-3 mt-2">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider">Environmental Impact:</p>
                  <ul className="list-disc pl-4 space-y-1 mt-1 text-xs text-slate-300">
                    {report.reasons.map((reason, rIdx) => (
                      <li key={rIdx}>{reason}</li>
                    ))}
                  </ul>
                </div>
                
                {report.tips.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider">Tactical Recommendations:</p>
                    <ul className="list-disc pl-4 space-y-1 mt-1 text-xs text-teal-400">
                      {report.tips.map((tip, tIdx) => (
                        <li key={tIdx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-slate-500 p-3 bg-slate-800/10 rounded-2xl border border-slate-800 flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-teal-500 shrink-0" />
          <span>Weather criteria weights are customized based on biological and mechanical thresholds.</span>
        </div>
      </div>
    </div>
  );
}
