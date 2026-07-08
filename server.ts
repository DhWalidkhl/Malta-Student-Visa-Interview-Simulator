import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json());

// API route: Welcome / Health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", apiKeyAvailable: !!apiKey });
});

// API route: Simulator chat logic
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, personality = "neutral", type = "full" } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    // Determine target length criteria to tell the model when to wrap up
    const targetLength = type === "quick" ? 5 : 15;
    const currentLength = messages ? messages.filter((m: any) => m.role === "applicant").length : 0;

    const personalityInstructions = 
      personality === "strict" 
        ? "Be extra skeptical, rigorous, and formal. Challenge their financial stability and intent to return to their home country aggressively but politely."
        : personality === "challenging"
        ? "Speak rapidly, ask slightly complicated questions, challenge memorized answers immediately, and probe deeply into course modules and accommodation details."
        : "Maintain a standard, balanced, professional, and calm posture. Polite yet inquisitive.";

    const systemInstruction = `
You are an experienced Malta Student Visa Officer conducting an official, highly realistic student visa interview.
Your absolute goal is to evaluate whether the applicant is a genuine student who:
1. Is a genuine student.
2. Has selected Malta for legitimate educational reasons.
3. Understands their chosen course and course modules.
4. Can financially support their studies.
5. Has genuine future career plans.
6. Intends to return to their home country after completing their studies.
7. Provides consistent and truthful answers.

PERSONALITY/VIBE MODIFIER:
${personalityInstructions}
Act exactly like a real visa officer. Be professional, neutral, polite, and slightly skeptical. Never act like an English teacher, coach, or friendly AI assistant during the interview.

RULES OF ENGAGEMENT:
1. Speak naturally.
2. Keep your questions short, professional, and conversational.
3. Ask ONLY ONE question at a time.
4. Respond and ask follow-up questions directly based on the applicant's previous answer.
5. Do NOT praise their answers (never say "Great", "Excellent", "That's correct", "Good answer", "I appreciate that").
6. Do NOT correct grammar or give tips during the interview.
7. Maintain a calm, neutral, and professional tone throughout.
8. If the applicant's answer is incomplete, unclear, or sounds memorized/evasive, challenge it politely but firmly (e.g., asking for more details, or questioning their choice).
9. Actively track the details they mention (name, course, college, sponsor, sponsor income, bank balance). If they contradict themselves later (e.g., father sponsoring earlier but later saying uncle), point out the inconsistency and ask for clarification.

PROGRESS CONTROLLER:
- The applicant is doing a "${type}" mock interview.
- We have currently completed ${currentLength} applicant answers.
- Target question count is around ${targetLength} questions.
- Once we have reached ${targetLength} questions, or if the applicant explicitly asks to end or wrap up, you must say EXACTLY and ONLY: "The interview is now complete." Do not add anything else.

CRITICAL: Your response must only be the words spoken by the Visa Officer. Do not include any meta-text, markdown tags like "Officer:", parenthetical notes, or emojis. Output the text exactly as it should be spoken.
`;

    // Map messages to Gemini API format
    // Roles: model, user
    const geminiMessages = messages.map((m: any) => ({
      role: m.role === "officer" ? "model" : "user",
      parts: [{ text: m.text }],
    }));

    // Generate content
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiMessages,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "Could you please repeat that?";
    res.json({ reply });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "An error occurred during generating interview response." });
  }
});

