import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  PrepProgress, 
  InterviewSession, 
  PracticeAttempt, 
  PracticeFeedback,
  InterviewEvaluation
} from "./types";
import Dashboard from "./components/Dashboard";
import Simulator from "./components/Simulator";
import QuestionDeck from "./components/QuestionDeck";
import EvaluationView from "./components/EvaluationView";
import { 
  ShieldCheck, 
  Compass, 
  BookMarked, 
  Mic, 
  HelpCircle,
  FileSpreadsheet,
  Trash2
} from "lucide-react";

export default function App() {
  const [currentTab, setCurrentTab] = useState<"dashboard" | "practice" | "simulator" | "evaluation">("dashboard");
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [attempts, setAttempts] = useState<Record<string, PracticeAttempt>>({});
  const [selectedSessionForEval, setSelectedSessionForEval] = useState<InterviewSession | null>(null);

  // Load progress and attempts from localStorage
  useEffect(() => {
    try {
      const storedSessions = localStorage.getItem("malta_visa_sessions");
      const storedAttempts = localStorage.getItem("malta_visa_attempts");
      
      if (storedSessions) {
        setSessions(JSON.parse(storedSessions));
      }
      if (storedAttempts) {
        setAttempts(JSON.parse(storedAttempts));
      }
    } catch (e) {
      console.error("Failed to load local storage data", e);
    }
  }, []);

  // Save data to localStorage
  const saveSessions = (updatedSessions: InterviewSession[]) => {
    setSessions(updatedSessions);
    localStorage.setItem("malta_visa_sessions", JSON.stringify(updatedSessions));
  };

  const saveAttempts = (updatedAttempts: Record<string, PracticeAttempt>) => {
    setAttempts(updatedAttempts);
    localStorage.setItem("malta_visa_attempts", JSON.stringify(updatedAttempts));
  };

  // Helper: Reset progress
  const clearAllProgress = () => {
    if (window.confirm("Are you sure you want to delete all your practice results and interview history? This cannot be undone.")) {
      setSessions([]);
      setAttempts({});
      localStorage.removeItem("malta_visa_sessions");
      localStorage.removeItem("malta_visa_attempts");
      setCurrentTab("dashboard");
    }
  };

  // Calculate dynamic progress state
  const calculateProgress = (): PrepProgress => {
    const practiced: Record<string, boolean> = {};
    const categoryCounts: Record<string, number> = {
      background: 0,
      academic: 0,
      financial: 0,
      career: 0
    };
    const totalCategoryQuestions: Record<string, number> = {
      background: 5,
      academic: 4,
      financial: 5,
      career: 4
    };

    // Count which unique question categories have been practiced
    Object.keys(attempts).forEach((qId) => {
      practiced[qId] = true;
      
      // Map question prefix to category
      if (qId.startsWith("bg-")) categoryCounts.background += 1;
      else if (qId.startsWith("acad-")) categoryCounts.academic += 1;
      else if (qId.startsWith("fin-")) categoryCounts.financial += 1;
      else if (qId.startsWith("career-")) categoryCounts.career += 1;
    });

    // Calculate percentages
    const categoryProgress: Record<string, number> = {};
    Object.keys(categoryCounts).forEach((cat) => {
      const count = categoryCounts[cat];
      const max = totalCategoryQuestions[cat] || 1;
      categoryProgress[cat] = Math.min(100, Math.round((count / max) * 100));
    });

    const interviewCount = sessions.length;
    
    // Average score
    const evaluatedSessions = sessions.filter(s => s.evaluation);
    const averageInterviewScore = evaluatedSessions.length > 0
      ? Math.round(evaluatedSessions.reduce((acc, curr) => acc + (curr.evaluation?.overallScore || 0), 0) / evaluatedSessions.length)
      : 0;

    // Readiness score calculation algorithm:
    // - Unique practiced questions count: 3% each (max 45%)
    // - Interview sessions run: 15% each (max 30%)
    // - Weighted average score (out of 25%)
    const uniquePracticedCount = Object.keys(attempts).length;
    const practicePoints = Math.min(45, uniquePracticedCount * 3.5);
    const sessionPoints = Math.min(30, interviewCount * 15);
    const scorePoints = averageInterviewScore > 0 ? (averageInterviewScore / 100) * 25 : 0;
    
    const readinessScore = Math.min(100, Math.round(practicePoints + sessionPoints + scorePoints));

    // Consolidate strengths & weaknesses based on evaluations or practice scores
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    // Analyze grammar corrections
    const allCorrectionsCount = evaluatedSessions.reduce((acc, curr) => acc + (curr.evaluation?.grammarCorrections?.length || 0), 0);
    const averageConsistency = evaluatedSessions.length > 0
      ? evaluatedSessions.reduce((acc, curr) => acc + (curr.evaluation?.consistency?.score || 0), 0) / evaluatedSessions.length
      : 10;
    const averageFluency = evaluatedSessions.length > 0
      ? evaluatedSessions.reduce((acc, curr) => acc + (curr.evaluation?.englishFluency?.score || 0), 0) / evaluatedSessions.length
      : 10;

    if (averageFluency >= 8) strengths.push("Strong Fluency");
    else if (averageFluency > 0 && averageFluency < 6) weaknesses.push("Hesitant speech");

    if (allCorrectionsCount === 0 && evaluatedSessions.length > 0) strengths.push("Precise Grammar");
    else if (allCorrectionsCount > 3) weaknesses.push("Grammatical mistakes");

    if (averageConsistency >= 8 && evaluatedSessions.length > 0) strengths.push("Highly Consistent details");
    else if (averageConsistency < 7 && evaluatedSessions.length > 0) weaknesses.push("Fact contradictions");

    // Default fallbacks if empty
    if (categoryProgress.financial >= 40) strengths.push("Strong Financial explanation");
    if (categoryProgress.academic >= 50) strengths.push("Clear Academic focus");
    if (categoryProgress.career >= 50) strengths.push("Definite plans to return");

    if (categoryProgress.financial < 20) weaknesses.push("Review Sponsor facts");
    if (categoryProgress.academic < 25) weaknesses.push("Unfamiliar with modules");
    if (categoryProgress.career < 25) weaknesses.push("Vague Future plans");

    return {
      practicedQuestions: practiced,
      interviewCount,
      averageInterviewScore,
      readinessScore: readinessScore || 10,
      categoryProgress,
      strengths: Array.from(new Set(strengths)),
      weaknesses: Array.from(new Set(weaknesses))
    };
  };

  const progress = calculateProgress();

  // Save new practice question result
  const handleSavePracticeAttempt = (questionId: string, answer: string, feedback: PracticeFeedback) => {
    const newAttempt: PracticeAttempt = {
      id: `attempt-${Date.now()}`,
      questionId,
      answer,
      timestamp: new Date().toISOString(),
      feedback
    };

    const updated = { ...attempts, [questionId]: newAttempt };
    saveAttempts(updated);
  };

  // Mock interview session complete
  const handleSaveInterviewSession = (session: InterviewSession, evaluation: InterviewEvaluation) => {
    const updatedSessions = [session, ...sessions];
    saveSessions(updatedSessions);
    
    // Auto transition to evaluation viewer
    setSelectedSessionForEval(session);
    setCurrentTab("evaluation");
  };

  // View historical evaluation report
  const handleViewHistoricalSession = (session: InterviewSession) => {
    setSelectedSessionForEval(session);
    setCurrentTab("evaluation");
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-indigo-600/10 text-indigo-400 rounded-xl border border-indigo-500/20">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-sans font-extrabold text-white tracking-tight flex items-center gap-1.5">
              Malta Student Visa Interview Simulator
            </h1>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              Secure Voice Training Counter // MQF Standards
            </p>
          </div>
        </div>

        {/* Global tab buttons */}
        <nav className="flex items-center gap-2">
          <button
            onClick={() => setCurrentTab("dashboard")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              currentTab === "dashboard" || currentTab === "evaluation"
                ? "bg-slate-900 text-white border border-slate-800" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => {
              setSelectedSessionForEval(null);
              setCurrentTab("practice");
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              currentTab === "practice" 
                ? "bg-slate-900 text-white border border-slate-800" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Practice Deck
          </button>
          <button
            onClick={() => {
              setSelectedSessionForEval(null);
              setCurrentTab("simulator");
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              currentTab === "simulator" 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Mock Simulator
          </button>
        </nav>
      </header>

      {/* Primary Application Stage */}
      <main className="flex-grow p-6 md:p-8 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {currentTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Dashboard
                progress={progress}
                sessions={sessions}
                onStartInterview={() => setCurrentTab("simulator")}
                onGoToPractice={() => setCurrentTab("practice")}
                onViewSession={handleViewHistoricalSession}
              />
            </motion.div>
          )}

          {currentTab === "practice" && (
            <motion.div
              key="practice"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <QuestionDeck
                attempts={attempts}
                onSaveAttempt={handleSavePracticeAttempt}
              />
            </motion.div>
          )}

          {currentTab === "simulator" && (
            <motion.div
              key="simulator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Simulator
                onEvaluationComplete={handleSaveInterviewSession}
                onExit={() => setCurrentTab("dashboard")}
              />
            </motion.div>
          )}

          {currentTab === "evaluation" && selectedSessionForEval && selectedSessionForEval.evaluation && (
            <motion.div
              key="evaluation"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <EvaluationView
                session={selectedSessionForEval}
                evaluation={selectedSessionForEval.evaluation}
                onBack={() => setCurrentTab("dashboard")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Utility Panel */}
      <footer className="bg-slate-950 border-t border-slate-900 px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-mono">
        <div>
          <span>© 2026 Malta Visa Simulator. Fully aligned with Malta Identity standards.</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={clearAllProgress}
            className="flex items-center gap-1.5 hover:text-red-400 transition-colors text-[11px] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All Data
          </button>
          <span>// VERSION 2.4.0</span>
        </div>
      </footer>
    </div>
  );
}
