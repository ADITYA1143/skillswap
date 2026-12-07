import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { SocketContext } from "./socketContextObject";
import { useAuth } from "../hooks/useAuth";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id || user?._id || null;

  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState(() => new Set());

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!userId || !token) {
      return undefined;
    }

    const client = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    client.on("connect", () => {
      setSocket(client);
      setConnected(true);
    });

    client.on("disconnect", () => {
      setConnected(false);
    });

    client.on("presence:list", ({ onlineUserIds: list = [] } = {}) => {
      setOnlineUserIds(new Set(list));
    });

    client.on("presence:update", ({ userId: targetId, online } = {}) => {
      if (!targetId) return;
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        if (online) next.add(targetId);
        else next.delete(targetId);
        return next;
      });
    });

    return () => {
      client.disconnect();
      setSocket(null);
      setConnected(false);
      setOnlineUserIds(new Set());
    };
  }, [userId]);

  return (
    <SocketContext.Provider value={{ socket, connected, onlineUserIds }}>
      {children}
    </SocketContext.Provider>
  );
};