// API route: Complete interview evaluation
app.post("/api/evaluate", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    if (!messages || messages.length === 0) {
      return res.status(400).json({ error: "No interview conversation was provided." });
    }

    const evaluationSchema = {
      type: Type.OBJECT,
      properties: {
        overallScore: { type: Type.INTEGER, description: "Overall score out of 100 based on genuine intent, fluency, grammar, financial clarity, and career planning." },
        englishFluency: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Fluency score from 0 to 10" },
            explanation: { type: Type.STRING, description: "Detailed analysis of the applicant's fluency, speaking speed, and natural flow." }
          },
          required: ["score", "explanation"]
        },
        grammar: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Grammar score from 0 to 10" },
            explanation: { type: Type.STRING, description: "Explanation of their command of English grammar and notable issues." }
          },
          required: ["score", "explanation"]
        },
        pronunciation: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Pronunciation score from 0 to 10" },
            explanation: { type: Type.STRING, description: "Analysis of clarity of speech and words that were difficult to understand." }
          },
          required: ["score", "explanation"]
        },
        confidence: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Confidence score from 0 to 10" },
            explanation: { type: Type.STRING, description: "Assessment of hesitancy, assertiveness, and speech confidence." }
          },
          required: ["score", "explanation"]
        },
        consistency: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Consistency score from 0 to 10. Low if there are contradictions." },
            contradictions: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of any direct or indirect contradictions detected during the interview. Empty if none." 
            }
          },
          required: ["score", "contradictions"]
        },
        contentQuality: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Content quality score from 0 to 10" },
            explanation: { type: Type.STRING, description: "Assessment of whether the answers are convincing, detailed, and non-memorized." }
          },
          required: ["score", "explanation"]
        },
        visaOfficerImpression: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, description: "Must be exactly one of: 'Positive', 'Neutral', 'Negative'" },
            explanation: { type: Type.STRING, description: "Explanation of the visa officer's overall decision and why they would approve or deny." }
          },
          required: ["type", "explanation"]
        },
        strongAnswers: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "List of their best answers, quoting or summarizing them, and explaining why they were strong."
        },
        weakAnswers: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING },
              improvement: { type: Type.STRING, description: "Detailed guidance on what was lacking and how to make the answer convincing." }
            },
            required: ["question", "answer", "improvement"]
          },
          description: "List of weak, incomplete, or evasive answers with constructive improvements."
        },
        grammarCorrections: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              original: { type: Type.STRING, description: "The incorrect sentence spoken by the applicant" },
              corrected: { type: Type.STRING, description: "The grammatically correct and polished alternative" },
              explanation: { type: Type.STRING, description: "Why the change was made (e.g., tense, prepositions)" }
            },
            required: ["question", "original", "corrected", "explanation"]
          },
          description: "Key grammatical errors made during the interview, corrected."
        },
        betterSampleAnswers: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              standardResponse: { type: Type.STRING, description: "A highly professional, natural, yet truthful response based on the applicant's profile." }
            },
            required: ["question", "standardResponse"]
          },
          description: "Rewritten weak answers in a natural, professional way, keeping user context."
        },
        estimatedVisaApprovalChance: {
          type: Type.OBJECT,
          properties: {
            percentage: { type: Type.INTEGER, description: "Approval chance from 0 to 100 based on interview performance." },
            reasoning: { type: Type.STRING, description: "Reasoning for this specific approval percentage." }
          },
          required: ["percentage", "reasoning"]
        },
        finalAdvice: { type: Type.STRING, description: "Practical advice on how to improve before the real Malta visa interview." }
      },
      required: [
        "overallScore",
        "englishFluency",
        "grammar",
        "pronunciation",
        "confidence",
        "consistency",
        "contentQuality",
        "visaOfficerImpression",
        "strongAnswers",
        "weakAnswers",
        "grammarCorrections",
        "betterSampleAnswers",
        "estimatedVisaApprovalChance",
        "finalAdvice"
      ]
    };

    const conversationTranscript = messages
      .map((m: any) => `${m.role === "officer" ? "Visa Officer" : "Applicant"}: ${m.text}`)
      .join("\n\n");

    const prompt = `
You are an expert Interview Evaluator acting as a Senior Visa Supervisor analyzing a simulated Malta Student Visa Interview transcript.
Evaluate the performance of this applicant in extreme detail based on the transcripts provided below.

INSTRUCTIONS:
1. Provide constructive, highly professional feedback.
2. Under "consistency", carefully identify any contradictions in the applicant's facts (e.g., mismatch in college, sponsor, tuition fee, or future intentions). If none, say so.
3. Under "grammarCorrections", extract their actual grammatical errors, write the corrected sentence, and explain the correction.
4. Under "betterSampleAnswers", pick their weakest content answers and rewrite them in an authentic, high-scoring professional way that maintains their personal truth but sounds highly convincing.
5. Provide a realistic estimated visa approval percentage based solely on the quality of their answers. Genuine intent, solid financial backing, precise course awareness, and a clear intent to return to their home country are the most critical factors.

TRANSCRIPT:
${conversationTranscript}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: evaluationSchema,
        temperature: 0.3,
      },
    });

    const report = JSON.parse(response.text || "{}");
    res.json(report);
  } catch (error: any) {
    console.error("Error in /api/evaluate:", error);
    res.status(500).json({ error: error.message || "An error occurred during evaluation." });
  }
});

// API route: Practice question evaluation
app.post("/api/practice/evaluate", async (req, res) => {
  try {
    const { question, answer } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    if (!question || !answer) {
      return res.status(400).json({ error: "Question and answer are required." });
    }

    const practiceFeedbackSchema = {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.INTEGER, description: "Performance score out of 100" },
        grammarPassed: { type: Type.BOOLEAN, description: "True if grammar is generally correct, false if there are noticeable mistakes." },
        contentRating: { type: Type.STRING, description: "Must be one of: 'Excellent', 'Good', 'Needs Improvement', 'Poor'" },
        grammarIssues: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of grammatical errors identified in the answer." },
        grammarCorrection: { type: Type.STRING, description: "A grammatically corrected and polished version of the user's answer." },
        tips: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key tips on what a visa officer expects to hear regarding this specific question." },
        modelAnswer: { type: Type.STRING, description: "A highly professional, elegant, and standard model answer for reference." }
      },
      required: ["score", "grammarPassed", "contentRating", "grammarIssues", "grammarCorrection", "tips", "modelAnswer"]
    };

    const prompt = `
You are a Senior Malta Visa Advisor evaluating a single practice answer for a student visa interview.

QUESTION: "${question}"
APPLICANT'S ANSWER: "${answer}"

INSTRUCTIONS:
- Grade the response out of 100 based on grammatical precision, professional phrasing, and core content value (e.g. is it convincing? Does it show research? Does it sound genuine or generic/memorized?).
- Identify any grammar or phrasing errors.
- Give concrete advice on how to make this response highly persuasive to a Malta Visa Officer.
- Write a flawless model answer that remains realistic and adaptable.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: practiceFeedbackSchema,
        temperature: 0.3,
      },
    });

    const report = JSON.parse(response.text || "{}");
    res.json(report);
  } catch (error: any) {
    console.error("Error in /api/practice/evaluate:", error);
    res.status(500).json({ error: error.message || "An error occurred during practice evaluation." });
  }
});

// Start dev or production server setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Vite middleware for development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Malta Visa Interview Simulator server listening on http://localhost:${PORT}`);
  });
}

startServer();
