"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Bot, Maximize2, Minimize2, Send, Sparkles, X } from "lucide-react";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string;
}

const SUGGESTED_QUESTIONS = [
  "Who is the portfolio owner?",
  "What are his technical skills?",
  "Which projects are available as live demos?",
  "What experience does he have in AI and machine learning?",
  "What certifications has he completed?",
  "How can I contact him?",
];

function renderSafeMarkdown(text: string): React.ReactNode {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
      {lines.map((line, idx) => {
        // Parse markdown links [label](url) and bold **text** safely without dangerouslySetInnerHTML
        const parts = line.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
        return (
          <p key={idx} className={line.startsWith("### ") ? "font-semibold text-cyan-300 pt-1" : ""}>
            {parts.map((part, pIdx) => {
              const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
              if (linkMatch) {
                const [, label, href] = linkMatch;
                const isInternal = href.startsWith("/");
                if (isInternal) {
                  return (
                    <Link
                      key={pIdx}
                      href={href}
                      className="text-[#00F5FF] underline hover:text-cyan-200"
                    >
                      {label}
                    </Link>
                  );
                }
                return (
                  <a
                    key={pIdx}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#00F5FF] underline hover:text-cyan-200"
                  >
                    {label}
                  </a>
                );
              }
              const boldMatch = /^\*\*([^*]+)\*\*$/.exec(part);
              if (boldMatch) {
                return (
                  <strong key={pIdx} className="font-semibold text-white">
                    {boldMatch[1]}
                  </strong>
                );
              }
              return <React.Fragment key={pIdx}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export function FloatingAiAssistant() {
  const { assistantOpen, setAssistantOpen } = usePortfolioTheme();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      role: "assistant",
      provider: "verified-kb",
      content:
        "Hello! I'm **Charan AI**, your verified portfolio assistant. Ask me anything about Charan Kumar Reddy's background, 24 projects, certifications, Eduexpose AI training, coding profiles, or resume.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  async function askQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const assistantId = `a-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });

      const provider = res.headers.get("X-AI-Provider") ?? "verified-faq";
      if (!res.body) {
        const text = await res.text();
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: text, provider } : m))
        );
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: acc, provider } : m))
          );
          scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  "Unable to reach the assistant endpoint right now. Please try again or browse /projects and /resume directly.",
              }
            : m
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!assistantOpen ? (
        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          aria-label="Open AI Portfolio Assistant"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-4 py-3 text-xs font-semibold text-slate-950 shadow-[0_0_30px_rgba(0,245,255,0.4)] hover:scale-105 transition-transform no-print"
        >
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">Charan AI</span>
        </button>
      ) : (
        <div
          role="dialog"
          aria-label="Charan AI Portfolio Assistant"
          className={`glass-panel fixed z-[75] flex flex-col overflow-hidden rounded-2xl border border-cyan-400/35 shadow-2xl no-print ${
            fullscreen
              ? "inset-4"
              : "bottom-4 right-4 w-[calc(100vw-2rem)] sm:w-[420px] h-[560px] max-h-[82vh]"
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/15 border border-cyan-400/40 text-cyan-300">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="font-heading text-sm font-semibold text-white">
                  Charan AI
                </p>
                <p className="font-mono-code text-[10px] text-emerald-400">
                  ● Grounded in Verified Resume &amp; JSON
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFullscreen((v) => !v)}
                aria-label="Toggle fullscreen chat"
                className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setAssistantOpen(false)}
                aria-label="Close AI assistant"
                className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#050510]/80">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                    m.role === "user"
                      ? "bg-gradient-to-r from-cyan-500/25 to-purple-500/25 border border-cyan-400/35 text-slate-100 text-xs sm:text-sm"
                      : "bg-slate-900/90 border border-slate-800 text-slate-200"
                  }`}
                >
                  {m.content ? (
                    renderSafeMarkdown(m.content)
                  ) : (
                    <span className="font-mono-code text-xs text-cyan-300 animate-pulse">
                      Thinking...
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Suggested questions */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-800/80 bg-slate-950/80 px-3 py-2">
            {SUGGESTED_QUESTIONS.map((sq) => (
              <button
                key={sq}
                type="button"
                onClick={() => askQuestion(sq)}
                className="shrink-0 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 transition-colors"
              >
                {sq}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-slate-800 bg-slate-950 px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about skills, projects, resume..."
              aria-label="Ask AI assistant"
              className="flex-1 bg-transparent text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] text-slate-950 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
