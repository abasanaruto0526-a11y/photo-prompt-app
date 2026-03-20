"use client";

import { useState } from "react";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [prompts, setPrompts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<number | null>(null);

  const generate = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    setError("");
    setPrompts([]);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "エラーが発生しました");
      setPrompts(data.prompts);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopied(index);
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAll = async () => {
    const all = prompts.map((p, i) => `${i + 1}. ${p}`).join("\n\n");
    await navigator.clipboard.writeText(all);
    setCopied(-1);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Photo Prompt Generator
          </h1>
          <p className="text-gray-400">
            文字起こしを貼り付けると、写真・画像生成用プロンプトを 8 枚分作成します
          </p>
        </div>

        {/* Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            文字起こしテキスト
          </label>
          <textarea
            className="w-full h-48 bg-gray-900 border border-gray-700 rounded-xl p-4 text-gray-100 placeholder-gray-600 resize-none focus:outline-none focus:border-purple-500 transition-colors"
            placeholder="ここに文字起こしを貼り付けてください..."
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
          />
        </div>

        {/* Generate Button */}
        <button
          onClick={generate}
          disabled={loading || !transcript.trim()}
          className="w-full py-3 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl font-semibold text-lg transition-all"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              生成中...
            </span>
          ) : (
            "プロンプトを生成する ✨"
          )}
        </button>

        {/* Error */}
        {error && (
          <div className="mt-4 p-4 bg-red-900/40 border border-red-700 rounded-xl text-red-300">
            {error}
          </div>
        )}

        {/* Results */}
        {prompts.length > 0 && (
          <div className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-200">
                生成されたプロンプト
              </h2>
              <button
                onClick={copyAll}
                className="text-sm px-4 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-lg transition-colors"
              >
                {copied === -1 ? "✅ コピー完了！" : "📋 全てコピー"}
              </button>
            </div>

            <div className="space-y-4">
              {prompts.map((prompt, i) => (
                <div
                  key={i}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-600 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <span className="text-purple-400 font-bold text-sm mt-0.5 min-w-[1.5rem]">
                        {i + 1}.
                      </span>
                      <p className="text-gray-300 text-sm leading-relaxed">{prompt}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(prompt, i)}
                      className="shrink-0 text-xs px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      {copied === i ? "✅ Copied!" : "📋 Copy"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
