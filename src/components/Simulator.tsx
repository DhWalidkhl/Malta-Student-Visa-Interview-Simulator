import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  Square, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Settings, 
  Send, 
  ChevronRight, 
  AlertTriangle, 
  Loader2, 
  User, 
  ShieldAlert, 
  Info, 
  HelpCircle,
  Sparkles,
  Award,
  RefreshCw
} from "lucide-react";
import { ChatMessage, InterviewSession, InterviewEvaluation } from "../types";

// Supported speech synthesis voices
interface VoiceOption {
  name: string;
  lang: string;
}

interface SimulatorProps {
  onEvaluationComplete: (session: InterviewSession, evaluation: InterviewEvaluation) => void;
  onExit: () => void;
}

type Step = "setup" | "interview" | "evaluating";

export default function Simulator({ onEvaluationComplete, onExit }: SimulatorProps) {
  // Simulator configuration states
  const [step, setStep] = useState<Step>("setup");
  const [personality, setPersonality] = useState<"strict" | "neutral" | "challenging">("neutral");
  const [type, setType] = useState<"quick" | "full">("quick");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const [availableVoices, setAvailableVoices] = useState<VoiceOption[]>([]);

  // Interview state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [officerSpeaking, setOfficerSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);

  // Recognition / Synthesis instances
  const recognitionRef = useRef<any>(null);
  const speechRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Speech Synthesis Voices
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        const englishVoices = voices
          .filter(v => v.lang.startsWith("en"))
          .map(v => ({ name: v.name, lang: v.lang }));
        setAvailableVoices(englishVoices);
        
        // Select a default English voice (preferably a natural sounding one)
        const googleVoice = englishVoices.find(v => v.name.includes("Google"));
        const defaultVoice = googleVoice || englishVoices[0];
        if (defaultVoice && !selectedVoice) {
          setSelectedVoice(defaultVoice.name);
        }
      };

      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Initialize Speech Recognition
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
            setCurrentInput(prev => {
              // Append to current input elegantly
              const trimmed = prev.trim();
              return trimmed ? `${trimmed} ${finalTranscript.trim()}` : finalTranscript.trim();
            });
          }
        };

        rec.onerror = (err: any) => {
          console.error("Speech Recognition Error:", err);
          setIsListening(false);
        };

        rec.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = rec;
      }
    }

    return () => {
      // Cancel speech on unmount
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking, officerSpeaking]);

  // Handle officer speaking trigger (TTS)
  const speakText = (text: string) => {
    if (!voiceEnabled || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    setOfficerSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.name === selectedVoice);
    if (voice) {
      utterance.voice = voice;
    }
    utterance.rate = speechRate;

    utterance.onend = () => {
      setOfficerSpeaking(false);
    };

    utterance.onerror = (err) => {
      console.error("Speech synthesis error", err);
      setOfficerSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  // Toggle speech recognition
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech Recognition is not supported or permitted in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      // Cancel synthesis if any before listening
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setOfficerSpeaking(false);
      }
      setCurrentInput("");
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Failed to start speech recognition", err);
      }
    }
  };

  // Start the actual interview simulation
  const startSimulation = async () => {
    setStep("interview");
    setIsThinking(true);
    setMessages([]);
    setQuestionCount(1);

    const initialGreeting = "Good morning. Please state your name and introduce yourself, then explain your primary purpose for traveling to Malta.";
    
    // Create first chat message from Officer
    const welcomeMsg: ChatMessage = {
      id: "initial-msg",
      role: "officer",
      text: initialGreeting,
      timestamp: new Date().toISOString()
    };

    setMessages([welcomeMsg]);
    setIsThinking(false);

    // Speak the greeting
    setTimeout(() => {
      speakText(initialGreeting);
    }, 500);
  };

  // Submit applicant's answer
  const submitAnswer = async () => {
    if (!currentInput.trim() || isThinking || officerSpeaking) return;

    // If currently listening, stop it
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    const answerText = currentInput.trim();
    setCurrentInput("");

    // Create the message object
    const newMsg: ChatMessage = {
      id: `applicant-msg-${Date.now()}`,
      role: "applicant",
      text: answerText,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    setIsThinking(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          personality,
          type
        })
      });

      const data = await response.json();

      if (response.ok) {
        const replyText = data.reply;

        // Check if visa officer ended the interview
        if (replyText.toLowerCase().includes("interview is now complete") || questionCount >= (type === "quick" ? 5 : 15)) {
          // Trigger evaluation
          evaluateInterview(updatedMessages);
        } else {
          // Increment questions count
          setQuestionCount(prev => prev + 1);
          
          const officerMsg: ChatMessage = {
            id: `officer-msg-${Date.now()}`,
            role: "officer",
            text: replyText,
            timestamp: new Date().toISOString()
          };

          setMessages(prev => [...prev, officerMsg]);
          setIsThinking(false);
          speakText(replyText);
        }
      } else {
        throw new Error(data.error || "An error occurred with the virtual Visa Officer.");
      }
    } catch (err: any) {
      console.error(err);
      setIsThinking(false);
      // Fallback message to prevent blockage
      const errorMsg: ChatMessage = {
        id: `officer-err-${Date.now()}`,
        role: "officer",
        text: "My apologies, there was a technical interference. Could you please repeat your last answer, or explain who is sponsoring your tuition?",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
      speakText(errorMsg.text);
    }
  };

  // Emergency complete or auto-complete evaluation trigger
  const triggerEarlyCompletion = () => {
    if (messages.length < 2) {
      alert("Please engage with the Visa Officer for at least one question before completing.");
      return;
    }
    
    if (window.confirm("Are you sure you want to complete the interview early? The visa supervisor will evaluate you based only on your responses so far.")) {
      evaluateInterview(messages);
    }
  };

  // Run the full analytical evaluation
  const evaluateInterview = async (conversation: ChatMessage[]) => {
    setStep("evaluating");
    setIsThinking(true);
    
    // Silence any speech synthesis
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setOfficerSpeaking(false);
    }

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation })
      });

      const report = await response.json();

      if (response.ok) {
        // Construct the session object
        const session: InterviewSession = {
          id: `session-${Date.now()}`,
          date: new Date().toISOString(),
          type,
          personality,
          messages: conversation,
          evaluation: report
        };

        // Complete callback
        onEvaluationComplete(session, report);
      } else {
        throw new Error(report.error || "Failed to compile evaluations.");
      }
    } catch (err: any) {
      alert("Error compiling evaluation report: " + err.message);
      setStep("interview");
      setIsThinking(false);
    }
  };

  return (
    <div id="simulator-container" className="max-w-4xl mx-auto">
      {/* 1. SETUP PANEL */}
      {step === "setup" && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-8"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Chamber Configuration</h1>
              <p className="text-xs text-slate-400">Configure your Malta Visa interview setting and advisor traits.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Vibe / Personality Selector */}
            <div className="space-y-3">
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                Visa Officer Persona
              </label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => setPersonality("neutral")}
                  className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
                    personality === "neutral" 
                      ? "bg-slate-800 border-indigo-500/80 text-white shadow-md shadow-indigo-500/5" 
                      : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span className="block text-sm font-bold text-white">Neutral & Standard</span>
                  <span className="block text-xs text-slate-400 mt-1">Balanced, formal, realistic. Ideal for standard practices.</span>
                </button>
                <button
                  onClick={() => setPersonality("strict")}
                  className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
                    personality === "strict" 
                      ? "bg-slate-800 border-red-500/80 text-white shadow-md shadow-red-500/5" 
                      : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span className="block text-sm font-bold text-white">Strict & Skeptical</span>
                  <span className="block text-xs text-slate-400 mt-1">Skeptical of finances, high grilling on returning home. Challenging.</span>
                </button>
                <button
                  onClick={() => setPersonality("challenging")}
                  className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
                    personality === "challenging" 
                      ? "bg-slate-800 border-purple-500/80 text-white shadow-md shadow-purple-500/5" 
                      : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span className="block text-sm font-bold text-white">Fast-paced Drill</span>
                  <span className="block text-xs text-slate-400 mt-1">Probes complex topics, cuts off standard answers quickly. Fast paced.</span>
                </button>
              </div>
            </div>

            {/* Length and Voice Configuration */}
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                  Interview Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setType("quick")}
                    className={`py-3 px-4 rounded-xl text-center border font-semibold text-xs transition-all cursor-pointer ${
                      type === "quick" 
                        ? "bg-indigo-600 border-indigo-500 text-white" 
                        : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    Quick Drill (5 Questions)
                  </button>
                  <button
                    onClick={() => setType("full")}
                    className={`py-3 px-4 rounded-xl text-center border font-semibold text-xs transition-all cursor-pointer ${
                      type === "full" 
                        ? "bg-indigo-600 border-indigo-500 text-white" 
                        : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    Full Mock (15+ Questions)
                  </button>
                </div>
              </div>

              {/* TTS Controls */}
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {voiceEnabled ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
                    <span className="text-xs font-semibold text-white">Voice Output (TTS)</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={voiceEnabled}
                    onChange={(e) => setVoiceEnabled(e.target.checked)}
                    className="rounded text-indigo-600 bg-slate-800 border-slate-700 focus:ring-indigo-500 w-4 h-4"
                  />
                </div>

                {voiceEnabled && (
                  <div className="space-y-3 pt-2 border-t border-slate-800/60">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-mono text-slate-500 uppercase">Select Voice Accent</label>
                      <select
                        value={selectedVoice}
                        onChange={(e) => setSelectedVoice(e.target.value)}
                        className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        {availableVoices.length > 0 ? (
                          availableVoices.map((v, i) => (
                            <option key={i} value={v.name}>
                              {v.name.replace("Microsoft", "").replace("Google", "").trim()} ({v.lang})
                            </option>
                          ))
                        ) : (
                          <option>Default System Voice</option>
                        )}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                        <span>Speaking Speed</span>
                        <span>{speechRate}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.7"
                        max="1.2"
                        step="0.05"
                        value={speechRate}
                        onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                        className="w-full accent-indigo-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Guidelines info */}
          <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 flex gap-3 text-xs text-indigo-300 leading-relaxed">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-indigo-400" />
            <div>
              <span className="font-bold block mb-1">Before Entering the Chamber:</span>
              Allow microphone access when prompted to practice using your voice! When answering, speak clearly, elaborate on your sponsors' income and exact course modules, and state a solid plan to return to your home country.
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-slate-800">
            <button
              onClick={onExit}
              className="px-6 py-2.5 text-sm font-semibold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={startSimulation}
              className="px-8 py-2.5 bg-indigo-600 hover:bg-indigo-500 transition-all rounded-xl text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 cursor-pointer"
            >
              Enter Chamber
            </button>
          </div>
        </motion.div>
      )}

      {/* 2. INTERVIEW CHAMBER (LIVE) */}
      {step === "interview" && (
        <div id="interview-chamber-view" className="space-y-6">
          {/* Header Dashboard HUD */}
          <div className="flex justify-between items-center px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Visa Interview Chamber 
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-500">
                Category Progress: <strong className="text-white">{questionCount} {type === "quick" ? "/ 5" : ""}</strong>
              </span>
              <button
                onClick={triggerEarlyCompletion}
                className="text-xs font-mono text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded px-2.5 py-1 hover:bg-amber-400/20 transition-all cursor-pointer"
              >
                Wrap Up & Evaluate
              </button>
            </div>
          </div>

          {/* Visa Desk Frame */}
          <div className="relative aspect-video w-full rounded-2xl bg-gradient-to-b from-slate-950 to-slate-900 border border-slate-800 overflow-hidden flex flex-col justify-between p-6">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-950/15 via-transparent to-transparent pointer-events-none" />
            
            {/* Grid background to give the glass Partition look */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

            {/* Officer Terminal Top Badge */}
            <div className="flex justify-between items-start z-10">
              <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded px-2.5 py-1 text-[10px] font-mono text-slate-400">
                <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
                <span>OFFICIAL EMBASSY LOG: MALTA VISA CHAMBER</span>
              </div>
              <div className="text-[10px] font-mono text-slate-500 text-right">
                <div>DATE: {new Date().toLocaleDateString()}</div>
                <div>SECURE CONNECTION // EX_VT</div>
              </div>
            </div>

            {/* Center Animated State (Soundwave & Visualizer) */}
            <div className="flex flex-col items-center justify-center my-auto space-y-4 z-10">
              {/* Officer silhouette / avatar card */}
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-indigo-500/20 flex items-center justify-center overflow-hidden">
                  <User className="w-10 h-10 text-slate-500" />
                </div>
                {/* Visual state rings */}
                <AnimatePresence>
                  {officerSpeaking && (
                    <motion.div 
                      className="absolute inset-0 rounded-full border border-indigo-500/50"
                      initial={{ scale: 1, opacity: 1 }}
                      animate={{ scale: 1.5, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                  {isListening && (
                    <motion.div 
                      className="absolute inset-0 rounded-full border border-emerald-500/50"
                      initial={{ scale: 1, opacity: 1 }}
                      animate={{ scale: 1.5, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  )}
                </AnimatePresence>
              </div>

              {/* Live sound waveform feedback */}
              <div className="h-10 flex items-center gap-1.5 justify-center">
                {officerSpeaking ? (
                  // TTS Waves
                  Array.from({ length: 9 }).map((_, i) => {
                    const delay = [0.1, 0.4, 0.2, 0.5, 0.3, 0.6, 0.1, 0.4, 0.2][i];
                    return (
                      <motion.div 
                        key={i}
                        className="w-1 h-6 bg-indigo-500 rounded-full"
                        animate={{ height: [8, 28, 8] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay }}
                      />
                    );
                  })
                ) : isListening ? (
                  // Mic input active waves
                  Array.from({ length: 9 }).map((_, i) => {
                    const delay = [0.3, 0.1, 0.5, 0.2, 0.4, 0.1, 0.3, 0.5, 0.2][i];
                    return (
                      <motion.div 
                        key={i}
                        className="w-1 h-6 bg-emerald-500 rounded-full"
                        animate={{ height: [10, 32, 10] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay }}
                      />
                    );
                  })
                ) : isThinking ? (
                  // Loading pulsing wave
                  <div className="flex items-center gap-1">
                    <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                    <span className="text-xs font-mono text-slate-500 tracking-wider">Evaluating answer context...</span>
                  </div>
                ) : (
                  // Standing voice lines
                  Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="w-1 h-2 bg-slate-800 rounded-full" />
                  ))
                )}
              </div>

              {/* Human-readable State subtitle */}
              <div className="text-xs font-mono text-center">
                {officerSpeaking && <span className="text-indigo-400 uppercase tracking-widest font-bold">Officer Speaking...</span>}
                {isListening && <span className="text-emerald-400 uppercase tracking-widest font-bold animate-pulse">Your Turn (Listening)</span>}
                {isThinking && <span className="text-indigo-300 uppercase tracking-widest font-bold">Officer Analyzing...</span>}
                {!officerSpeaking && !isListening && !isThinking && (
                  <span className="text-slate-500 uppercase tracking-wider">Ready for your statement</span>
                )}
              </div>
            </div>

            {/* Officer Speech Text Display */}
            <div className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 min-h-[5rem] z-10">
              <div className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <span>Visa Compliance Officer</span>
                {voiceEnabled && (
                  <button 
                    onClick={() => speakText(messages[messages.length - 1]?.text || "")}
                    className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-white"
                    title="Repeat speech"
                  >
                    <Volume2 className="w-3 h-3" />
                  </button>
                )}
              </div>
              <p className="text-slate-200 text-sm leading-relaxed font-sans">
                {isThinking && messages[messages.length - 1]?.role === "applicant" 
                  ? "Writing transcript... Please wait." 
                  : messages.filter(m => m.role === "officer").slice(-1)[0]?.text || "Initializing..."
                }
              </p>
            </div>
          </div>

          {/* Transcript Feed Log (Scroller of context) */}
          <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-4 max-h-[12rem] overflow-y-auto space-y-3">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block border-b border-slate-900 pb-1">Interview Transcript Log</span>
            {messages.map((m, idx) => (
              <div key={m.id} className="text-xs space-y-1">
                <span className={`font-mono font-bold uppercase tracking-wide text-[10px] ${m.role === "officer" ? "text-indigo-400" : "text-emerald-400"}`}>
                  {m.role === "officer" ? "Visa Officer:" : "Applicant:"}
                </span>
                <p className="text-slate-300 font-sans pl-2 leading-relaxed">{m.text}</p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Interactive Input HUD */}
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-4">
            <div className="flex gap-2 items-center">
              {/* Mic Active indicator or regular typing text area */}
              <textarea
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder={isListening ? "Listening... Speak now and see transcript appear. Tap Mic to stop." : "Enter your answer details or click Mic to dictate..."}
                disabled={isThinking || officerSpeaking}
                className="flex-grow bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 text-sm focus:outline-none focus:border-indigo-500/80 min-h-[4rem] resize-none"
              />

              {/* Dictation Button */}
              <button
                type="button"
                onClick={toggleListening}
                disabled={isThinking || officerSpeaking}
                className={`p-5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                  isListening 
                    ? "bg-red-600 border-red-500 text-white animate-pulse" 
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                }`}
                title={isListening ? "Stop listening" : "Dictate answer via Microphone"}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            </div>

            {/* Controls Bar */}
            <div className="flex justify-between items-center pt-2 border-t border-slate-800/60">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
                <HelpCircle className="w-4 h-4 text-indigo-500" />
                <span>Tip: Fully detail your response. Do not say single sentences.</span>
              </div>
              
              <button
                onClick={submitAnswer}
                disabled={!currentInput.trim() || isThinking || officerSpeaking}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 transition-all rounded-lg text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                Submit Statement <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. EVALUATING LOADING SCREEN */}
      {step === "evaluating" && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl flex flex-col items-center justify-center space-y-6 my-12"
        >
          <div className="relative">
            <Loader2 className="w-16 h-16 text-indigo-500 animate-spin" />
            <Sparkles className="w-6 h-6 text-indigo-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <div className="space-y-2 max-w-md">
            <h2 className="text-xl font-bold text-white tracking-tight">Embassy Board Reviewing Answers</h2>
            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              The visa board of directors is evaluating your statements for intention consistency, financial clarity, English grammatical precision, and general compliance. Please wait.
            </p>
          </div>
          <div className="pt-4 flex flex-col gap-2 max-w-sm w-full font-mono text-[10px] text-slate-500 text-left">
            <div className="flex justify-between border-b border-slate-800/60 py-1.5">
              <span>English Vocabulary analysis</span>
              <span className="text-emerald-400">COMPLETE</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/60 py-1.5">
              <span>Statement logical consistency matching</span>
              <span className="text-emerald-400">COMPLETE</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/60 py-1.5">
              <span>Financial support capability logic</span>
              <span className="text-indigo-400 animate-pulse">ANALYZING...</span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
