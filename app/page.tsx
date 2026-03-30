"use client";

import { useState } from "react";

const ACCENT = "hsl(120, 70%, 45%)";

export default function Home() {
  const [description, setDescription] = useState("");
  const [toolName, setToolName] = useState("");
  const [lang, setLang] = useState("node");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError("Please describe your CLI tool.");
      return;
    }
    setLoading(true);
    setError("");
    setOutput("");
    setCopied(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, toolName, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setOutput(data.output);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-gray-100">
      <header className="border-b border-gray-800 px-6 py-5">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm"
            style={{ background: ACCENT }}
          >
            CLI
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">AI CLI Tool Builder</h1>
            <p className="text-xs text-gray-400">Full Node.js / Python CLI tool generator</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              CLI Tool Details
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">
                  Tool Name <span className="text-gray-600">(optional)</span>
                </label>
                <input
                  type="text"
                  value={toolName}
                  onChange={(e) => setToolName(e.target.value)}
                  placeholder="my-cli-tool"
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-gray-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5">
                  Describe Your CLI Tool
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={"Describe your CLI tool...\n\nExample:\n- Name: fetchr\n- Fetch JSON data from APIs with authentication\n- Commands:\n  fetchr get <url> - GET request\n  fetchr post <url> <body> - POST request\n  fetchr config set <key> <value> - Set config\n  fetchr config list - Show all config\n- Uses commander for arg parsing, chalk for colored output\n- Supports .env file for API keys"}
                  rows={9}
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-gray-500 transition-colors resize-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Language / Framework</label>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-gray-500 transition-colors"
                >
                  <option value="node">Node.js (Commander + Chalk/Picocolors)</option>
                  <option value="python">Python (Click or argparse)</option>
                  <option value="rust">Rust (Clap)</option>
                  <option value="go">Go (Cobra or urfave/cli)</option>
                </select>
              </div>

              {error && (
                <div className="bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full font-semibold py-3 rounded-lg text-sm text-white transition-all duration-200 hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: ACCENT }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Generating CLI Tool...
                  </span>
                ) : (
                  "Generate CLI Tool"
                )}
              </button>
            </form>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              Generated CLI Tool
            </h2>
            <div className="bg-gray-800/40 border border-gray-700 rounded-xl overflow-hidden">
              {output ? (
                <div className="p-5 overflow-auto max-h-[600px]">
                  <pre className="text-sm text-gray-200 whitespace-pre-wrap font-mono leading-relaxed">
                    {output}
                  </pre>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <svg className="w-12 h-12 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-sm">Generated tool will appear here</p>
                </div>
              )}
            </div>

            {output && (
              <button
                onClick={handleCopy}
                className="mt-3 w-full border border-gray-700 text-gray-300 text-sm py-2 rounded-lg hover:bg-gray-800/60 transition-colors"
              >
                {copied ? "Copied!" : "Copy to Clipboard"}
              </button>
            )}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: "📦", label: "package.json", desc: "Dependencies + bin entry point" },
            { icon: "⚡", label: "Argument parsing", desc: "commander, click, or clap setup" },
            { icon: "🎨", label: "Colored output", desc: "chalk, picocolors, or rich" },
          ].map(({ icon, label, desc }) => (
            <div key={label} className="bg-gray-800/30 border border-gray-800 rounded-xl p-4">
              <div className="text-2xl mb-2">{icon}</div>
              <div className="text-sm font-medium text-gray-200">{label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
