export interface ChatMessage {
  id: string;
  role: "officer" | "applicant";
  text: string;
  timestamp: string;
}

export interface InterviewSession {
  id: string;
  date: string;
  type: "quick" | "full";
  personality: "strict" | "neutral" | "challenging";
  messages: ChatMessage[];
  evaluation?: InterviewEvaluation;
}

export interface ScoreBreakdown {
  score: number; // 0-10
  explanation: string;
}

export interface ConsistencyReport {
  score: number;
  contradictions: string[];
}

export interface VisaOfficerImpression {
  type: "Positive" | "Neutral" | "Negative";
  explanation: string;
}

export interface WeakAnswerFeedback {
  question: string;
  answer: string;
  improvement: string;
}

export interface GrammarCorrection {
  question: string;
  original: string;
  corrected: string;
  explanation: string;
}

export interface BetterSampleAnswer {
  question: string;
  standardResponse: string;
}

export interface InterviewEvaluation {
  overallScore: number; // 0-100
  englishFluency: ScoreBreakdown;
  grammar: ScoreBreakdown;
  pronunciation: ScoreBreakdown;
  confidence: ScoreBreakdown;
  consistency: ConsistencyReport;
  contentQuality: ScoreBreakdown;
  visaOfficerImpression: VisaOfficerImpression;
  strongAnswers: string[];
  weakAnswers: WeakAnswerFeedback[];
  grammarCorrections: GrammarCorrection[];
  betterSampleAnswers: BetterSampleAnswer[];
  estimatedVisaApprovalChance: {
    percentage: number;
    reasoning: string;
  };
  finalAdvice: string;
}

export interface PracticeQuestion {
  id: string;
  category: "background" | "academic" | "financial" | "career";
  question: string;
  description: string;
}

export interface PracticeAttempt {
  id: string;
  questionId: string;
  answer: string;
  timestamp: string;
  feedback?: PracticeFeedback;
}

export interface PracticeFeedback {
  score: number; // 0-100
  grammarPassed: boolean;
  contentRating: "Excellent" | "Good" | "Needs Improvement" | "Poor";
  grammarIssues: string[];
  grammarCorrection: string;
  tips: string[];
  modelAnswer: string;
}

export interface PrepProgress {
  practicedQuestions: Record<string, boolean>; // questionId -> practiced
  interviewCount: number;
  averageInterviewScore: number;
  readinessScore: number;
  categoryProgress: Record<string, number>; // category -> percentage completed
  strengths: string[];
  weaknesses: string[];
}
