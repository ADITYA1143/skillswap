import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCheck, Send } from "lucide-react";
import Avatar from "./Avatar";

const formatTime = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

function ChatWindow({
  conversation,
  messages = [],
  currentUserId,
  isPeerOnline = false,
  isPeerTyping = false,
  loading = false,
  error = "",
  onSendMessage,
  onTypingChange,
  onBackMobile,
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const typingTimerRef = useRef(null);
  const typingActiveRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isPeerTyping]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }
      if (typingActiveRef.current) {
        onTypingChange?.(false);
      }
    };
  }, [conversation?.id, onTypingChange]);

  const peer = conversation?.peer;
  const isConnectionActive = conversation?.connectionStatus !== "Ended";

  const handleDraftChange = (value) => {
    setDraft(value);
    if (!isConnectionActive) return;

    if (!typingActiveRef.current && value.trim()) {
      typingActiveRef.current = true;
      onTypingChange?.(true);
    }

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    typingTimerRef.current = setTimeout(() => {
      if (typingActiveRef.current) {
        typingActiveRef.current = false;
        onTypingChange?.(false);
      }
    }, 1500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || sending || !isConnectionActive) return;

    if (typingActiveRef.current) {
      typingActiveRef.current = false;
      onTypingChange?.(false);
    }

    setSending(true);
    try {
      await onSendMessage?.(content);
      setDraft("");
    } finally {
      setSending(false);
    }
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-canvas">
        <p className="font-display text-sm font-semibold text-ink">
          Select a conversation to start messaging
        </p>
        <p className="mt-1 text-xs text-ink-secondary max-w-sm">
          Private chat is available with all your accepted SkillSwap learning
          partners.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full min-h-0">
      {/* Chat Header */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-line bg-surface flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBackMobile && (
            <button
              type="button"
              onClick={onBackMobile}
              aria-label="Back to conversations"
              className="md:hidden rounded-lg p-1.5 text-ink-secondary hover:text-ink hover:bg-surface-muted transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div className="relative">
            <Avatar name={peer?.name} src={peer?.avatar} size="md" />
            <span
              title={isPeerOnline ? "Online" : "Offline"}
              className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-surface ${
                isPeerOnline ? "bg-emerald-500" : "bg-line-strong"
              }`}
            />
          </div>
          <div className="min-w-0">
            <Link
              to={`/users/${peer?.id || peer?._id}`}
              className="font-display text-sm font-bold text-ink hover:text-cobalt-700 dark:hover:text-cobalt-300 truncate block"
            >
              {peer?.name}
            </Link>
            <p className="text-xs text-ink-secondary">
              {isPeerTyping ? (
                <span className="text-cobalt-700 dark:text-cobalt-300 font-medium">
                  Typing...
                </span>
              ) : isPeerOnline ? (
                <span className="text-semantic-success dark:text-emerald-300 font-medium">
                  Online
                </span>
              ) : (
                "Offline"
              )}
            </p>
          </div>
        </div>

        <Link
          to={`/users/${peer?.id || peer?._id}`}
          className="text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline shrink-0"
        >
          View Profile
        </Link>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 bg-canvas">
        {loading && (
          <div className="py-8 text-center text-sm text-ink-secondary">
            Loading conversation history...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 p-3 text-sm text-semantic-error dark:text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && messages.length === 0 && (
          <div className="py-12 text-center text-sm text-ink-secondary">
            No messages yet. Say hello to {peer?.name?.split(" ")[0]} and plan
            your first skill swap!
          </div>
        )}

        {messages.map((msg) => {
          const isMine = msg.senderId === currentUserId;
          const isRead =
            isMine &&
            Array.isArray(msg.readBy) &&
            msg.readBy.some((id) => id !== currentUserId);

          return (
            <div
              key={msg.id}
              className={`flex ${isMine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[78%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                  isMine
                    ? "bg-cobalt-700 dark:bg-cobalt-500 text-white rounded-br-sm"
                    : "bg-surface text-ink border border-line rounded-bl-sm"
                }`}
              >
                <p className="whitespace-pre-wrap break-words leading-relaxed">
                  {msg.content}
                </p>
                <div
                  className={`mt-1 flex items-center justify-end gap-1 font-mono text-[10px] tabular-nums ${
                    isMine ? "text-indigo-100" : "text-ink-muted"
                  }`}
                >
                  <span>{formatTime(msg.createdAt)}</span>
                  {isMine && (
                    <CheckCheck
                      className={`h-3 w-3 ${
                        isRead ? "text-botanical-300" : "opacity-65"
                      }`}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isPeerTyping && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-surface border border-line px-4 py-2 text-xs text-ink-secondary italic">
              {peer?.name?.split(" ")[0]} is typing...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      {isConnectionActive ? (
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-line bg-surface flex items-center gap-2.5"
        >
          <input
            type="text"
            maxLength={2000}
            value={draft}
            onChange={(e) => handleDraftChange(e.target.value)}
            placeholder={`Message ${peer?.name?.split(" ")[0]}...`}
            className="flex-1 rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted hover:border-line-strong focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-cobalt-600/20"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            aria-label="Send message"
            className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 disabled:opacity-50 shadow-xs transition shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      ) : (
        <div className="p-3.5 border-t border-line bg-surface-muted text-center text-xs text-ink-secondary">
          This connection has ended. Conversation is read-only.
        </div>
      )}
    </div>
  );
}

export default ChatWindow;
