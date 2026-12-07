import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MessageSquare, Wifi, WifiOff } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import ChatWindow from "../components/ChatWindow";

function Messages() {
  const { user } = useAuth();
  const currentUserId = user?.id || user?._id || "";
  const { socket, connected, onlineUserIds } = useSocket();
  const [searchParams] = useSearchParams();
  const requestedConvId = searchParams.get("conversationId");

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(requestedConvId || null);
  const [messages, setMessages] = useState([]);
  const [typingByConv, setTypingByConv] = useState({});
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [error, setError] = useState("");
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(requestedConvId));

  useEffect(() => {
    let isMounted = true;

    API.get("/conversations")
      .then((res) => {
        if (!isMounted) return;
        const list = res.data?.conversations || [];
        setConversations(list);
        setActiveConvId((prev) => {
          if (requestedConvId && list.some((c) => c.id === requestedConvId)) {
            return requestedConvId;
          }
          if (prev && list.some((c) => c.id === prev)) {
            return prev;
          }
          return list[0]?.id || null;
        });
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load conversations."
        );
      })
      .finally(() => {
        if (isMounted) setLoadingConvs(false);
      });

    return () => {
      isMounted = false;
    };
  }, [requestedConvId]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConvId) || null,
    [conversations, activeConvId]
  );

  useEffect(() => {
    if (!activeConvId) return undefined;
    let isMounted = true;

    API.get(`/messages/${activeConvId}`)
      .then((res) => {
        if (!isMounted) return;
        setMessages(res.data?.messages || []);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConvId ? { ...c, unreadCount: 0 } : c
          )
        );
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load message history."
        );
      })
      .finally(() => {
        if (isMounted) setLoadingMsgs(false);
      });

    if (socket) {
      socket.emit("conversation:join", activeConvId);
    }

    return () => {
      isMounted = false;
      if (socket) {
        socket.emit("conversation:leave", activeConvId);
      }
    };
  }, [activeConvId, socket]);

  useEffect(() => {
    if (!socket) return undefined;

    const handleNewMessage = (incoming) => {
      if (incoming.conversationId === activeConvId) {
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
        );

        if (incoming.senderId !== currentUserId) {
          socket.emit("message:read", { conversationId: activeConvId });
        }
      }
    };

    const handleConversationUpdated = ({
      conversationId,
      lastMessage,
    } = {}) => {
      if (!conversationId || !lastMessage) return;
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== conversationId) return c;
          const isIncomingUnread =
            conversationId !== activeConvId &&
            lastMessage.senderId !== currentUserId;
          return {
            ...c,
            lastMessage: {
              text: lastMessage.content,
              senderId: lastMessage.senderId,
              sentAt: lastMessage.createdAt,
            },
            lastMessageAt: lastMessage.createdAt,
            unreadCount: isIncomingUnread ? (c.unreadCount || 0) + 1 : 0,
          };
        });
        return [...updated].sort(
          (a, b) =>
            new Date(b.lastMessageAt || 0).getTime() -
            new Date(a.lastMessageAt || 0).getTime()
        );
      });
    };

    const handleTypingUpdate = ({ conversationId, userId, isTyping } = {}) => {
      if (!conversationId || userId === currentUserId) return;
      setTypingByConv((prev) => ({ ...prev, [conversationId]: Boolean(isTyping) }));
    };

    const handleMessagesRead = ({ conversationId, readerId } = {}) => {
      if (conversationId !== activeConvId || !readerId) return;
      setMessages((prev) =>
        prev.map((m) =>
          m.readBy?.includes(readerId)
            ? m
            : { ...m, readBy: [...(m.readBy || []), readerId] }
        )
      );
    };

    socket.on("message:new", handleNewMessage);
    socket.on("conversation:updated", handleConversationUpdated);
    socket.on("typing:update", handleTypingUpdate);
    socket.on("message:read", handleMessagesRead);

    return () => {
      socket.off("message:new", handleNewMessage);
      socket.off("conversation:updated", handleConversationUpdated);
      socket.off("typing:update", handleTypingUpdate);
      socket.off("message:read", handleMessagesRead);
    };
  }, [socket, activeConvId, currentUserId]);

  const handleSelectConversation = (convId) => {
    setLoadingMsgs(true);
    setActiveConvId(convId);
    setMobileShowChat(true);
  };

  const handleSendMessage = async (content) => {
    if (!activeConvId) return;

    if (socket && connected) {
      await new Promise((resolve, reject) => {
        socket.emit(
          "message:send",
          { conversationId: activeConvId, content },
          (ack) => {
            if (ack?.ok) {
              resolve(ack.message);
            } else {
              reject(new Error(ack?.message || "Failed to send message"));
            }
          }
        );
      }).catch(async () => {
        const res = await API.post(`/messages/${activeConvId}`, { content });
        const msg = res.data?.message;
        if (msg) {
          setMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
          );
        }
      });
      return;
    }

    const res = await API.post(`/messages/${activeConvId}`, { content });
    const msg = res.data?.message;
    if (msg) {
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
      );
    }
  };

  const handleTypingChange = (isTyping) => {
    if (!socket || !connected || !activeConvId) return;
    socket.emit(isTyping ? "typing:start" : "typing:stop", {
      conversationId: activeConvId,
    });
  };

  const activePeerId =
    activeConversation?.peer?.id || activeConversation?.peer?._id;

  return (
    <AppLayout
      title="Messages"
      subtitle="Real-time private chat with your SkillSwap connections"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-end text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium border ${
              connected
                ? "bg-emerald-50 text-semantic-success border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                : "bg-surface-muted text-ink-secondary border-line"
            }`}
          >
            {connected ? (
              <>
                <Wifi className="h-3.5 w-3.5" />
                Live Socket Connected
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                Connecting / REST Fallback
              </>
            )}
          </span>
        </div>

        <div className="rounded-2xl border border-line bg-surface shadow-card overflow-hidden h-[calc(100vh-14rem)] min-h-[480px] flex">
          {/* Conversations Sidebar */}
          <aside
            className={`w-full md:w-80 border-r border-line flex flex-col bg-surface ${
              mobileShowChat ? "hidden md:flex" : "flex"
            }`}
          >
            <div className="px-4 py-3.5 border-b border-line flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-ink">
                Conversations ({conversations.length})
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-line/80">
              {loadingConvs && (
                <div className="p-6 text-center text-xs text-ink-secondary">
                  Loading conversations...
                </div>
              )}

              {!loadingConvs && conversations.length === 0 && (
                <div className="p-6 text-center space-y-2.5">
                  <MessageSquare className="h-7 w-7 text-ink-muted mx-auto" />
                  <p className="font-display text-sm font-semibold text-ink">
                    No conversations yet
                  </p>
                  <p className="text-xs text-ink-secondary">
                    Open a connection and click Message to start chatting.
                  </p>
                  <Link
                    to="/connections"
                    className="inline-block rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
                  >
                    Go to Connections
                  </Link>
                </div>
              )}

              {conversations.map((conv) => {
                const peer = conv.peer;
                const peerId = peer?.id || peer?._id;
                const isSelected = conv.id === activeConvId;
                const isOnline = onlineUserIds.has(peerId);

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv.id)}
                    className={`w-full px-4 py-3.5 text-left flex items-start gap-3 transition ${
                      isSelected
                        ? "bg-cobalt-50/75 dark:bg-cobalt-950/60 border-l-2 border-l-cobalt-700 dark:border-l-cobalt-400"
                        : "hover:bg-surface-muted"
                    }`}
                  >
                    <div className="relative shrink-0">
                      <Avatar name={peer?.name} src={peer?.avatar} size="md" />
                      <span
                        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-surface ${
                          isOnline ? "bg-emerald-500" : "bg-line-strong"
                        }`}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-ink truncate">
                          {peer?.name}
                        </span>
                        {conv.unreadCount > 0 && (
                          <span className="rounded-full bg-cobalt-700 dark:bg-cobalt-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white tabular-nums shrink-0">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-secondary truncate">
                        {typingByConv[conv.id]
                          ? "Typing..."
                          : conv.lastMessage?.text || "Start the conversation"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Chat Window */}
          <div
            className={`flex-1 flex flex-col min-w-0 ${
              mobileShowChat ? "flex" : "hidden md:flex"
            }`}
          >
            <ChatWindow
              conversation={activeConversation}
              messages={messages}
              currentUserId={currentUserId}
              isPeerOnline={onlineUserIds.has(activePeerId)}
              isPeerTyping={Boolean(typingByConv[activeConvId])}
              loading={loadingMsgs}
              error={error}
              onSendMessage={handleSendMessage}
              onTypingChange={handleTypingChange}
              onBackMobile={() => setMobileShowChat(false)}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default Messages;
