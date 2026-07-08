import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  ShieldCheck, 
  AlertTriangle, 
  TrendingUp, 
  ArrowLeft, 
  BookOpen, 
  HelpCircle, 
  Sparkles, 
  Activity, 
  ChevronRight,
  MessageSquare,
  BookmarkCheck,
  Check,
  Languages,
  Calendar,
  ThumbsUp,
  AlertOctagon
} from "lucide-react";
import { InterviewEvaluation, InterviewSession } from "../types";

interface EvaluationViewProps {
  session: InterviewSession;
  evaluation: InterviewEvaluation;
  onBack: () => void;
}

export default function EvaluationView({ session, evaluation, onBack }: EvaluationViewProps) {
  const [activeTab, setActiveTab] = useState<"summary" | "metrics" | "qa" | "corrections" | "advice">("summary");

  const getImpressionIcon = (type: string) => {
    switch (type) {
      case "Positive": return ThumbsUp;
      case "Negative": return AlertOctagon;
      default: return HelpCircle;
    }
  };

  const getImpressionBannerColor = (type: string) => {
    switch (type) {
      case "Positive": return "bg-emerald-950/40 border-emerald-500/20 text-emerald-400";
      case "Negative": return "bg-red-950/40 border-red-500/20 text-red-400";
      default: return "bg-amber-950/40 border-amber-500/20 text-amber-400";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    return "text-red-400";
  };

  const getMetricColor = (score: number) => {
    if (score >= 8) return "bg-emerald-500";
    if (score >= 6) return "bg-amber-500";
    return "bg-red-500";
  };

  const ImpressionIcon = getImpressionIcon(evaluation.visaOfficerImpression.type);

  return (
    <div id="evaluation-view-container" className="space-y-6 max-w-4xl mx-auto">
      {/* Back button */}
      <div className="flex justify-between items-center">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
        <span className="text-xs font-mono text-slate-500">
          TRIAL COMPLETED: {new Date(session.date).toLocaleDateString()}
        </span>
      </div>

      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <span className="text-[10px] font-mono font-bold uppercase bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-full">
            OFFICIAL EVALUATION DOSSIER
          </span>
          <h1 className="text-2xl font-bold text-white tracking-tight">Visa Board Report</h1>
          <p className="text-xs text-slate-400 max-w-xl font-sans">
            Your answers have been analyzed by Senior Compliance Officers based on Malta student immigration requirements.
          </p>
        </div>

        {/* Global Overall Score Circular dial or widget */}
        <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div className="text-center">
            <span className="block text-[9px] font-mono text-slate-500 uppercase">Overall Score</span>
            <span className={`text-4xl font-extrabold font-sans ${getScoreColor(evaluation.overallScore)}`}>
              {evaluation.overallScore}
            </span>
            <span className="text-xs font-mono text-slate-500">/100</span>
          </div>
          <div className="w-px h-10 bg-slate-800" />
          <div>
            <span className="block text-[9px] font-mono text-slate-500 uppercase">Estimated Approval</span>
            <span className="text-xl font-bold text-emerald-400">{evaluation.estimatedVisaApprovalChance.percentage}%</span>
            <span className="block text-[9px] font-mono text-slate-500 mt-0.5">Based on intention</span>
          </div>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex overflow-x-auto gap-1 border-b border-slate-800 pb-px">
        {[
          { id: "summary", label: "Executive Summary" },
          { id: "metrics", label: "Performance Metrics" },
          { id: "qa", label: "Q&A Analysis" },
          { id: "corrections", label: "Corrections Deck" },
          { id: "advice", label: "Senior Advice" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-3 text-xs font-semibold whitespace-nowrap border-b-2 cursor-pointer transition-all ${
              activeTab === tab.id 
                ? "border-indigo-500 text-white" 
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content tabs wrapper */}
      <div className="space-y-6">
        
        {/* TAB 1: EXECUTIVE SUMMARY */}
        {activeTab === "summary" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-6"
          >
            {/* Officer impression and Approval probability */}
            <div className="md:col-span-8 space-y-6">
              <div className={`p-5 rounded-xl border ${getImpressionBannerColor(evaluation.visaOfficerImpression.type)} space-y-3`}>
                <div className="flex items-center gap-2">
                  <ImpressionIcon className="w-5 h-5" />
                  <span className="text-sm font-bold uppercase tracking-wider">
                    Visa Officer Impression: {evaluation.visaOfficerImpression.type}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed font-sans text-slate-200">
                  {evaluation.visaOfficerImpression.explanation}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Visa Approval Probability</span>
                <div className="flex items-center gap-4">
                  <div className="text-4xl font-extrabold text-white">{evaluation.estimatedVisaApprovalChance.percentage}%</div>
                  <p className="text-xs text-slate-400 font-sans leading-relaxed">
                    {evaluation.estimatedVisaApprovalChance.reasoning}
                  </p>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden mt-2">
                  <div 
                    className="h-full bg-gradient-to-r from-red-500 via-amber-500 to-emerald-500 rounded-full"
                    style={{ width: `${evaluation.estimatedVisaApprovalChance.percentage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Sidebar quick insights */}
            <div className="md:col-span-4 space-y-6">
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Trial Metadata</span>
                
                <div className="space-y-3 text-xs font-mono">
                  <div className="flex justify-between border-b border-slate-800/60 pb-2">
                    <span className="text-slate-500">FORMAT:</span>
                    <span className="text-slate-300 uppercase">{session.type} Mock</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/60 pb-2">
                    <span className="text-slate-500">OFFICER TRAIT:</span>
                    <span className="text-slate-300 uppercase">{session.personality}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/60 pb-2">
                    <span className="text-slate-500">MESSAGES:</span>
                    <span className="text-slate-300">{session.messages.length} log lines</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: METRICS */}
        {activeTab === "metrics" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" /> Topic Compliance Scorecard
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { label: "English Fluency", key: "englishFluency", data: evaluation.englishFluency },
                { label: "Grammar Precision", key: "grammar", data: evaluation.grammar },
                { label: "Pronunciation Clarity", key: "pronunciation", data: evaluation.pronunciation },
                { label: "Confidence & Temperament", key: "confidence", data: evaluation.confidence },
                { label: "Information Consistency", key: "consistency", data: evaluation.consistency },
                { label: "Statement Content Quality", key: "contentQuality", data: evaluation.contentQuality },
              ].map((metric) => (
                <div key={metric.key} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-white">{metric.label}</span>
                    <span className="text-sm font-mono font-bold bg-slate-950 px-2 py-0.5 rounded text-white">
                      {metric.data.score}/10
                    </span>
                  </div>
                  
                  {/* Progress slide */}
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getMetricColor(metric.data.score)} rounded-full`}
                      style={{ width: `${metric.data.score * 10}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-sans pt-1">
                    {(metric.data as any).explanation || (metric.data as any).description}
                  </p>

                  {/* If there are contradictions listed (in consistency category) */}
                  {metric.key === "consistency" && evaluation.consistency.contradictions.length > 0 && (
                    <div className="mt-3 p-3 bg-red-500/5 border border-red-500/10 rounded-lg space-y-2">
                      <span className="text-[10px] font-mono uppercase text-red-400 block font-bold">Inconsistencies Flagged:</span>
                      <ul className="list-disc pl-4 text-[11px] text-slate-300 space-y-1">
                        {evaluation.consistency.contradictions.map((contra, idx) => (
                          <li key={idx} className="font-sans leading-relaxed">{contra}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB 3: Q&A ANALYSIS */}
        {activeTab === "qa" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Best answers card */}
            <div className="space-y-4">
              <h2 className="text-sm font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Check className="w-4 h-4 bg-emerald-500/10 p-0.5 rounded-full border border-emerald-500/20" /> Genuine compliance Strengths
              </h2>
              <div className="space-y-3">
                {evaluation.strongAnswers.map((answer, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-900 border border-slate-800/80 hover:border-slate-700 transition-all font-sans text-xs text-slate-300 leading-relaxed">
                    {answer}
                  </div>
                ))}
              </div>
            </div>

            {/* Weak answers card */}
            <div className="space-y-4">
              <h2 className="text-sm font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 bg-amber-500/10 p-0.5 rounded-full border border-amber-500/20" /> Deficiencies & improvement gaps
              </h2>
              <div className="space-y-3">
                {evaluation.weakAnswers.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="space-y-1">
                      <span className="block text-[9px] font-mono text-slate-500 uppercase">Officer Question</span>
                      <p className="text-xs font-bold text-white font-sans leading-tight">"{item.question}"</p>
                    </div>
                    <div className="space-y-1 bg-slate-950 p-2.5 rounded-lg border border-slate-800/60">
                      <span className="block text-[9px] font-mono text-slate-500 uppercase">Your Statement</span>
                      <p className="text-xs text-slate-400 font-sans italic leading-relaxed">"{item.answer}"</p>
                    </div>
                    <div className="space-y-1 pt-1.5 border-t border-slate-800">
                      <span className="block text-[9px] font-mono text-amber-400 uppercase font-bold">Correction Guideline</span>
                      <p className="text-xs text-slate-300 font-sans leading-relaxed">{item.improvement}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 4: CORRECTIONS DECK */}
        {activeTab === "corrections" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-sm font-mono font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Languages className="w-4 h-4" /> English Grammar Corrections
              </h3>
              
              <div className="space-y-4">
                {evaluation.grammarCorrections.map((corr, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-3">
                    <div className="text-[10px] font-mono text-slate-500 uppercase">Context: "{corr.question}"</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/10 space-y-1">
                        <span className="block text-[9px] font-mono text-red-400 font-bold uppercase">Original Answer snippet:</span>
                        <p className="text-xs text-slate-300 font-sans leading-relaxed">"{corr.original}"</p>
                      </div>
                      <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10 space-y-1">
                        <span className="block text-[9px] font-mono text-emerald-400 font-bold uppercase">Polished Answer snippet:</span>
                        <p className="text-xs text-slate-200 font-sans font-medium leading-relaxed">"{corr.corrected}"</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans border-t border-slate-800/60 pt-2">
                      <strong className="text-indigo-400 font-mono text-[10px] uppercase">Reason:</strong> {corr.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-sm font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <BookmarkCheck className="w-4 h-4" /> Professional Sample Model Answers
              </h3>

              <div className="space-y-4">
                {evaluation.betterSampleAnswers.map((sample, idx) => (
                  <div key={idx} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                    <span className="block text-[10px] font-mono text-slate-500 uppercase">Visa question context:</span>
                    <p className="text-xs font-bold text-white font-sans leading-tight">"{sample.question}"</p>
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                      <span className="block text-[9px] font-mono text-indigo-400 uppercase mb-1 font-bold">Advised Response standard:</span>
                      <p className="text-xs text-slate-200 font-sans italic leading-relaxed">
                        "{sample.standardResponse}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 5: ADVICE */}
        {activeTab === "advice" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4"
          >
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Board of Directors General Advice</h3>
                <p className="text-[10px] font-mono text-slate-500">Key take-aways for real interview success.</p>
              </div>
            </div>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-sans whitespace-pre-wrap">
              {evaluation.finalAdvice}
            </p>

            <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3 mt-4">
              <span className="text-[10px] font-mono uppercase text-indigo-400 font-bold block">Embassy Preparation Checklist:</span>
              <ul className="list-disc pl-5 text-xs text-slate-400 space-y-1 font-sans">
                <li>Verify your college modules are aligned with Malta's Qualifications Framework (MQF).</li>
                <li>Make sure you know your sponsor's monthly salary and liquid assets matching the balance.</li>
                <li>Rehearse your intention to return home immediately. Highlight pre-placement opportunities.</li>
                <li>Avoid using generic keywords like "Malta is nice" or "English is official." Be highly detailed.</li>
              </ul>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
