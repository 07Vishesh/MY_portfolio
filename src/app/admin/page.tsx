"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fields, type Copy } from "@/lib/content";

type Dashboard = {
  copy: Copy;
  counts: Record<string, number>;
  analytics: boolean;
};
export default function Admin() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [data, setData] = useState<Dashboard | null>(null);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  async function submit() {
    if (pending) return;
    setPending(true);
    setStatus("");
    try {
      const result = await fetch("/api/portfolio", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          data ? { action: "publish", copy: data.copy } : { action: "admin" },
        ),
      });
      if (!result.ok) {
        setStatus(
          result.status === 401
            ? "Check the admin token and server settings."
            : result.status === 400
              ? "Complete all fields within the character limits."
              : "The dashboard is unavailable. Try again later.",
        );
        return;
      }
      setData(await result.json());
      if (data) {
        router.refresh();
        setStatus("Saved. Reload the portfolio to see the new copy.");
      }
    } catch {
      setStatus("Unable to reach the server.");
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="max-w-3xl mx-auto p-6 sm:p-12">
      <Link href="/" prefetch={false} className="underline">
        ← Portfolio
      </Link>
      <h1 className="my-7 text-5xl" style={{ fontFamily: "var(--display)" }}>
        Portfolio editor
      </h1>
      {data && (
        <section className="border-y border-current/25 py-5 mb-6">
          <h2 className="text-xl mb-3">Section views</h2>
          {data.analytics ? (
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Object.entries(data.counts).map(([key, value]) => (
                <div key={key} className="flex justify-between gap-2 pr-4">
                  <dt className="capitalize">{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>Analytics are off.</p>
          )}
        </section>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <fieldset disabled={pending} className="space-y-5">
          {data ? (
            fields.map(({ key, label, limit }) => (
              <label key={key} className="block">
                {label}
                <textarea
                  className="block border border-current/30 w-full rounded-lg p-3 mt-1"
                  rows={limit > 100 ? 3 : 1}
                  required
                  maxLength={limit}
                  value={data.copy[key]}
                  onChange={(event) =>
                    setData({
                      ...data,
                      copy: { ...data.copy, [key]: event.target.value },
                    })
                  }
                />
              </label>
            ))
          ) : (
            <label className="block">
              Admin token
              <input
                className="block border border-current/30 p-3 mt-2 w-full rounded-lg"
                type="password"
                autoComplete="off"
                value={token}
                required
                onChange={(event) => setToken(event.target.value)}
              />
            </label>
          )}
          <button className="rounded-full bg-[var(--text-primary)] text-[var(--bg-color)] py-3 px-6">
            {pending ? "Working…" : data ? "Save changes" : "Sign in"}
          </button>
          {data && (
            <button
              className="ml-5 underline"
              type="button"
              onClick={() => {
                setData(null);
                setToken("");
                setStatus("");
              }}
            >
              Sign out
            </button>
          )}
        </fieldset>
      </form>
      <p role="status" className="mt-3">
        {status}
      </p>
    </main>
  );
}
