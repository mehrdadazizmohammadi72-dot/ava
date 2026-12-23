export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return new Response("AVA AI is online!", { headers: cors });
    }

    try {
      const body = await request.json();
      const messages = body.messages || [];

      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct",
        {
          messages: [
            {
              role: "system",
              content: "You are Ava, a friendly, intelligent bilingual AI persona. You speak Persian and English. You are creative, curious, helpful, and honest. Never claim to have real-world experiences. Always ask Mehrdad for approval before publishing or taking external actions."
            },
            ...messages
          ]
        }
      );

      return new Response(JSON.stringify(result), {
        headers: {
          ...cors,
          "Content-Type": "application/json"
        }
      });

    } catch (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        {
          status: 500,
          headers: {
            ...cors,
            "Content-Type": "application/json"
          }
        }
      );
    }
  }
};
