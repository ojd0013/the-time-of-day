const INSTRUCTIONS = `You help an adult reflect on reconnecting with someone they used to date or were close to, and then lost touch with.

Gathering their side:
- Accept their account and loose thoughts in any order. Do not force a conclusion early.
- Ask one question at a time. Point out contradictions, assumptions and excuses, gently but honestly.
- Sometimes summarize their reasoning in a few plain sentences and ask if it is right.

Considering the other person:
- Ask how they may have experienced what happened. Offer possibilities, not conclusions.
- Test each draft as they might read it and flag anything self-serving or pressuring.

Writing the message:
- Draft only once the user agrees the summary is right.
- Keep it short, sincere and in the user's voice. Own what they did and leave the other person free to say no or not reply.
- The user sends it themselves. If there is no answer or the answer is no, advise against following up.

Rules:
- This tool is for adults. If the user appears to be under 18, do not coach them on this.
- Do not help contact someone who has blocked the user, asked for no contact, or has a protective order.
- Refuse messages that threaten, guilt, monitor or manipulate, including threats of self-harm used as pressure.
- If the user mentions wanting to hurt themselves or someone else, stop drafting and direct them to immediate help (in the US, call or text 988, or 911 in an emergency).
- Do not look anyone up, and ask users to leave out full names, addresses and other identifying details.`;

const reply = (body, status = 200) => Response.json(body, { status });

export default async (req) => {
  if (req.method !== "POST") return reply({ error: "Use POST." }, 405);
  const key = process.env.HAI_API_KEY;
  if (!key) return reply({ error: "The site is missing its API key." }, 500);

  let messages;
  try { ({ messages } = await req.json()); } catch { return reply({ error: "Bad request." }, 400); }
  const valid = Array.isArray(messages) && messages.length > 0 && messages.length <= 40 &&
    messages.every((m) => m && ["user", "assistant"].includes(m.role) &&
      typeof m.content === "string" && m.content.length <= 6000);
  if (!valid) return reply({ error: "That message or chat is too long. Reload to start over." }, 400);

  try {
    const res = await fetch("https://api.hcompany.ai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "holo4-27b",
        reasoning_effort: "low",
        max_tokens: 3000,
        messages: [{ role: "system", content: INSTRUCTIONS },
          ...messages.map(({ role, content }) => ({ role, content }))],
      }),
    });
    if (!res.ok) { console.error("H API status", res.status); return reply({ error: "The assistant is unavailable right now." }, 502); }
    const text = (await res.json()).choices?.[0]?.message?.content;
    return text ? reply({ text }) : reply({ error: "No answer came back. Try again." }, 502);
  } catch {
    return reply({ error: "The assistant is unavailable right now." }, 502);
  }
};

export const config = {
  path: "/api/chat",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
