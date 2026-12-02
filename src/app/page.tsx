"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Loader2, Lock, LogOut, Sparkles, Tag } from "lucide-react";

function splitBlocks(raw: string): string[] {
  return raw
    .split(/\n\s*\n+/)
    .map((b) => b.trim())
    .filter(Boolean);
}

export default function Home() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [prompt, setPrompt] = useState("");
  const [formatMode, setFormatMode] = useState("auto");
  const [eventPromo, setEventPromo] = useState("");
  const [ofSafeWords, setOfSafeWords] = useState(true);
  const [variants, setVariants] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [usedModel, setUsedModel] = useState("");
  const [copiedIdx, setCopiedIdx] = useState<number | "all" | null>(null);

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        setAuthChecked(true);
      })
      .catch(() => setAuthChecked(true));
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthenticated(true);
      setPassword("");
    } else {
      const d = await res.json().catch(() => ({}));
      setAuthError(d.error || "Ошибка входа");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthenticated(false);
    setResult("");
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          formatMode,
          eventPromo,
          ofSafeWords,
          variants,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        if (res.status === 401) setAuthenticated(false);
        setError(d.error || "Не удалось сгенерировать");
      } else {
        setResult(d.text || "");
        setUsedModel(d.model || "");
      }
    } catch {
      setError("Ошибка сети. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  async function copyText(text: string, key: number | "all") {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(key);
    setTimeout(() => setCopiedIdx(null), 1500);
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-xl"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-zinc-100">
                OF Titles Generator
              </h1>
              <p className="text-xs text-zinc-400">Доступ по командному паролю</p>
            </div>
          </div>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Введите пароль..."
            autoFocus
            className="mb-3 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-pink-500"
          />

          {authError && (
            <p className="mb-3 text-xs text-red-400">{authError}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-pink-500"
          >
            Войти
          </button>
        </form>
      </main>
    );
  }

  const blocks = splitBlocks(result);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-pink-400" />
          <div>
            <h1 className="text-lg font-semibold text-zinc-100">
              OF Titles Generator
            </h1>
            <p className="text-xs text-zinc-500">
              Пакетная генерация по твоему skill.md (без повторов эмодзи)
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Выйти
        </button>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={handleGenerate}
          className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5"
        >
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Теги и темы бандлов (лучше вбивать сразу пачкой по 5–10 штук)
            </label>
            <textarea
              rows={8}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`#SuzannaS34 - невеста на коленях, ждёт ответа\n#AmeliaS34 - соседка не может уснуть, мастурбирует\n#KiraS34 - готка, хочет внимания ночью\n#M31 - коллега подключается к видеозвонку и трогает себя`}
              className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-pink-500"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs text-zinc-400">
              <Tag className="h-3 w-3" />
              Ивент / акция (опционально)
            </label>
            <input
              type="text"
              value={eventPromo}
              onChange={(e) => setEventPromo(e.target.value)}
              placeholder="Например: Black Friday discount, Valentine's Day..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-pink-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Формат текстов
              </label>
              <select
                value={formatMode}
                onChange={(e) => setFormatMode(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-pink-500"
              >
                <option value="auto">Auto Mix (рекомендуется)</option>
                <option value="Classic Short Tease (2-3 lines)">
                  Classic Short (2–3 строки)
                </option>
                <option value="Interactive Choice / Poll (A/B/C)">
                  Choice / Poll (A/B/C)
                </option>
                <option value="POV Storyline">POV Storyline</option>
                <option value="Question Hook">Question Hook</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Вариантов на тег
              </label>
              <select
                value={variants}
                onChange={(e) => setVariants(Number(e.target.value))}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-pink-500"
              >
                <option value={1}>1 вариант</option>
                <option value={2}>2 варианта</option>
                <option value={3}>3 варианта</option>
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={ofSafeWords}
              onChange={(e) => setOfSafeWords(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 accent-pink-500"
            />
            OF-safe написание (`fck` / `fcking` вместо `fuck`)
          </label>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-pink-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Генерация...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Сгенерировать тайтлы
              </>
            )}
          </button>
        </form>

        <section className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-medium text-zinc-300">
                Результат ({blocks.length})
              </h2>
              {usedModel && (
                <p className="text-[10px] text-zinc-500">Модель: {usedModel}</p>
              )}
            </div>
            {result && (
              <button
                onClick={() => copyText(result, "all")}
                className="flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800"
              >
                {copiedIdx === "all" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Скопировано
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy All
                  </>
                )}
              </button>
            )}
          </div>

          {blocks.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-500">
              Здесь появятся готовые тексты — у каждого своя кнопка Copy
            </div>
          ) : (
            <div className="flex max-h-[520px] flex-col gap-3 overflow-y-auto pr-1">
              {blocks.map((block, idx) => (
                <div
                  key={idx}
                  className="group relative rounded-xl border border-zinc-800 bg-zinc-950 p-3.5"
                >
                  <pre className="whitespace-pre-wrap pr-14 font-sans text-sm leading-relaxed text-zinc-100">
                    {block}
                  </pre>
                  <button
                    onClick={() => copyText(block, idx)}
                    className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-400 opacity-80 transition hover:border-zinc-700 hover:text-zinc-100 group-hover:opacity-100"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        OK
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
