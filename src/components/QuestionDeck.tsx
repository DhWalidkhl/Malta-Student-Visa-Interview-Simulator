import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  PRACTICE_QUESTIONS 
} from "../data/questions";
import { 
  PracticeQuestion, 
  PracticeAttempt, 
  PracticeFeedback 
} from "../types";
import { 
  Mic, 
  MicOff, 
  ChevronRight, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  BookOpen, 
  Coins, 
  User, 
  Compass, 
  Loader2, 
  Send,
  Award,
  BookMarked,
  ArrowLeft
} from "lucide-react";

interface QuestionDeckProps {
  attempts: Record<string, PracticeAttempt>;
  onSaveAttempt: (questionId: string, answer: string, feedback: PracticeFeedback) => void;
}

export default function QuestionDeck({ attempts, onSaveAttempt }: QuestionDeckProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | "background" | "academic" | "financial" | "career">("all");
  const [selectedQuestion, setSelectedQuestion] = useState<PracticeQuestion | null>(null);
  
  // Practice states
  const [userAnswer, setUserAnswer] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState<PracticeFeedback | null>(null);

  const recognitionRef = useRef<any>(null);

  // Filter questions based on chosen category
  const filteredQuestions = selectedCategory === "all" 
    ? PRACTICE_QUESTIONS 
    : PRACTICE_QUESTIONS.filter(q => q.category === selectedCategory);

  // Initialize Speech Recognition for Practice mode
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onresult = (event: any) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          if (finalTranscript) {
            setUserAnswer(prev => {
              const trimmed = prev.trim();
              return trimmed ? `${trimmed} ${finalTranscript.trim()}` : finalTranscript.trim();
            });
          }
        };

        rec.onerror = (err: any) => {
          console.error("Speech Recognition Error in deck:", err);
          setIsListening(false);
        };

        rec.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = rec;
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech Recognition is not supported or permitted in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setUserAnswer("");
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Failed to start speech recognition in deck", err);
      }
    }
  };

  const selectQuestionCard = (q: PracticeQuestion) => {
    setSelectedQuestion(q);
    setUserAnswer("");
    setCurrentFeedback(attempts[q.id]?.feedback || null);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "background": return User;
      case "academic": return BookOpen;
      case "financial": return Coins;
      case "career": return Compass;
      default: return BookMarked;
    }
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case "background": return "bg-blue-950/40 text-blue-400 border-blue-500/20";
      case "academic": return "bg-purple-950/40 text-purple-400 border-purple-500/20";
      case "financial": return "bg-amber-950/40 text-amber-400 border-amber-500/20";
      case "career": return "bg-emerald-950/40 text-emerald-400 border-emerald-500/20";
      default: return "bg-slate-800 text-slate-300";
    }
  };

  const getContentRatingClass = (rating: string) => {
    switch (rating) {
      case "Excellent": return "text-emerald-400 bg-emerald-950/40 border-emerald-500/20";
      case "Good": return "text-blue-400 bg-blue-950/40 border-blue-500/20";
      case "Needs Improvement": return "text-amber-400 bg-amber-950/40 border-amber-500/20";
      default: return "text-red-400 bg-red-950/40 border-red-500/20";
    }
  };

  const analyzePracticeAnswer = async () => {
    if (!selectedQuestion || !userAnswer.trim() || isAnalyzing) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    setIsAnalyzing(true);

    try {
      const response = await fetch("/api/practice/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: selectedQuestion.question,
          answer: userAnswer.trim()
        })
      });

      const report = await response.json();

      if (response.ok) {
        setCurrentFeedback(report);
        onSaveAttempt(selectedQuestion.id, userAnswer.trim(), report);
      } else {
        throw new Error(report.error || "Failed to retrieve feedback.");
      }
    } catch (err: any) {
      alert("Error analyzing answer: " + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div id="practice-deck-container" className="space-y-6">
      <AnimatePresence mode="wait">
        {!selectedQuestion ? (
          /* DECK LIST VIEW */
          <motion.div 
            key="list" 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-white flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-indigo-400" /> Topic Question Deck
                </h1>
                <p className="text-xs text-slate-400">Select specific compliance topics to practice individual answers and receive micro evaluations.</p>
              </div>

              {/* Categories filters */}
              <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
                {(["all", "background", "academic", "financial", "career"] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-all ${
                      selectedCategory === cat 
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" 
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Questions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredQuestions.map((q) => {
                const CategoryIcon = getCategoryIcon(q.category);
                const hasPracticed = !!attempts[q.id];
                const attemptData = attempts[q.id];

                return (
                  <div
                    key={q.id}
                    onClick={() => selectQuestionCard(q)}
                    className="p-5 rounded-xl bg-slate-900 border border-slate-800/80 hover:bg-slate-850 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4 cursor-pointer"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono border ${getCategoryBadgeClass(q.category)} uppercase`}>
                          {q.category}
                        </span>
                        {hasPracticed && attemptData?.feedback && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded">
                            <CheckCircle2 className="w-3 h-3" /> Practice Score: {attemptData.feedback.score}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-white line-clamp-2 leading-relaxed">
                        {q.question}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 font-sans">
                        {q.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[11px] font-mono text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <CategoryIcon className="w-3.5 h-3.5 text-slate-400" />
                        Explore Expected Content
                      </span>
                      <span className="text-indigo-400 flex items-center gap-0.5 hover:text-indigo-300">
                        Practice <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          /* ACTIVE QUESTION DRILL */
          <motion.div 
            key="drill"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left Column: Input Field */}
            <div className="lg:col-span-6 space-y-4">
              <button
                onClick={() => setSelectedQuestion(null)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Question Deck
              </button>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-mono border ${getCategoryBadgeClass(selectedQuestion.category)} uppercase`}>
                  {selectedQuestion.category} domain
                </span>

                <div className="space-y-1">
                  <h2 className="text-base font-bold text-white leading-relaxed">
                    {selectedQuestion.question}
                  </h2>
                  <p className="text-xs text-slate-400 font-sans">
                    {selectedQuestion.description}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Your Statement Practice</span>
                    {isListening && <span className="text-emerald-400 text-[10px] font-mono animate-pulse uppercase">Dictating...</span>}
                  </div>
                  
                  <div className="relative">
                    <textarea
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder={isListening ? "Listening... Speak naturally. Tap microphone to pause transcript." : "Speak or type your answer details..."}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-200 text-xs sm:text-sm focus:outline-none focus:border-indigo-500/80 min-h-[9rem] resize-none"
                    />

                    {/* Speech control overlay */}
                    <button
                      onClick={toggleListening}
                      className={`absolute right-3 bottom-3 p-3.5 rounded-lg border cursor-pointer transition-all ${
                        isListening 
                          ? "bg-red-600 border-red-500 text-white animate-pulse" 
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                      title="Microphone Dictation"
                    >
                      {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={analyzePracticeAnswer}
                    disabled={!userAnswer.trim() || isAnalyzing}
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-lg text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {isAnalyzing ? (
                      <>
                        Analyzing Statement <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      </>
                    ) : (
                      <>
                        Analyze Answer <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: AI Critique and Model Answer */}
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait">
                {isAnalyzing ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full min-h-[20rem] flex flex-col items-center justify-center p-8 bg-slate-950 border border-slate-900 rounded-2xl space-y-4 text-center"
                  >
                    <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                    <div className="space-y-1">
                      <span className="text-xs font-mono text-slate-400 block uppercase">Reviewing Phrasing Patterns</span>
                      <span className="text-[10px] font-mono text-slate-600">Checking vocabulary, logical clarity, and key requirements.</span>
                    </div>
                  </motion.div>
                ) : currentFeedback ? (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5"
                  >
                    {/* Header Score Card */}
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                          <Award className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-mono text-slate-400 uppercase">Analysis Outcome</span>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-white">Score: {currentFeedback.score}/100</span>
                          </div>
                        </div>
                      </div>
                      
                      <span className={`px-2.5 py-1 text-xs font-bold border rounded-lg uppercase ${getContentRatingClass(currentFeedback.contentRating)}`}>
                        {currentFeedback.contentRating}
                      </span>
                    </div>

                    {/* Grammar Check segment */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Grammar Verification</span>
                      {currentFeedback.grammarPassed ? (
                        <div className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl flex items-start gap-2.5 text-xs text-emerald-300">
                          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>Solid Grammar. No critical compliance flaws detected in your communication.</span>
                        </div>
                      ) : (
                        <div className="p-3.5 bg-red-500/5 border border-red-500/15 rounded-xl space-y-2.5 text-xs">
                          <div className="flex items-start gap-2 text-red-400">
                            <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                            <span className="font-semibold">Minor phrasing corrections identified:</span>
                          </div>
                          <ul className="list-disc pl-5 space-y-1 text-slate-300 text-[11px]">
                            {currentFeedback.grammarIssues.map((issue, idx) => (
                              <li key={idx}>{issue}</li>
                            ))}
                          </ul>
                          <div className="pt-2 border-t border-red-500/10">
                            <span className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Grammar Polished Alternative</span>
                            <p className="text-slate-200 italic font-sans">"{currentFeedback.grammarCorrection}"</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Advisory Tips */}
                    <div className="space-y-2 bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider block flex items-center gap-1 font-bold">
                        <Sparkles className="w-3.5 h-3.5" /> Visa Compliance Advisory Tips
                      </span>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-300 font-sans">
                        {currentFeedback.tips.map((tip, idx) => (
                          <li key={idx} className="leading-relaxed">{tip}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Standard Model Answer */}
                    <div className="space-y-2 pt-3 border-t border-slate-800">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">High-Scoring Model Answer Template</span>
                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                        <p className="text-xs text-slate-300 italic font-sans leading-relaxed">
                          "{currentFeedback.modelAnswer}"
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full min-h-[22rem] flex flex-col items-center justify-center p-8 bg-slate-950 border border-slate-900 rounded-2xl text-center space-y-3">
                    <BookOpen className="w-12 h-12 text-slate-700" />
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-400">Ready for Practice Analysis</h3>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        Type or record your answer statement on the left and click "Analyze Answer" to unlock deep professional evaluation.
                      </p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
