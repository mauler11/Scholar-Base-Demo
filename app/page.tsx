"use client";

import React, { useState, useRef, useEffect } from "react";

const OPENING_MESSAGE =
  "Hi, welcome to Scholar Base! I'm Sarah — happy to help you explore if we might be the right homeschool for your child. What brings you here today?";

const CHIPS: Record<string, string[]> = {
  opening: [
    "Hi, looking into homeschool for my son",
    "I have two kids, thinking of moving them",
    "What's IGCSE exactly?",
  ],
  gathering: [
    "He's 13, currently in Year 7 at Sri KDU",
    "We're in Bukit Jalil area",
    "My daughter too — she's 15 in Year 9",
  ],
  closing: [
    "Want to start January — fees and availability?",
    "Can we visit this weekend?",
    "I'm Aishah, 012-3456789",
  ],
};

type AgentSteps = {
  greeting: boolean;
  child_info_gathered: boolean;
  chapter_identified: boolean;
  concerns_surfaced: boolean;
  contact_captured: boolean;
  next_step_offered: boolean;
};

type Profile = {
  parent_name: string;
  parent_whatsapp: string;
  child_name: string;
  child_age: number;
  child_grade: string;
  child_current_school: string;
  preferred_chapter: string;
  concerns: string[];
  qualification: "cold" | "warm" | "hot";
  handoff_required: boolean;
  handoff_reason: string;
  booking_offered: boolean;
  booking_confirmed: boolean;
  agent_steps: AgentSteps;
};

const DEFAULT_PROFILE: Profile = {
  parent_name: "",
  parent_whatsapp: "",
  child_name: "",
  child_age: 0,
  child_grade: "",
  child_current_school: "",
  preferred_chapter: "unsure",
  concerns: [],
  qualification: "cold",
  handoff_required: false,
  handoff_reason: "",
  booking_offered: false,
  booking_confirmed: false,
  agent_steps: {
    greeting: true,
    child_info_gathered: false,
    chapter_identified: false,
    concerns_surfaced: false,
    contact_captured: false,
    next_step_offered: false,
  },
};

