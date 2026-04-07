"use client";

import { FormEvent, useMemo, useState } from "react";

type NotificationStatus = {
  status: string;
  retry: number;
  recipientEmail: string;
  subject: string;
};

type HistoryEntry = {
  direction: string;
  status: string;
  errorMessage?: string | null;
  timestamp?: string;
};

type NotificationHistory = {
  id: string;
  status: string;
  retry: number;
  recipientEmail: string;
  subject: string;
  sentCount?: number;
  history: HistoryEntry[];
};

type CreatePayload = {
  clientRequestId: string;
  userId: string;
  recipientEmail: string;
  subject: string;
  message: string;
  priority: string;
};

const defaultForm: CreatePayload = {
  clientRequestId: "req-1001",
  userId: "user-1",
  recipientEmail: "",
  subject: "Welcome",
  message: "Hello from Omni",
  priority: "high",
};

const statusColorMap: Record<string, string> = {
  DELIVERED: "bg-emerald-100 text-emerald-800",
  SENT: "bg-emerald-100 text-emerald-800",
  QUEUED: "bg-amber-100 text-amber-800",
  RECEIVED: "bg-sky-100 text-sky-800",
  FAILED: "bg-red-100 text-red-800",
  RETRY_FAILED: "bg-red-100 text-red-800",
};

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (typeof payload === "string") {
      throw new Error(payload || "Request failed.");
    }
    throw new Error(payload?.error || "Request failed.");
  }

  return payload as T;
}

