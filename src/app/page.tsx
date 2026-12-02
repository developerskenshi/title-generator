"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Loader2 } from "lucide-react";

function splitBlocks(raw: string): string[] {
  return raw
    .split(/\n\s*\n+/)
    .map((b) => b.trim())
    .filter(Boolean);
}

const TABS = [
  { id: "x", label: "x", enabled: false },
  { id: "reddit", label: "reddit", enabled: false },
  { id: "of-bundle", label: "of bundle", enabled: true },
] as const;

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
      setAuthError(d.error || "ошибка входа");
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
        setError(d.error || "не удалось сгенерировать");
      } else {
        setResult(d.text || "");
        setUsedModel(d.model || "");
      }
    } catch {
      setError("ошибка сети. попробуйте ещё раз.");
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
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black p-4 text-white">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-xs border border-neutral-800 bg-black p-6"
        >
          <h1 className="mb-1 text-base font-medium tracking-tight text-white">
            title generator
          </h1>
          <p className="mb-5 text-xs text-neutral-500">вход по паролю</p>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="пароль"
            autoFocus
            className="mb-3 w-full border border-neutral-800 bg-black px-3 py-2 text-sm text-white placeholder-neutral-600 outline-none focus:border-white"
          />

          {authError && (
            <p className="mb-3 text-xs text-neutral-400">{authError}</p>
          )}

          <button
            type="submit"
            className="w-full border border-white bg-white px-4 py-2 text-xs font-medium text-black transition-colors hover:bg-black hover:text-white"
          >
            войти
          </button>
        </form>
      </main>
    );
  }

  const blocks = splitBlocks(result);

  return (
    <main className="mx-auto min-h-screen max-w-5xl bg-black px-4 py-8 text-white">
      {/* Header */}
      <header className="mb-6 flex items-center justify-between border-b border-neutral-800 pb-4">
        <h1 className="text-lg font-medium tracking-tight text-white">
          title generator
        </h1>
        <button
          onClick={handleLogout}
          className="border border-neutral-800 px-3 py-1 text-xs text-neutral-400 transition-colors hover:border-white hover:text-white"
        >
          выйти
        </button>
      </header>

      {/* Platform Sections: x / reddit / of bundle */}
      <nav className="mb-6 flex items-center gap-2 border-b border-neutral-800 pb-4">
        {TABS.map((tab) =>
          tab.enabled ? (
            <button
              key={tab.id}
              type="button"
              className="border border-white bg-white px-3.5 py-1.5 text-xs font-medium text-black"
            >
              {tab.label}
            </button>
          ) : (
            <button
              key={tab.id}
              type="button"
              disabled
              title="скоро"
              className="cursor-not-allowed border border-neutral-900 bg-black px-3.5 py-1.5 text-xs text-neutral-600"
            >
              {tab.label}
            </button>
          )
        )}
      </nav>

      {/* Generator Workspace */}
      <div className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={handleGenerate}
          className="flex flex-col gap-4 border border-neutral-800 bg-black p-5"
        >
          <div>
            <label className="mb-1.5 block text-xs text-neutral-400">
              теги и темы бандлов (можно пачкой 5–10 штук)
            </label>
            <textarea
              rows={8}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`#SuzannaS34 - невеста на коленях, ждёт ответа\n#AmeliaS34 - соседка не может уснуть, мастурбирует\n#KiraS34 - готка, хочет внимания ночью`}
              className="w-full resize-none border border-neutral-800 bg-black p-3 text-sm text-white placeholder-neutral-600 outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-neutral-400">
              ивент / акция (опционально)
            </label>
            <input
              type="text"
              value={eventPromo}
              onChange={(e) => setEventPromo(e.target.value)}
              placeholder="black friday discount, valentine's day..."
              className="w-full border border-neutral-800 bg-black px-3 py-2 text-xs text-white placeholder-neutral-600 outline-none focus:border-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                формат
              </label>
              <select
                value={formatMode}
                onChange={(e) => setFormatMode(e.target.value)}
                className="w-full border border-neutral-800 bg-black px-3 py-2 text-xs text-white outline-none focus:border-white"
              >
                <option value="auto">auto mix</option>
                <option value="Classic Short Tease (2-3 lines)">
                  classic short (2–3 строки)
                </option>
                <option value="Interactive Choice / Poll (A/B/C)">
                  choice / poll (a/b/c)
                </option>
                <option value="POV Storyline">pov storyline</option>
                <option value="Question Hook">question hook</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                вариантов на тег
              </label>
              <select
                value={variants}
                onChange={(e) => setVariants(Number(e.target.value))}
                className="w-full border border-neutral-800 bg-black px-3 py-2 text-xs text-white outline-none focus:border-white"
              >
                <option value={1}>1 вариант</option>
                <option value={2}>2 варианта</option>
                <option value={3}>3 варианта</option>
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
            <input
              type="checkbox"
              checked={ofSafeWords}
              onChange={(e) => setOfSafeWords(e.target.checked)}
              className="h-3.5 w-3.5 accent-white"
            />
            of-safe написание (fck / fcking вместо fuck)
          </label>

          {error && (
            <div className="border border-neutral-700 bg-black p-3 text-xs text-neutral-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="flex items-center justify-center gap-2 border border-white bg-white px-4 py-2.5 text-xs font-medium text-black transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:border-neutral-800 disabled:bg-neutral-900 disabled:text-neutral-600"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                генерация...
              </>
            ) : (
              "сгенерировать"
            )}
          </button>
        </form>

        <section className="flex flex-col border border-neutral-800 bg-black p-5">
          <div className="mb-3 flex items-center justify-between border-b border-neutral-900 pb-3">
            <div>
              <h2 className="text-xs text-neutral-400">
                результат ({blocks.length})
              </h2>
              {usedModel && (
                <p className="text-[10px] text-neutral-600">{usedModel}</p>
              )}
            </div>
            {result && (
              <button
                onClick={() => copyText(result, "all")}
                className="flex items-center gap-1 border border-neutral-800 px-2.5 py-1 text-xs text-neutral-300 transition-colors hover:border-white hover:text-white"
              >
                {copiedIdx === "all" ? (
                  <>
                    <Check className="h-3 w-3" />
                    copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    copy all
                  </>
                )}
              </button>
            )}
          </div>

          {blocks.length === 0 ? (
            <div className="flex flex-1 items-center justify-center border border-dashed border-neutral-900 p-6 text-center text-xs text-neutral-600">
              здесь появятся готовые тексты
            </div>
          ) : (
            <div className="flex max-h-[520px] flex-col gap-3 overflow-y-auto pr-1">
              {blocks.map((block, idx) => (
                <div
                  key={idx}
                  className="relative border border-neutral-800 bg-black p-3.5"
                >
                  <pre className="whitespace-pre-wrap pr-14 font-sans text-sm leading-relaxed text-white">
                    {block}
                  </pre>
                  <button
                    onClick={() => copyText(block, idx)}
                    className="absolute right-2.5 top-2.5 flex items-center gap-1 border border-neutral-800 bg-black px-2 py-1 text-xs text-neutral-400 transition-colors hover:border-white hover:text-white"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="h-3 w-3" />
                        ok
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        copy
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
