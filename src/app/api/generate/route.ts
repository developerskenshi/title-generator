import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";

const DEFAULT_MODELS = [
  "venice/uncensored:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "meta-llama/llama-3.3-70b-instruct:free",
];

function loadSkillPrompt(): string {
  const skillPath = path.join(process.cwd(), "skill.md");
  try {
    return fs.readFileSync(skillPath, "utf-8");
  } catch {
    return "You are an English copywriter for adult OnlyFans captions. Keep them short, explicit, lowercase, and punchy.";
  }
}

function sanitizeOutput(text: string): string {
  return text
    .replace(/\s*[—–]\s*/g, ".. ")
    .replace(/[😈🍌🔥]/g, "")
    .trim();
}

export async function POST(req: NextRequest) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Не задан OPENROUTER_API_KEY в переменных окружения" },
      { status: 500 }
    );
  }

  const { prompt, formatMode, eventPromo, ofSafeWords, variants } =
    await req.json();

  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return NextResponse.json(
      { error: "Введите темы или список тегов" },
      { status: 400 }
    );
  }

  const systemPrompt = loadSkillPrompt();

  const extraInstructions: string[] = [];
  if (formatMode && formatMode !== "auto") {
    extraInstructions.push(`Preferred format for all items: ${formatMode}`);
  }
  if (eventPromo && typeof eventPromo === "string" && eventPromo.trim()) {
    extraInstructions.push(
      `Event / Promo to weave naturally into the captions: ${eventPromo.trim()}`
    );
  }
  if (ofSafeWords) {
    extraInstructions.push(
      `Use OnlyFans-safe censored spelling where needed (e.g. "fck", "fcking" instead of "fuck", "fucking").`
    );
  }
  if (variants && Number(variants) > 1) {
    extraInstructions.push(
      `Generate ${variants} distinct caption variations for each requested item.`
    );
  }

  const userMessage = [
    `Bundle themes / tags:\n${prompt.trim()}`,
    extraInstructions.length > 0
      ? `Additional instructions:\n- ${extraInstructions.join("\n- ")}`
      : null,
  ]
    .filter(Boolean)
    .join("\n\n");

  const primaryModel = process.env.OPENROUTER_MODEL;
  const modelsToTry = primaryModel
    ? [primaryModel, ...DEFAULT_MODELS.filter((m) => m !== primaryModel)]
    : DEFAULT_MODELS;

  let lastError = "Не удалось получить ответ от OpenRouter";

  for (const model of modelsToTry) {
    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.VERCEL_URL
              ? `https://${process.env.VERCEL_URL}`
              : "http://localhost:3000",
            "X-Title": "OF Titles Generator",
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userMessage },
            ],
            temperature: 0.9,
          }),
        }
      );

      if (response.status === 429 || response.status === 503) {
        lastError = `Модель ${model} временно перегружена (${response.status})`;
        continue;
      }

      if (!response.ok) {
        const errText = await response.text();
        lastError = `Ошибка OpenRouter (${response.status}): ${errText.slice(0, 180)}`;
        continue;
      }

      const data = await response.json();
      const rawText: string = data?.choices?.[0]?.message?.content?.trim() || "";
      if (!rawText) {
        lastError = `Пустой ответ от модели ${model}`;
        continue;
      }

      return NextResponse.json({
        text: sanitizeOutput(rawText),
        model,
      });
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Сетевая ошибка";
    }
  }

  return NextResponse.json({ error: lastError }, { status: 502 });
}