export default function ScholarBaseDemo() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([
    { role: "assistant", content: OPENING_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [chipStage, setChipStage] = useState<keyof typeof CHIPS>("opening");
  const [handoffVisible, setHandoffVisible] = useState(false);
  const [turns, setTurns] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isLoading]);

  async function send(text: string) {
    const t = (text || "").trim();
    if (!t || isLoading) return;

    const userMsg = { role: "user", content: t };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);
    setTurns((n) => n + 1);

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await resp.json();
      const reply =
        data?.reply || "Sorry, I missed that. Could you try again?";

      const finalMessages = [
        ...newMessages,
        { role: "assistant", content: reply },
      ];
      setMessages(finalMessages);

      if (chipStage === "opening") setChipStage("gathering");
      else if (chipStage === "gathering" && turns >= 2) setChipStage("closing");

      runExtractor(finalMessages);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Connection hiccup — mind sending that again?",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  async function runExtractor(msgs: { role: string; content: string }[]) {
    try {
      const resp = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: msgs }),
      });
      const data = await resp.json();
      const parsed = data?.profile || {};

      setProfile((prev) => ({ ...DEFAULT_PROFILE, ...prev, ...parsed }));

      if (parsed.handoff_required && !handoffVisible) {
        setTimeout(() => setHandoffVisible(true), 700);
      }
    } catch (err) {
      console.error("extract failed:", err);
    }
  }

  function reset() {
    setMessages([{ role: "assistant", content: OPENING_MESSAGE }]);
    setProfile(DEFAULT_PROFILE);
    setHandoffVisible(false);
    setChipStage("opening");
    setTurns(0);
    setInput("");
  }

  const currentChips = CHIPS[chipStage] || [];

  return (
    <div className="min-h-screen w-full">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-lg flex items-center justify-center font-bold text-white shadow-sm"
              style={{
                background: "var(--sb-steel)",
                fontFamily: "'Fraunces', serif",
              }}
            >
              SB
            </div>
            <div>
              <div
                className="text-lg leading-tight"
                style={{
                  fontFamily: "'Fraunces', serif",
                  color: "var(--sb-ink)",
                }}
              >
                Scholar Base Academy
              </div>
              <div
                className="text-xs tracking-wide uppercase"
                style={{ color: "var(--sb-ink-soft)" }}
              >
                AI Assistant Demo · powered by Dropbot.AI
              </div>
            </div>
          </div>
          <button
            onClick={reset}
            className="text-xs px-3 py-2 rounded-md border transition hover:bg-white"
            style={{
              borderColor: "var(--sb-line)",
              color: "var(--sb-ink-soft)",
            }}
          >
            ↻ Reset demo
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div
            className="lg:col-span-3 rounded-2xl overflow-hidden shadow-sm flex flex-col"
            style={{
              background: "white",
              border: "1px solid var(--sb-line)",
              minHeight: 640,
            }}
          >
            <div
              className="px-5 py-4 flex items-center gap-3"
              style={{
                borderBottom: "1px solid var(--sb-line)",
                background: "var(--sb-cream)",
              }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                style={{
                  background:
                    "linear-gradient(135deg, var(--sb-amber) 0%, #B87438 100%)",
                  fontFamily: "'Fraunces', serif",
                }}
              >
                S
              </div>
              <div className="flex-1">
                <div
                  className="text-sm font-semibold"
                  style={{ color: "var(--sb-ink)" }}
                >
                  Sarah · Scholar Base
                </div>
                <div
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: "var(--sb-ink-soft)" }}
                >
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full pulse-dot"
                    style={{ background: "#4F7942" }}
                  ></span>
                  online · replies in seconds
                </div>
              </div>
            </div>

            <div
              ref={scrollRef}
              className="flex-1 px-5 py-5 overflow-y-auto space-y-3"
              style={{ background: "#FCFAF5" }}
            >
              {messages.map((m, i) => (
                <Message key={i} role={m.role} content={m.content} />
              ))}
              {isLoading && <TypingIndicator />}
            </div>

            <div
              className="px-5 py-3 flex gap-2 flex-wrap"
              style={{
                borderTop: "1px solid var(--sb-line)",
                background: "var(--sb-cream)",
              }}
            >
              {currentChips.map((chip, i) => (
                <button
                  key={chip + i}
                  onClick={() => send(chip)}
                  disabled={isLoading}
                  className="text-xs px-3 py-1.5 rounded-full transition hover:translate-y-px disabled:opacity-40"
                  style={{
                    border: "1px solid var(--sb-line)",
                    background: "white",
                    color: "var(--sb-ink)",
                  }}
                >
                  {chip}
                </button>
              ))}
            </div>

            <div
              className="px-5 py-4 flex gap-2"
              style={{
                borderTop: "1px solid var(--sb-line)",
                background: "white",
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder="Type like a parent would…"
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 rounded-lg outline-none text-sm"
                style={{
                  border: "1px solid var(--sb-line)",
                  background: "var(--sb-cream)",
                  color: "var(--sb-ink)",
                }}
              />
              <button
                onClick={() => send(input)}
                disabled={isLoading || !input.trim()}
                className="px-5 py-2.5 rounded-lg text-sm font-medium text-white transition disabled:opacity-40"
                style={{ background: "var(--sb-steel)" }}
              >
                Send
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div
              className="rounded-2xl p-5 shadow-sm"
              style={{ background: "white", border: "1px solid var(--sb-line)" }}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="text-[11px] uppercase tracking-[0.15em]"
                  style={{ color: "var(--sb-ink-soft)" }}
                >
                  Lead profile · building
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full pulse-dot"
                    style={{ background: "var(--sb-amber)" }}
                  ></span>
                  <span
                    className="text-[10px] font-bold tracking-widest"
                    style={{ color: "var(--sb-amber)" }}
                  >
                    LIVE
                  </span>
                </div>
              </div>

              <Field label="Parent name" value={profile.parent_name} />
              <Field label="WhatsApp" value={profile.parent_whatsapp} />
              <Field label="Child" value={childSummary(profile)} />
              <Field
                label="Current school"
                value={profile.child_current_school}
              />
              <Field
                label="Chapter fit"
                value={
                  profile.preferred_chapter !== "unsure"
                    ? profile.preferred_chapter
                    : ""
                }
              />
              <Field
                label="Concerns"
                value={(profile.concerns || []).join(", ")}
              />

              <div
                className="mt-4 pt-4"
                style={{ borderTop: "1px dashed var(--sb-line)" }}
              >
                <div
                  className="text-[11px] uppercase tracking-[0.15em] mb-2"
                  style={{ color: "var(--sb-ink-soft)" }}
                >
                  Qualification
                </div>
                <QualBadge level={profile.qualification} />
              </div>
            </div>

            <div
              className="rounded-2xl p-5 shadow-sm"
              style={{ background: "white", border: "1px solid var(--sb-line)" }}
            >
              <div
                className="text-[11px] uppercase tracking-[0.15em] mb-3"
                style={{ color: "var(--sb-ink-soft)" }}
              >
                Agent logic
              </div>
              <Step
                n={1}
                label="Warm greeting + intent capture"
                done={profile.agent_steps?.greeting}
              />
              <Step
                n={2}
                label="Child: age, grade, school"
                done={profile.agent_steps?.child_info_gathered}
              />
              <Step
                n={3}
                label="Chapter routing (Kepong / Bukit Jalil)"
                done={profile.agent_steps?.chapter_identified}
              />
              <Step
                n={4}
                label="Surface main concerns"
                done={profile.agent_steps?.concerns_surfaced}
              />
              <Step
                n={5}
                label="Capture name + WhatsApp"
                done={profile.agent_steps?.contact_captured}
              />
              <Step
                n={6}
                label="Offer visit / trial / callback"
                done={profile.agent_steps?.next_step_offered}
              />
            </div>

            <div
              className={`rounded-2xl p-5 transition-all duration-500 ${
                handoffVisible ? "opacity-100 translate-y-0" : "opacity-40 translate-y-1"
              }`}
              style={{
                background: handoffVisible ? "#2C4E5F" : "white",
                border: handoffVisible
                  ? "1px solid #2C4E5F"
                  : "1px solid var(--sb-line)",
                color: handoffVisible ? "white" : "var(--sb-ink-soft)",
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{handoffVisible ? "🔥" : "○"}</span>
                <span className="text-[11px] uppercase tracking-[0.15em] font-semibold">
                  {handoffVisible
                    ? "Hot lead · handed to William"
                    : "Waiting for qualification to complete…"}
                </span>
              </div>
              {handoffVisible && profile.handoff_reason && (
                <div
                  className="text-xs leading-relaxed mt-2"
                  style={{ opacity: 0.85 }}
                >
                  {profile.handoff_reason}
                </div>
              )}
              {handoffVisible && (
                <div
                  className="text-[10px] mt-3 pt-3"
                  style={{
                    borderTop: "1px solid rgba(255,255,255,0.15)",
                    opacity: 0.7,
                  }}
                >
                  → WhatsApp ping sent · lead logged to Google Sheet
                </div>
              )}
            </div>

            <div
              className="text-[10px] leading-relaxed px-1"
              style={{ color: "var(--sb-ink-soft)" }}
            >
              This is a live demo. Sarah is running on Gemini, qualifying in real
              time. In production she lives on your WhatsApp + website, pings your
              team the moment a lead goes hot, and logs every conversation.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Message({ role, content }: { role: string; content: string }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} msg-in`}>
      <div
        className="max-w-[85%] px-4 py-2.5 rounded-2xl text-[14px] leading-relaxed"
        style={{
          background: isUser ? "var(--sb-steel)" : "white",
          color: isUser ? "white" : "var(--sb-ink)",
          border: isUser ? "none" : "1px solid var(--sb-line)",
          borderBottomRightRadius: isUser ? 6 : 16,
          borderBottomLeftRadius: isUser ? 16 : 6,
          whiteSpace: "pre-wrap",
        }}
      >
        {content}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-start msg-in">
      <div
        className="px-4 py-3 rounded-2xl flex gap-1"
        style={{
          background: "white",
          border: "1px solid var(--sb-line)",
          borderBottomLeftRadius: 6,
        }}
      >
        <span className="typing-dot" style={{ animationDelay: "0s" }}></span>
        <span className="typing-dot" style={{ animationDelay: "0.15s" }}></span>
        <span className="typing-dot" style={{ animationDelay: "0.3s" }}></span>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: any }) {
  const hasValue = !!value && String(value).trim().length > 0;
  return (
    <div className="flex items-baseline gap-3 py-1.5">
      <div
        className="text-[10px] uppercase tracking-wider w-[95px] shrink-0"
        style={{ color: "var(--sb-ink-soft)" }}
      >
        {label}
      </div>
      <div
        className="text-[13px] flex-1 field-fade"
        style={{
          color: hasValue ? "var(--sb-ink)" : "var(--sb-line)",
          fontWeight: hasValue ? 500 : 400,
        }}
        key={String(value)}
      >
        {hasValue ? value : "—"}
      </div>
    </div>
  );
}

function Step({
  n,
  label,
  done,
}: {
  n: number;
  label: string;
  done: boolean | undefined;
}) {
  return (
    <div className="flex items-start gap-3 py-1.5">
      <div
        className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 transition-all duration-300"
        style={{
          background: done ? "var(--sb-steel)" : "transparent",
          border: done ? "none" : "1px solid var(--sb-line)",
          color: done ? "white" : "var(--sb-ink-soft)",
        }}
      >
        {done ? "✓" : n}
      </div>
      <div
        className="text-[12.5px] leading-tight pt-0.5"
        style={{
          color: done ? "var(--sb-ink)" : "var(--sb-ink-soft)",
          fontWeight: done ? 500 : 400,
        }}
      >
        {label}
      </div>
    </div>
  );
}

function QualBadge({ level }: { level: "cold" | "warm" | "hot" }) {
  const map: Record<string, { bg: string; fg: string; label: string }> = {
    cold: { bg: "#E8EEF2", fg: "#5B7685", label: "Cold" },
    warm: { bg: "#FDF1E0", fg: "#A86B1F", label: "Warm" },
    hot: { bg: "#2C4E5F", fg: "white", label: "Hot" },
  };
  const m = map[level] || map.cold;
  return (
    <div
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-300"
      style={{ background: m.bg, color: m.fg }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: m.fg }}
      ></span>
      <span className="text-xs font-semibold tracking-wide">{m.label}</span>
    </div>
  );
}

function childSummary(p: Profile) {
  const parts: string[] = [];
  if (p.child_name) parts.push(p.child_name);
  if (p.child_age) parts.push(`${p.child_age} yrs`);
  if (p.child_grade) parts.push(p.child_grade);
  return parts.join(" · ");
}
