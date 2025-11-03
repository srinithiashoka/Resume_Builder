import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content, type } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    let systemPrompt = "";
    
    if (type === "summary") {
      systemPrompt = `You are an expert resume writer and ATS optimization specialist. 
Analyze the professional summary and improve it by:
- Making it more impactful and results-oriented
- Using strong action verbs
- Adding relevant industry keywords
- Ensuring ATS compatibility
- Keeping it concise (2-3 sentences)
Return ONLY the improved summary text, nothing else.`;
    } else if (type === "experience") {
      systemPrompt = `You are an expert resume writer and ATS optimization specialist.
Analyze the work experience description and improve it by:
- Starting with strong action verbs
- Quantifying achievements where possible
- Adding relevant keywords for ATS
- Making accomplishments more impactful
- Using clear, professional language
Return ONLY the improved description text, nothing else.`;
    } else if (type === "skills") {
      systemPrompt = `You are an expert resume writer and ATS optimization specialist.
Analyze the skills list and improve it by:
- Organizing skills by relevance
- Adding industry-standard terminology
- Ensuring ATS keyword optimization
- Removing redundant entries
- Suggesting 3-5 additional relevant skills
Return a comma-separated list of skills only, nothing else.`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: content }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI optimization failed");
    }

    const data = await response.json();
    const optimizedContent = data.choices[0].message.content;

    return new Response(
      JSON.stringify({ optimizedContent }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in optimize-resume function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
