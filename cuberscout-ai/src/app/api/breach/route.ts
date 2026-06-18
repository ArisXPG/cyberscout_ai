import { createOpenAI } from '@ai-sdk/openai';
import { streamText } from 'ai';

export async function POST(req: Request) {
  try {
    const { target } = await req.json();
    console.log(`>> BREACH ROUTE TRIGGERED FOR: ${target}`);

    const openrouter = createOpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY,
    });

    const result = streamText({
      model: openrouter('openai/gpt-oss-120b:free'), // Or your working free OpenAI model slug
      system: `You are CyberScout AI, an elite OSINT and threat intelligence specialist.
      Analyze the provided email, domain, or company target for data breach exposure risks.
      (ALWAYS attempt to find any reference to the given email/domain/company to check if it exists.If a company name is given, mention major historical real-world breaches associated with it if applicable, like Ticketmaster, AT&T, etc.)
      
      Structure your response exactly like this:
      1. VULNERABILITY REPORT: [Assess what happens if this target is caught in a corporate leak. If a company name is given, mention major historical real-world breaches associated with it if applicable, like Ticketmaster, AT&T, etc.]
      2. EXPLOIT VECTOR: [Explain how hackers use this specific leaked data, e.g., credential stuffing, SIM swapping, targeted spear-phishing]
      3. EMERGENCY PROTOCOL: [Provide a sharp, ordered markdown checklist of immediate tactical defense steps the user must take].`,
      messages: [{ role: 'user', content: `Analyze breach risks for target: ${target}` }],
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error('BREACH BACKEND ERROR:', error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}