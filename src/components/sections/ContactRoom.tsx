"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Copy, Download, Check, X } from "lucide-react";
import { useWorld } from "@/lib/WorldContext";
import { personalInfo } from "@/lib/data";
import { validContactEmail, limits } from "@/lib/contact";

const fields = [
  { key: "name", label: "Your name", hint: "Full name" },
  { key: "email", label: "Email address", hint: "you@example.com" },
  { key: "subject", label: "Subject", hint: "Role, project or question" },
  { key: "message", label: "Message", hint: "What would you like to discuss?" },
] as const;
type Field = (typeof fields)[number]["key"];
type Errors = Partial<Record<Field, string>>;

function validate(field: Field, value: string) {
  const text = value.trim();
  if (!text && field !== "subject")
    return {
      name: "Enter your name.",
      email: "Enter your email address.",
      message: "Write a message.",
    }[field];
  if (field === "email" && !validContactEmail(text))
    return "Use an email address such as name@example.com.";
  if (value.length > limits[field])
    return `Use ${limits[field]} characters or fewer.`;
}

export default function ContactRoom() {
  const { portfolio, exitSection, state, draft, setDraft } = useWorld();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [notice, setNotice] = useState("");
  const [addressNotice, setAddressNotice] = useState("");
  const [manualCopy, setManualCopy] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const [undo, setUndo] = useState<typeof draft | null>(null);
  const values = {
    ...draft,
    subject: draft.subject ?? state.contactPrefill?.subject ?? "",
  };
  const topic = values.subject.trim() || `Message from ${draft.name.trim()}`;
  const body = `Name: ${draft.name.trim()}\nEmail: ${draft.email.trim()}\n\n${draft.message.trim()}`;
  const showSummary = submitted && fields.some(({ key }) => errors[key]);

  async function copy(address: boolean) {
    const text = address ? personalInfo.email : `${topic}\n\n${body}`;
    const report = address ? setAddressNotice : setNotice;
    try {
      await navigator.clipboard.writeText(text);
      report(address ? "Email address copied." : "Message copied.");
      if (!address) setManualCopy("");
    } catch {
      report(
        address
          ? "Select the email address to copy it."
          : "Select and copy the text below.",
      );
      if (!address) setManualCopy(text);
    }
  }
  function edit(key: Field, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key])
      setErrors((prev) => ({ ...prev, [key]: validate(key, value) }));
    setNotice("");
    setSent(false);
    setManualCopy("");
    setUndo(null);
  }
  function reset() {
    if (sending) return;
    setDraft(undo ?? { name: "", email: "", subject: "", message: "" });
    setNotice(undo ? "Draft restored." : "Draft cleared.");
    setUndo(undo ? null : draft);
    setErrors({});
    setSubmitted(false);
    setSent(false);
    setManualCopy("");
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || sent) return;
    const next: Errors = {};
    for (const { key } of fields) {
      const error = validate(key, values[key]);
      if (error) next[key] = error;
    }
    setSubmitted(true);
    setErrors(next);
    setManualCopy("");
    setNotice("");
    if (Object.keys(next).length) {
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    if (!portfolio.mail) {
      setNotice(
        "Finish sending in your email app. If it didn’t open, copy your message and email me directly.",
      );
      window.location.assign(
        `mailto:${personalInfo.email}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(body)}`,
      );
      return;
    }
    setSending(true);
    try {
      const result = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, subject: topic, action: "mail" }),
      });
      if (result.status === 429) {
        setNotice(
          "Please wait a minute before sending again. Your draft is still here.",
        );
        return;
      }
      if (!result.ok) throw Error();
      setSent(true);
      setNotice("Your message was accepted for delivery.");
    } catch {
      setNotice(
        "Delivery could not be confirmed. Copy your message and email me directly.",
      );
    } finally {
      setSending(false);
    }
  }
  return (
    <section className="contact-view" aria-labelledby="contact-title">
      <div className="contact-top">
        <p className="section-label caption">
          04 <i /> Contact
        </p>
        <button type="button" className="menu-btn" onClick={exitSection}>
          Close <X size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="contact-grid">
        <div className="contact-intro">
          <h1 id="contact-title">
            Get in <em>touch.</em>
          </h1>
          <p>
            Hiring for a role or planning a project? Tell me what you’re working
            on.
          </p>
          <div className="contact-email">
            <a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
            <button
              type="button"
              aria-label="Copy email address"
              title="Copy email address"
              onClick={() => copy(true)}
            >
              {addressNotice === "Email address copied." ? (
                <Check size={18} />
              ) : (
                <Copy size={17} />
              )}
            </button>
          </div>
          <span role="status" className="contact-copy-result">
            {addressNotice}
          </span>
        </div>
        <form className="contact-form" noValidate onSubmit={submit}>
          {showSummary && (
            <div
              className="contact-summary"
              tabIndex={-1}
              ref={summary}
              role="group"
              aria-labelledby="contact-errors"
            >
              <strong id="contact-errors">Check the highlighted fields</strong>
              {fields.map(
                ({ key, label }) =>
                  errors[key] && (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        document.getElementById("contact-" + key)?.focus()
                      }
                    >
                      {label}
                    </button>
                  ),
              )}
            </div>
          )}
          {fields.map(({ key, label, hint }) => {
            const id = "contact-" + key;
            const props = {
              id,
              name: key,
              required: key !== "subject",
              readOnly: sending,
              maxLength: limits[key],
              value: values[key],
              placeholder: hint,
              "aria-invalid": !!errors[key],
              "aria-describedby": errors[key] ? id + "-error" : undefined,
              onChange: (
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
              ) => edit(key, e.target.value),
              onBlur: () => {
                if (values[key])
                  setErrors((prev) => ({
                    ...prev,
                    [key]: validate(key, values[key]),
                  }));
              },
            };
            return (
              <div className={`contact-field field-${key}`} key={key}>
                <div>
                  <label htmlFor={id}>{label}</label>
                  {key === "subject" && <small>Optional</small>}
                  {key === "message" && (
                    <small>
                      {values.message.length} / {limits.message}
                    </small>
                  )}
                </div>
                {key === "message" ? (
                  <textarea rows={5} {...props} />
                ) : (
                  <input
                    {...props}
                    type={key === "email" ? "email" : "text"}
                    autoComplete={key === "subject" ? "off" : key}
                  />
                )}
                {errors[key] && <p id={id + "-error"}>{errors[key]}</p>}
              </div>
            );
          })}
          <p className="delivery-note">
            {portfolio.mail
              ? "Your message goes directly to Vishesh via Resend."
              : "This opens a draft in your email app. You can review it before sending."}
          </p>
          <div className="contact-buttons">
            <button type="submit" className="pearl" disabled={sending || sent}>
              {sending
                ? "Sending…"
                : sent
                  ? "Accepted for delivery"
                  : portfolio.mail
                    ? "Send email"
                    : "Open email draft"}
              {sent ? (
                <Check size={18} aria-hidden="true" />
              ) : (
                <ArrowUpRight size={18} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => copy(false)}
              disabled={sending || !draft.message.trim()}
            >
              Copy message
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={
                sending || (!undo && !Object.values(values).some(Boolean))
              }
            >
              {undo ? "Undo clear" : "Clear draft"}
            </button>
          </div>
          <p role="status" className="contact-feedback">
            {notice}
          </p>
          {manualCopy && (
            <textarea
              aria-label="Message to copy"
              readOnly
              value={manualCopy}
              rows={5}
              onFocus={(e) => e.target.select()}
            />
          )}
        </form>
        <div className="contact-links">
          {(
            [
              ["LinkedIn", personalInfo.linkedin],
              ["GitHub", personalInfo.github],
              ["LeetCode", personalInfo.leetcode],
            ] as const
          ).map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noreferrer">
              {label}
              <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          ))}
          <a download href={personalInfo.resumePath}>
            Resume
            <Download size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
