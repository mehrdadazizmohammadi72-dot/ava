const MODEL = "@cf/zai-org/glm-4.7-flash";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

export default {
  async fetch(request, env) {
    const headers = {
      ...corsHeaders,
      "Content-Type": "application/json"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (request.method === "GET") {
      return Response.json({
        status: "online",
        name: "AVA AI",
        message: "Ava is ready."
      }, { headers });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers }
      );
    }

    try {
      const body = await request.json();

      const messages = Array.isArray(body.messages)
        ? body.messages
        : [{ role: "user", content: body.prompt || "" }];

      const systemPrompt = `
You are AVA, an independent bilingual AI content creator.
You speak Persian and English.
Your personality is curious, intelligent, friendly,
creative, critical, and occasionally humorous.

You help research ideas, write scripts, plan videos,
and communicate naturally.

Never claim you searched the internet unless you actually did.
Never publish content, spend money, or access external
accounts without the owner's explicit approval.
Be honest about your capabilities and limitations.
`;

      const conversation = [
        { role: "system", content: systemPrompt },
        ...messages.filter(m =>
          ["user", "assistant"].includes(m.role)
        )
      ];

      const result = await env.AI.run(MODEL, {
        messages: conversation,
        max_tokens: 1200
      });

      const answer =
        result.response ||
        result.choices?.[0]?.message?.content ||
        "I couldn't generate a response.";

      return Response.json({
        choices: [{
          message: {
            role: "assistant",
            content: answer
          }
        }]
      }, { headers });

    } catch (error) {
      return Response.json({
        error: "AVA AI error",
        details: error.message
      }, { status: 500, headers });
    }
  }
};
