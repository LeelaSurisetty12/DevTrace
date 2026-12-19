
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Send, MessageCircle } from "lucide-react";

import api from "../services/api";
import socket from "../services/socket";
import { useAuth } from "../context/AuthContext";

import "./Chat.css";

const Chat = () => {
  const { projectId } = useParams();
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchMessages = async () => {
      try {
        const response = await api.get(`/messages/${projectId}`);

        if (mounted) {
          setMessages(response.data.messages || []);
        }
      } catch (error) {
        if (mounted) {
          setError(
            error.response?.data?.message ||
            "Unable to load chat messages."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    const handleNewMessage = (message) => {
      if (!mounted) return;

      setMessages((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === message._id
        );

        return alreadyExists ? previous : [...previous, message];
      });
    };

    const handleChatError = (message) => {
      if (mounted) {
        setError(message);
      }
    };

    const handleConnect = () => {
      socket.emit("joinProject", projectId);
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("chatError", handleChatError);
    socket.on("connect", handleConnect);

    fetchMessages();

    socket.connect();

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      mounted = false;

      socket.off("newMessage", handleNewMessage);
      socket.off("chatError", handleChatError);
      socket.off("connect", handleConnect);

      socket.disconnect();
    };
  }, [projectId]);

  const handleSendMessage = (event) => {
    event.preventDefault();

    if (!newMessage.trim()) return;

    if (!socket.connected) {
      setError("Chat connection is unavailable. Please try again.");
      return;
    }

    socket.emit("sendMessage", {
      projectId,
      message: newMessage.trim()
    });

    setNewMessage("");
    setError("");
  };

  return (
    <div className="chat-page">
      <div className="chat-header">
        <div className="chat-title">
          <MessageCircle size={25} />

          <div>
            <h2>Project Group Chat</h2>
            <p>Communicate with your project team</p>
          </div>
        </div>

        <span className="chat-status">
          {socket.connected ? "Connected" : "Connecting..."}
        </span>
      </div>

      <div className="chat-messages">
        {loading ? (
          <p className="chat-placeholder">Loading messages...</p>
        ) : messages.length === 0 ? (
          <div className="chat-placeholder">
            <MessageCircle size={40} />
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwnMessage =
              message.sender?._id === user?._id;

            return (
              <div
                key={message._id}
                className={`chat-message ${
                  isOwnMessage ? "own-message" : "other-message"
                }`}
              >
                <div className="message-sender">
                  {isOwnMessage
                    ? "You"
                    : message.sender?.name || "Unknown"}
                </div>

                <div className="message-bubble">
                  {message.message}
                </div>

                <div className="message-time">
                  {new Date(message.createdAt).toLocaleString()}
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && <p className="chat-error">{error}</p>}

      <form className="chat-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          placeholder="Write a message..."
          value={newMessage}
          onChange={(event) => setNewMessage(event.target.value)}
          maxLength={2000}
        />

        <button type="submit" disabled={!newMessage.trim()}>
          <Send size={18} />
          Send
        </button>
      </form>
    </div>
  );
};

export default Chat;
