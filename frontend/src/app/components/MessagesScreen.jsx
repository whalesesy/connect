import { useState, useEffect, useRef } from "react";
import { ChevronLeft, Send, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api, getAuthToken } from "../services/api";
import { io } from "socket.io-client";
export function MessagesScreen({ initialConversation, clearInitialConversation }) {
  const { user } = useAuth();
  const userId = user?.id || user?._id;
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const loadConversations = async () => {
    try {
      const data = await api.get("/chat/conversations");
      if (data && data.length > 0) {
        setConversations(data);
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
    }
  };
  useEffect(() => {
    loadConversations();
  }, [user]);
  useEffect(() => {
    if (initialConversation) {
      setActiveChat(initialConversation);
      if (clearInitialConversation) {
        clearInitialConversation();
      }
    }
  }, [initialConversation]);
  const activeChatRef = useRef(activeChat);
  useEffect(() => {
    activeChatRef.current = activeChat;
  }, [activeChat]);

  useEffect(() => {
    if (!user) return;
    const token = getAuthToken();
    const socketUrl = window.location.port ? `${window.location.protocol}//${window.location.hostname}:5000` : "";
    const socket = io(socketUrl || "http://localhost:5000", {
      auth: { token }
    });

    socket.on("connect", () => {
      console.log("[Socket] Connected to server");
      if (activeChatRef.current) {
        socket.emit("join_room", activeChatRef.current._id);
      }
    });

    socket.on("receive_message", (newMsg) => {
      loadConversations();
      if (activeChatRef.current && newMsg.conversationId === activeChatRef.current._id) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === newMsg._id)) return prev;
          
          // Filter out optimistic duplicate messages
          const filtered = prev.filter(
            (m) => !(m.isOptimistic && m.senderId === newMsg.senderId && m.text === newMsg.text)
          );
          return [...filtered, newMsg];
        });
      }
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user]);

  useEffect(() => {
    if (!activeChat) {
      setMessages([]);
      return;
    }
    api.get(`/chat/messages/${activeChat._id}`).then((data) => {
      setMessages(data || []);
    }).catch((err) => {
      console.error("Error fetching messages:", err);
    });

    if (socketRef.current) {
      socketRef.current.emit("join_room", activeChat._id);
    }
  }, [activeChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = () => {
    if (!message.trim() || !socketRef.current || !activeChat || !user) return;
    const recipient = activeChat.participants.find((p) => p._id !== userId);
    if (!recipient) return;
    socketRef.current.emit("send_message", {
      conversationId: activeChat._id,
      receiverId: recipient._id,
      text: message.trim()
    });
    const tempId = Date.now().toString();
    const optimisticMessage = {
      _id: tempId,
      conversationId: activeChat._id,
      senderId: userId,
      receiverId: recipient._id,
      text: message.trim(),
      isOptimistic: true,
      createdAt: new Date().toISOString()
    };
    setMessages((prev) => [...prev, optimisticMessage]);
    setMessage("");
    setTimeout(loadConversations, 500);
  };
  const getRecipientInfo = (conv) => {
    if (!user) return { name: "Chat User", role: "User", img: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop" };
    const p = conv.participants.find((x) => x._id !== userId);
    if (!p) return { name: "Chat User", role: "User", img: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop" };
    const roleLabel = p.role === "alumni" ? "Alumni" : p.role === "admin" ? "Admin" : "Student";
    const nameStr = `${p.firstName} ${p.lastName}`;
    return {
      name: nameStr,
      role: roleLabel,
      img: p.profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop"
    };
  };
  const filteredConversations = conversations.filter((conv) => {
    const info = getRecipientInfo(conv);
    return info.name.toLowerCase().includes(searchQuery.toLowerCase());
  });
  if (activeChat) {
    const recipient = getRecipientInfo(activeChat);
    return <div className="flex flex-col h-full bg-slate-50">
        {
      /* Active Chat Header */
    }
        <div className="flex items-center gap-3 px-5 pt-10 pb-4" style={{ background: "#002868" }}>
          <button onClick={() => {
      setActiveChat(null);
      loadConversations();
    }} className="text-white">
            <ChevronLeft size={22} />
          </button>
          <img src={recipient.img} alt={recipient.name} className="w-9 h-9 rounded-full object-cover" />
          <div className="flex-1">
            <p className="text-white text-sm font-bold">{recipient.name}</p>
            <p className="text-xs" style={{ color: "#C9A227" }}>{recipient.role} · Connected</p>
          </div>
        </div>

        {
      /* Message Bubble Container */
    }
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
          {messages.map((msg, i) => {
      const isMe = msg.senderId === userId;
      return <div key={msg._id || i} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[75%]">
                  <div
        className="px-4 py-2.5 rounded-2xl text-xs leading-relaxed"
        style={{
          background: isMe ? "#002868" : "#ffffff",
          color: isMe ? "white" : "#0a1628",
          borderBottomRightRadius: isMe ? 4 : void 0,
          borderBottomLeftRadius: !isMe ? 4 : void 0,
          boxShadow: "0 1px 4px rgba(0,40,104,0.08)"
        }}
      >
                    {msg.text}
                  </div>
                  <p className="text-[10px] mt-1 px-1 text-slate-400" style={{ textAlign: isMe ? "right" : "left" }}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>;
    })}
          <div ref={messagesEndRef} />
        </div>

        {
      /* Message Input Controls */
    }
        <div className="flex items-center gap-3 px-5 py-4 bg-white border-t border-slate-100">
          <input
      className="flex-1 px-4 py-2.5 rounded-xl text-xs outline-none bg-slate-100 border border-slate-200"
      placeholder="Type a message..."
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
    />
          <button
      onClick={handleSendMessage}
      className="w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 shrink-0"
      style={{ background: "#002868" }}
    >
            <Send size={16} color="#C9A227" />
          </button>
        </div>
      </div>;
  }
  return <div className="flex flex-col h-full bg-slate-50">
      <div className="px-5 pt-10 pb-5" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
        <h1 className="text-white text-2xl font-bold">Messages</h1>
        <p className="text-xs text-slate-300 mt-1 mb-4">Your conversations</p>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
    className="w-full pl-9 pr-4 py-2.5 rounded-xl text-xs outline-none bg-white"
    placeholder="Search messages..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    style={{ color: "#0a1628" }}
  />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-white">
        {filteredConversations.length === 0 ? <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <p className="text-sm font-semibold">No messages yet</p>
            <p className="text-xs text-center mt-1 px-8">Find students or alumni in the Network directory and message them to start a conversation!</p>
          </div> : filteredConversations.map((conv, i) => {
    const recipient = getRecipientInfo(conv);
    return <button
      key={conv._id}
      onClick={() => setActiveChat(conv)}
      className="flex items-center gap-3 px-5 py-4 w-full text-left transition-colors hover:bg-slate-50"
      style={{ borderBottom: i < filteredConversations.length - 1 ? "1px solid rgba(0,40,104,0.06)" : "none" }}
    >
                <img src={recipient.img} alt={recipient.name} className="w-11 h-11 rounded-full object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-800 truncate">{recipient.name}</p>
                    <p className="text-[10px] text-slate-400">
                      {conv.lastMessage ? new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {conv.lastMessage ? conv.lastMessage.text : "No messages yet"}
                  </p>
                </div>
              </button>;
  })}
      </div>
    </div>;
}
