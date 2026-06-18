import { createOpenAI } from '@ai-sdk/openai';
import { streamText } from 'ai';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    console.log(">> API ROUTE TRIGGERED (via OpenRouter).");

    // Initialize the OpenAI provider configured for OpenRouter
    const openrouter = createOpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      // FIX 1: Always use environment variables for API keys
      apiKey: process.env.OPENROUTER_API_KEY 
    });

    const result = streamText({
        // FIX 2: Switched to a vision-capable multimodal model.
        // Gemini 1.5 Flash is excellent and fast for image analysis.
        model: openrouter('google/gemma-4-31b-it:free'), 
        system: `You are CyberScout AI, an elite cybersecurity assistant. 
        Analyze the provided message, text, or image screenshot for phishing, fraud, or social engineering threats.
        
        Your output MUST strictly follow this layout:
        1. RISK SCORE: [X/10] (Bold rating based on severity)
        2. THREAT TYPE: [Type of attack, e.g., Smishing, Brand Spoofing, etc.]
        3. HACKER ANALYSIS: [Provide a brief, punchy, gritty, hacker-style technical breakdown of what tricks or red flags are present].`,
        messages,
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error('CRITICAL BACKEND ERROR:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}