export default function Home() {
  const [form, setForm] = useState<CreatePayload>(defaultForm);
  const [notificationId, setNotificationId] = useState("");
  const [statusData, setStatusData] = useState<NotificationStatus | null>(null);
  const [historyData, setHistoryData] = useState<NotificationHistory | null>(null);
  const [lastCreatedId, setLastCreatedId] = useState("");
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [loadingResend, setLoadingResend] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const timeline = useMemo(() => historyData?.history ?? [], [historyData]);

  function updateField<K extends keyof CreatePayload>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoadingCreate(true);

    try {
      const payload = {
        ...form,
        clientRequestId: form.clientRequestId.trim(),
        userId: form.userId.trim(),
        recipientEmail: form.recipientEmail.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        priority: form.priority.trim().toLowerCase(),
      };

      const created = await requestJson<{ id: string }>("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setLastCreatedId(created.id);
      setNotificationId(created.id);
      setSuccess(`Notification queued successfully. ID: ${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create notification.");
    } finally {
      setLoadingCreate(false);
    }
  }

  async function fetchStatus() {
    if (!notificationId.trim()) {
      setError("Enter a notification ID first.");
      return;
    }

    setError("");
    setSuccess("");
    setLoadingStatus(true);

    try {
      const result = await requestJson<NotificationStatus>(
        `/api/notify/${notificationId.trim()}/status`,
      );
      setStatusData(result);
      setSuccess("Latest delivery status fetched.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch status.");
      setStatusData(null);
    } finally {
      setLoadingStatus(false);
    }
  }

  async function resendNotification() {
    if (!notificationId.trim()) {
      setError("Enter a notification ID first.");
      return;
    }

    setError("");
    setSuccess("");
    setLoadingResend(true);

    try {
      await requestJson<{ id: string; status: string }>(
        `/api/notify/${notificationId.trim()}/resend`,
        { method: "POST" },
      );
      setSuccess("Notification re-queued for delivery.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend notification.");
    } finally {
      setLoadingResend(false);
    }
  }

  async function fetchHistory() {
    if (!notificationId.trim()) {
      setError("Enter a notification ID first.");
      return;
    }

    setError("");
    setSuccess("");
    setLoadingHistory(true);

    try {
      const result = await requestJson<NotificationHistory>(
        `/api/notify/${notificationId.trim()}/history`,
      );
      setHistoryData(result);
      setSuccess("Audit timeline loaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch history.");
      setHistoryData(null);
    } finally {
      setLoadingHistory(false);
    }
  }

  const currentStatus = statusData?.status || historyData?.status || "UNKNOWN";
  const statusClass =
    statusColorMap[currentStatus.toUpperCase()] || "bg-stone-200 text-stone-800";

  return (
    <div className="page-atmosphere min-h-screen px-4 py-8 md:px-8 lg:px-12">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="panel fade-in-up overflow-hidden p-6 md:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
                Omni Mail Center
              </p>
              <h1 className="title-font text-3xl leading-tight md:text-5xl">
                Send and Track Emails Easily
              </h1>
              <p className="max-w-2xl text-sm text-[var(--muted)] md:text-base">
                Create an email notification, check delivery, resend when needed, and view the
                complete activity timeline in one simple dashboard.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:w-[430px]">
              <div className="soft-card px-3 py-2">
                <p className="text-xs text-[var(--muted)]">Step 1</p>
                <p className="text-sm font-semibold">Create message</p>
              </div>
              <div className="soft-card px-3 py-2">
                <p className="text-xs text-[var(--muted)]">Step 2</p>
                <p className="text-sm font-semibold">Check status</p>
              </div>
              <div className="soft-card px-3 py-2">
                <p className="text-xs text-[var(--muted)]">Step 3</p>
                <p className="text-sm font-semibold">View history</p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="panel fade-in-up p-6" style={{ animationDelay: "60ms" }}>
            <div className="flex items-center gap-2">
              <span className="step-chip">1</span>
              <h2 className="title-font text-2xl">Send a New Email</h2>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Fill in the details below and click send.
            </p>

            <form className="mt-5 space-y-4" onSubmit={submitCreate}>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-1.5 text-sm">
                  <span>Request ID</span>
                  <input
                    className="input-field"
                    value={form.clientRequestId}
                    onChange={(e) => updateField("clientRequestId", e.target.value)}
                    required
                  />
                </label>
                <label className="space-y-1.5 text-sm">
                  <span>User ID</span>
                  <input
                    className="input-field"
                    value={form.userId}
                    onChange={(e) => updateField("userId", e.target.value)}
                    required
                  />
                </label>
              </div>

              <label className="space-y-1.5 text-sm">
                <span>Receiver Email</span>
                <input
                  type="email"
                  className="input-field"
                  value={form.recipientEmail}
                  onChange={(e) => updateField("recipientEmail", e.target.value)}
                  placeholder="receiver@example.com"
                  required
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-1.5 text-sm">
                  <span>Email Subject</span>
                  <input
                    className="input-field"
                    value={form.subject}
                    onChange={(e) => updateField("subject", e.target.value)}
                    required
                  />
                </label>
                <label className="space-y-1.5 text-sm">
                  <span>Priority</span>
                  <select
                    className="input-field"
                    value={form.priority}
                    onChange={(e) => updateField("priority", e.target.value)}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </label>
              </div>

              <label className="space-y-1.5 text-sm">
                <span>Message</span>
                <textarea
                  className="input-field min-h-32 resize-y"
                  value={form.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  required
                />
              </label>

              <button className="btn btn-primary w-full md:w-auto" disabled={loadingCreate}>
                {loadingCreate ? "Sending..." : "Send Email"}
              </button>
            </form>
          </article>

          <article className="panel fade-in-up p-6" style={{ animationDelay: "110ms" }}>
            <div className="flex items-center gap-2">
              <span className="step-chip">2</span>
              <h2 className="title-font text-2xl">Track an Existing Email</h2>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Paste your notification ID to view status, resend, or open full history.
            </p>

            <div className="mt-5 space-y-4">
              <label className="space-y-1.5 text-sm">
                <span>Notification ID</span>
                <input
                  className="input-field mono-font"
                  placeholder="a9f8f9f0-0000-1111-2222-123456789abc"
                  value={notificationId}
                  onChange={(e) => setNotificationId(e.target.value)}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-3">
                <button
                  className="btn btn-secondary"
                  onClick={fetchStatus}
                  disabled={loadingStatus}
                  type="button"
                >
                  {loadingStatus ? "Checking..." : "Check Status"}
                </button>
                <button
                  className="btn btn-soft-accent"
                  onClick={resendNotification}
                  disabled={loadingResend}
                  type="button"
                >
                  {loadingResend ? "Processing..." : "Resend Email"}
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={fetchHistory}
                  disabled={loadingHistory}
                  type="button"
                >
                  {loadingHistory ? "Loading..." : "Open History"}
                </button>
              </div>
            </div>

            {(success || error) && (
              <div
                className={`mt-5 rounded-xl border px-3 py-2 text-sm ${
                  error
                    ? "border-red-300 bg-red-50 text-red-800"
                    : "border-emerald-300 bg-emerald-50 text-emerald-800"
                }`}
              >
                {error || success}
              </div>
            )}

            <div className="soft-card mt-5 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="title-font text-lg">Latest Result</h3>
                <span className={`status-pill ${statusClass}`}>{currentStatus}</span>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[var(--muted)]">Receiver</dt>
                  <dd className="mono-font text-xs break-all">
                    {statusData?.recipientEmail || historyData?.recipientEmail || "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--muted)]">Subject</dt>
                  <dd>{statusData?.subject || historyData?.subject || "-"}</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted)]">Retries</dt>
                  <dd>{statusData?.retry ?? historyData?.retry ?? "-"}</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted)]">Delivered Count</dt>
                  <dd>{historyData?.sentCount ?? "-"}</dd>
                </div>
              </dl>
            </div>
          </article>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <article className="panel fade-in-up p-6" style={{ animationDelay: "150ms" }}>
            <h2 className="title-font text-2xl">How to Use</h2>
            <ol className="mt-4 space-y-4 text-sm text-[var(--muted)]">
              <li className="flex items-start gap-3">
                <span className="step-chip mt-0.5">1</span>
                <span>Use the send form to create a new email notification.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="step-chip mt-0.5">2</span>
                <span>Copy the generated notification ID.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="step-chip mt-0.5">3</span>
                <span>Use the tracking section to check status or resend.</span>
              </li>
            </ol>

            <div className="soft-card mt-5 p-3">
              <p className="text-xs text-[var(--muted)]">Most recent notification ID</p>
              <p className="mono-font mt-1 text-xs break-all">
                {lastCreatedId || "No notification sent from this screen yet."}
              </p>
            </div>
          </article>

          <article className="panel fade-in-up p-6" style={{ animationDelay: "190ms" }}>
            <div className="flex items-center gap-2">
              <span className="step-chip">3</span>
              <h2 className="title-font text-2xl">Email Activity Timeline</h2>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              See each incoming and outgoing event for the selected notification.
            </p>

            <div className="mt-5 space-y-3">
              {timeline.length === 0 && (
                <p className="soft-card p-4 text-sm text-[var(--muted)]">
                  Timeline will appear here after you click Open History.
                </p>
              )}

              {timeline.map((item, index) => {
                const color =
                  statusColorMap[item.status.toUpperCase()] || "bg-stone-200 text-stone-800";

                return (
                  <div
                    key={`${item.direction}-${item.status}-${index}`}
                    className="soft-card p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="mono-font text-xs text-[var(--muted)]">{item.direction}</p>
                        <p className="font-semibold">{item.status}</p>
                      </div>
                      <span className={`status-pill ${color}`}>{item.status}</span>
                    </div>

                    {item.errorMessage && (
                      <p className="mt-2 rounded-lg border border-red-300 bg-red-50 p-2 text-xs text-red-700">
                        {item.errorMessage}
                      </p>
                    )}

                    {item.timestamp && (
                      <p className="mono-font mt-2 text-[11px] text-[var(--muted)]">
                        {new Date(item.timestamp).toLocaleString()}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
