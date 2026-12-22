"use client";

import {
  MessageCircle,
  ArrowUp,
  ArrowUpRight,
  X,
  Download,
  ChevronDown,
} from "lucide-react";

import { useState, useEffect, useRef, type RefObject } from "react";
import { useWorld } from "@/lib/WorldContext";
import DemoLink from "../projects/DemoLink";
import { personalInfo } from "@/lib/data";
import {
  answerPortfolioQuestion,
  type GuideAction,
  type AssistantResponse,
} from "@/lib/knowledgeBase";

const SUGGESTED_PROMPTS = [
  { label: "About Vishesh", prompt: "Who is Vishesh Singh?" },
  { label: "AquaAlert", prompt: "Explain AquaAlert." },
  {
    label: "Study assistant",
    prompt: "Which technologies are used in the AI-Powered Study Assistant?",
  },
  {
    label: "Box cricket",
    prompt:
      "How does the Box Cricket booking system prevent duplicate bookings?",
  },
  { label: "HabitFlow", prompt: "Explain the HabitFlow similar-user feature." },
  { label: "Animation", prompt: "How does the scroll animation work?" },
  { label: "Contact", prompt: "How can I contact Vishesh?" },
];

type Message = AssistantResponse & { role: "user" | "guide" };

export function AskButton({ onAsk }: { onAsk: () => void }) {
  return (
    <button
      type="button"
      aria-label="Ask"
      aria-haspopup="dialog"
      aria-controls="portfolio-guide"
      onClick={onAsk}
      className="ask-trigger"
    >
      <MessageCircle size={17} aria-hidden="true" />
      <span>Ask</span>
    </button>
  );
}

export default function AIAssistant({
  dialog,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
}) {
  const [online, setOnline] = useState(false);
  const [pending, setPending] = useState(false);
  const { portfolio, enterSection, openContactWithPrefill, openProjectDetail } =
    useWorld();
  const editor = useRef<HTMLTextAreaElement>(null);
  const topics = useRef<HTMLDetailsElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");
  const [lastTopic, setLastTopic] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, pending]);

  useEffect(() => {
    const modal = dialog.current;
    const view = window.visualViewport;
    if (!modal || !view) return;
    // Mobile keyboards can cover a fixed dialog without changing the layout viewport.
    const fit = () => {
      if (!modal.open) return;
      if (view.scale === 1 && view.height < window.innerHeight - 60) {
        modal.style.maxHeight = `${Math.max(0, view.height - 12)}px`;
        modal.style.top = `${view.offsetTop + 6}px`;
        modal.style.bottom = "auto";
      } else {
        modal.style.removeProperty("top");
        modal.style.removeProperty("bottom");
        modal.style.removeProperty("max-height");
      }
    };
    modal.addEventListener("toggle", fit);
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      modal.removeEventListener("toggle", fit);
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, [dialog]);

  async function send(question: string) {
    const content = question.trim();
    if (!content || pending) return;
    const { response, newTopic } = answerPortfolioQuestion(content, lastTopic);
    if (topics.current) topics.current.open = false;
    editor.current?.focus({ preventScroll: true });
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content }]);
    let reply = response.content;
    if (online) {
      setPending(true);
      try {
        const result = await fetch("/api/portfolio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "ask", question: content }),
        });
        if (!result.ok) throw Error();
        reply = "AI · " + (await result.json()).answer;
      } catch {
        reply = "AI unavailable. Local guide · " + reply;
      } finally {
        setPending(false);
      }
    }
    setMessages((prev) => [
      ...prev,
      { ...response, content: reply, role: "guide" },
    ]);
    setLastTopic(newTopic);
  }

  function navigate(action: GuideAction) {
    dialog.current?.close();
    if (action.actionType === "project") openProjectDetail(action.payload);
    else if (action.actionType === "contact")
      openContactWithPrefill({ subject: action.payload });
    else if (action.actionType !== "resume") enterSection(action.actionType);
  }

  function promptButton({ label, prompt }: (typeof SUGGESTED_PROMPTS)[number]) {
    return (
      <button
        key={label}
        type="button"
        disabled={pending}
        title={prompt}
        onClick={() => send(prompt)}
      >
        {label}
        <ArrowUpRight size={15} aria-hidden="true" />
      </button>
    );
  }
  const welcome = !messages.length;
  return (
    <dialog
      ref={dialog}
      id="portfolio-guide"
      aria-labelledby="guide-title"
      className="guide-modal"
      onToggle={(event) => {
        if (!event.currentTarget.open) return;
        if (matchMedia("(pointer:fine)").matches)
          editor.current?.focus({ preventScroll: true });
        if (log.current && !welcome)
          log.current.scrollTop = log.current.scrollHeight;
      }}
    >
      <header>
        <div className="guide-mark">
          <MessageCircle size={20} aria-hidden="true" />
        </div>
        <div>
          <h2 id="guide-title">Portfolio guide</h2>
          <p>
            {online
              ? "AI answers can contain mistakes"
              : "Answers from this portfolio"}
          </p>
        </div>
        <button
          type="button"
          className="round"
          aria-label="Close guide"
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden="true" size={20} />
        </button>
      </header>
      <div
        className="guide-history"
        ref={log}
        role="log"
        aria-label="Conversation"
        tabIndex={0}
      >
        {welcome && (
          <div className="guide-intro">
            <h3>
              What would you <em>like to know?</em>
            </h3>
            <p>Ask about Vishesh’s projects, experience or skills.</p>
            <div className="guide-topics">
              {SUGGESTED_PROMPTS.slice(0, 6).map(promptButton)}
            </div>
            <div className="guide-actions">
              <button
                onClick={() =>
                  navigate({ label: "Skills", actionType: "tree" })
                }
              >
                Explore skills <ArrowUpRight size={15} aria-hidden="true" />
              </button>
              <a href={personalInfo.resumePath} download>
                Resume <Download size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
        {messages.map((message, index) => (
          <div className={`guide-message ${message.role}`} key={index}>
            <span className="sr-only">
              {message.role === "user" ? "You" : "Portfolio guide"}
            </span>
            <p>{message.content}</p>
            {message.actions?.length ? (
              <div className="guide-actions">
                <DemoLink url={message.demoUrl} />
                {message.actions.map((action) =>
                  action.actionType === "resume" ? (
                    <a
                      key={action.label}
                      href={personalInfo.resumePath}
                      download
                    >
                      {action.label}
                      <Download size={15} aria-hidden="true" />
                    </a>
                  ) : (
                    <button key={action.label} onClick={() => navigate(action)}>
                      {action.label}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>
                  ),
                )}
              </div>
            ) : null}
          </div>
        ))}
        {pending && <p role="status">Preparing an answer…</p>}
      </div>
      <div className="guide-controls">
        {!welcome && (
          <details ref={topics}>
            <summary>
              Suggested topics <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="guide-topics">
              {SUGGESTED_PROMPTS.map(promptButton)}
            </div>
          </details>
        )}
        {portfolio.ai && (
          <label className="guide-provider">
            <input
              type="checkbox"
              checked={online}
              disabled={pending}
              onChange={(e) => setOnline(e.target.checked)}
            />
            Send each new question to OpenAI
          </label>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
        >
          <textarea
            ref={editor}
            rows={1}
            aria-label="Ask about the portfolio"
            placeholder="Ask a question…"
            maxLength={500}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                send(input);
              }
            }}
          />
          <button
            type="submit"
            aria-label="Send question"
            className="round"
            disabled={pending || !input.trim()}
          >
            <ArrowUp size={20} aria-hidden="true" />
          </button>
        </form>
      </div>
    </dialog>
  );
}
