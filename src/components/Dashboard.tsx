import React from "react";
import { motion } from "motion/react";
import { 
  FileText, 
  TrendingUp, 
  Award, 
  HelpCircle, 
  User, 
  GraduationCap, 
  Coins, 
  Compass, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  History, 
  Mic
} from "lucide-react";
import { PrepProgress, InterviewSession } from "../types";

interface DashboardProps {
  progress: PrepProgress;
  sessions: InterviewSession[];
  onStartInterview: () => void;
  onGoToPractice: () => void;
  onViewSession: (session: InterviewSession) => void;
}

export default function Dashboard({
  progress,
  sessions,
  onStartInterview,
  onGoToPractice,
  onViewSession,
}: DashboardProps) {
  // Map category code to human-readable labels and icons
  const categories = [
    { id: "background", label: "Background & Profile", icon: User, color: "from-blue-500/20 to-blue-500/10 border-blue-500/30 text-blue-400" },
    { id: "academic", label: "Academic Intentions", icon: GraduationCap, color: "from-purple-500/20 to-purple-500/10 border-purple-500/30 text-purple-400" },
    { id: "financial", label: "Financial Soundness", icon: Coins, color: "from-amber-500/20 to-amber-500/10 border-amber-500/30 text-amber-400" },
    { id: "career", label: "Career & Return Intent", icon: Compass, color: "from-emerald-500/20 to-emerald-500/10 border-emerald-500/30 text-emerald-400" },
  ];

  const getVibeBadgeColor = (type?: string) => {
    switch (type) {
      case "strict": return "bg-red-950/40 text-red-400 border-red-500/20";
      case "challenging": return "bg-purple-950/40 text-purple-400 border-purple-500/20";
      default: return "bg-slate-850 text-slate-300 border-slate-700";
    }
  };

  const getImpressionColor = (type?: string) => {
    switch (type) {
      case "Positive": return "text-emerald-400 bg-emerald-950/40 border-emerald-500/20";
      case "Neutral": return "text-amber-400 bg-amber-950/40 border-amber-500/20";
      case "Negative": return "text-red-400 bg-red-950/40 border-red-500/20";
      default: return "text-slate-400 bg-slate-800";
    }
  };

  return (
    <div id="dashboard-container" className="space-y-8">
      {/* Welcome Banner */}
      <div id="welcome-banner" className="relative p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-slate-800/80 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl -translate-y-12 translate-x-12" />
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium tracking-wide bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 uppercase">
            Malta Visa Prep Hub
          </div>
          <h1 className="text-3xl font-sans font-bold tracking-tight text-white sm:text-4xl">
            Succeed in your Malta Student Visa Interview
          </h1>
          <p className="text-slate-400 leading-relaxed text-sm sm:text-base">
            Visa compliance officers analyze communication skills, academic authenticity, financial reliability, and future intent. Prepare with our immersive voice simulator and get professional-level visa evaluations.
          </p>
          <div className="pt-2 flex flex-wrap gap-4">
            <button
              id="start-simulator-btn"
              onClick={onStartInterview}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 transition-all rounded-xl text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/20 cursor-pointer"
            >
              <Mic className="w-4 h-4" /> Start Voice Simulator
            </button>
            <button
              id="view-deck-btn"
              onClick={onGoToPractice}
              className="px-6 py-3 bg-slate-800 hover:bg-slate-700 transition-all border border-slate-700 rounded-xl text-slate-200 text-sm font-semibold flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" /> Practice Question Deck
            </button>
          </div>
        </div>
      </div>

      {/* Progress Cards Grid */}
      <div id="progress-cards-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Readiness Meter Card */}
        <div id="readiness-card" className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between h-full relative overflow-hidden">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Overall Preparation</span>
              <Award className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-sans font-extrabold text-white">{progress.readinessScore}%</span>
                <span className="text-xs font-mono text-slate-500">Readiness Score</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Calculated based on practiced topics, correct grammar rate, and your average mock interview evaluation scores.
              </p>
            </div>
          </div>
          <div className="mt-6">
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full" 
                initial={{ width: 0 }}
                animate={{ width: `${progress.readinessScore}%` }}
                transition={{ duration: 1 }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mt-2">
              <span>Novice</span>
              <span>Ready for Embassy</span>
            </div>
          </div>
        </div>

        {/* Practice Performance Stats Card */}
        <div id="stats-card" className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between h-full">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Simulator Stats</span>
              <TrendingUp className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800/60">
                <span className="block text-xs font-mono text-slate-400">Interviews Run</span>
                <span className="text-2xl font-bold text-white mt-1">{progress.interviewCount}</span>
              </div>
              <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800/60">
                <span className="block text-xs font-mono text-slate-400">Avg Eval Score</span>
                <span className="text-2xl font-bold text-white mt-1">
                  {progress.averageInterviewScore > 0 ? `${progress.averageInterviewScore}%` : "—"}
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400">
              Complete full mock sessions of 20 questions to obtain an accurate official estimate of your student visa approval chance.
            </p>
          </div>
          <div className="text-xs font-mono text-indigo-400 flex items-center gap-1 mt-4 cursor-pointer" onClick={onStartInterview}>
            Run another trial <ChevronRight className="w-3 h-3" />
          </div>
        </div>

        {/* Strengths & Weaknesses Quick Overview */}
        <div id="strengths-weaknesses-card" className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between h-full">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Key Metrics Advice</span>
              <AlertCircle className="w-5 h-5 text-amber-400" />
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 block mb-1">Strong Fields</span>
                {progress.strengths.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {progress.strengths.slice(0, 2).map((str, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 text-[11px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded px-2 py-0.5">
                        <CheckCircle className="w-3 h-3" /> {str}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-500 italic">No strength analyzed yet. Finish interviews.</span>
                )}
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 block mb-1">Needs Polish</span>
                {progress.weaknesses.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {progress.weaknesses.slice(0, 2).map((weak, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 text-[11px] bg-amber-500/10 text-amber-300 border border-amber-500/20 rounded px-2 py-0.5">
                        <AlertCircle className="w-3 h-3" /> {weak}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-500 italic">No weakness analyzed yet. Keep practicing.</span>
                )}
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight mt-3">
            Officer Tip: Be highly detailed. Never respond with single-sentence answers.
          </p>
        </div>
      </div>

      {/* Topics Progress Grid */}
      <div id="topics-progress" className="space-y-4">
        <h2 className="text-lg font-sans font-semibold text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-400" /> Prep Progress by Topic Domain
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const completedCount = progress.practicedQuestions[cat.id] ? 1 : 0; // simplistic check, but let's count properly:
            const percentage = progress.categoryProgress[cat.id] || 0;

            return (
              <div 
                key={cat.id} 
                className={`p-5 rounded-xl bg-gradient-to-b ${cat.color} border flex flex-col justify-between space-y-4`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-slate-900/80 rounded-lg">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-bold bg-slate-900/60 px-2 py-0.5 rounded text-white">
                    {percentage}%
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-sans font-bold text-white">{cat.label}</h3>
                  <div className="mt-2 w-full bg-slate-950/60 h-1.5 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-white rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Past Mock Sessions list */}
      <div id="past-sessions" className="space-y-4">
        <h2 className="text-lg font-sans font-semibold text-white flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-400" /> Past Visa Trial Evaluations
        </h2>
        
        {sessions.length > 0 ? (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div 
                key={session.id}
                onClick={() => onViewSession(session)}
                className="p-5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">
                      Mock Trial: {new Date(session.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${getVibeBadgeColor(session.personality)} uppercase`}>
                      {session.personality} vibe
                    </span>
                    <span className="text-[10px] font-mono bg-indigo-950/60 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-full uppercase">
                      {session.type === "quick" ? "Quick (5 Q)" : "Full Mock (15+ Q)"}
                    </span>
                  </div>
                  {session.evaluation && (
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>Approval Chance: <strong className="text-emerald-400">{session.evaluation.estimatedVisaApprovalChance.percentage}%</strong></span>
                      <span className="text-slate-600">•</span>
                      <span className={`px-2 py-0.5 text-[10px] font-mono border rounded ${getImpressionColor(session.evaluation.visaOfficerImpression.type)}`}>
                        Officer: {session.evaluation.visaOfficerImpression.type}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  {session.evaluation && (
                    <div className="flex flex-col items-end">
                      <span className="text-xs font-mono text-slate-500">Evaluation Score</span>
                      <span className="text-xl font-extrabold text-white">{session.evaluation.overallScore}/100</span>
                    </div>
                  )}
                  <div className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-8 rounded-xl border border-dashed border-slate-800 bg-slate-900/30">
            <p className="text-slate-500 text-sm">No complete simulated interviews recorded yet.</p>
            <button 
              onClick={onStartInterview}
              className="mt-3 text-xs font-mono font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-4 py-2 rounded-lg hover:bg-indigo-500/20 transition-all cursor-pointer"
            >
              Start First Mock Trial Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
