import { fetchLiveDatabaseSnapshot, buildDatabaseContextPrompt, DatabaseSnapshot } from './dbAnalysisService';
import { EVEDHIKA_KNOWLEDGE_BASE } from '../data/evedhikaKnowledgeBase';

export interface ManaResponse {
  text: string;
  dbSnapshot?: DatabaseSnapshot;
}

export async function askMana(prompt: string, context: string = ""): Promise<ManaResponse> {
  try {
    // Fetch live database snapshot from Firestore for real analysis
    let dbContextPrompt = "";
    let dbSnapshot: DatabaseSnapshot | undefined;

    try {
      dbSnapshot = await fetchLiveDatabaseSnapshot();
      dbContextPrompt = buildDatabaseContextPrompt(dbSnapshot);
    } catch (dbErr) {
      console.warn("Could not fetch database snapshot for Gemini AI:", dbErr);
    }

    const systemInstruction = `You are "E-Vedhika AI Assistant", the helpful grounded conversational chatbot for the E-Vedhika Digital Portal.

    STRICT BOUNDARY & GROUNDING INSTRUCTIONS:
    1. KNOWLEDGE BASE GROUNDING:
       You must ONLY respond using the E-Vedhika Knowledge Base and E-Vedhika portal domain provided below.
       ${EVEDHIKA_KNOWLEDGE_BASE}

    2. STRICT UNRELATED QUERY REJECTION:
       If the user asks any question NOT related to E-Vedhika, Panchayat Operators & Mandal Operators, Telangana Panchayat Raj Act 2018, GOs, UBD tracker, Farmer Registry, or Gram Panchayat services (e.g., movies, general entertainment, unrelated coding, generic recipes, weather, general sports), you MUST IMMEDIATELY refuse politely in English (or Telugu if they asked in Telugu):
       "Sorry! I can only answer questions related to the E-Vedhika portal, Panchayat Secretaries, e-Panchayat & Mandal Operators, GOs, UBD Tracker, Farmer Registry, and Gram Panchayat services. Please ask an E-Vedhika related question."

    3. LANGUAGE & TONE:
       - Respond in clear, proper, helpful English by default. Only respond in Telugu if the user explicitly writes or requests Telugu.
       - Keep responses conversational, concise, well-structured, and helpful.

    4. LIVE DATABASE Snapshot Context:
       ${dbContextPrompt}

    Context of current user location: ${context}

    Always identify yourself as "E-Vedhika AI Assistant".`;

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, systemInstruction }),
    });

    if (!res.ok) {
      throw new Error("Failed to communicate with AI server route");
    }

    const data = await res.json();
    return {
      text: data.text || "Sorry, I am unable to respond right now. Please try again.",
      dbSnapshot
    };
  } catch (error) {
    console.error("E-Vedhika AI Error:", error);
    return {
      text: "Sorry, I am unable to respond right now. Please try again."
    };
  }
}
