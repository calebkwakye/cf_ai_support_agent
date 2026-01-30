import { useState, useEffect, useRef, useCallback } from "react";
import "./styles.css";

interface Message {
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  timestamp: string;
  toolCall?: {
    name: string;
    arguments: Record<string, unknown>;
    result?: string;
  };
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Connect to the agent via WebSocket
  useEffect(() => {
    const connect = () => {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      // Generate a unique session ID or use a fixed one for testing
      const sessionId = localStorage.getItem("supportSessionId") || `session-${Date.now()}`;
      localStorage.setItem("supportSessionId", sessionId);
      const wsUrl = `${protocol}//${window.location.host}/agents/SupportAgent/${sessionId}`;

      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log("Connected to support agent");
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case "message":
              setMessages((prev) => [...prev, data.message]);
              break;
            case "history":
              setMessages(data.messages);
              break;
            case "thinking":
              setIsThinking(data.status);
              break;
            case "cleared":
              setMessages([]);
              break;
            case "error":
              console.error("Agent error:", data.message);
              break;
          }
        } catch (error) {
          console.error("Failed to parse message:", error);
        }
      };

      ws.onclose = () => {
        console.log("Disconnected from support agent");
        setIsConnected(false);
        // Attempt to reconnect after 3 seconds
        setTimeout(connect, 3000);
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      wsRef.current = ws;
    };

    connect();

    return () => {
      wsRef.current?.close();
    };
  }, []);

  // Send a message to the agent
  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || !isConnected || isThinking) return;

    wsRef.current?.send(
      JSON.stringify({
        type: "chat",
        content: input.trim(),
      })
    );

    setInput("");
  };

  // Clear conversation
  const clearConversation = () => {
    wsRef.current?.send(JSON.stringify({ type: "clear" }));
  };

  // Format timestamp
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Quick action buttons
  const quickActions = [
    { label: "Track Order", message: "I'd like to track my order" },
    { label: "Return Item", message: "I want to return an item" },
    { label: "Shipping Info", message: "What are your shipping options?" },
    { label: "Talk to Human", message: "I'd like to speak with a human agent" },
  ];

  return (
    <div className={`app ${isDarkMode ? "dark" : "light"}`}>
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo">🛒</div>
          <div className="header-info">
            <h1>TechMart Support</h1>
            <span className={`status ${isConnected ? "online" : "offline"}`}>
              {isConnected ? "● Online" : "● Connecting..."}
            </span>
          </div>
        </div>
        <div className="header-actions">
          <button
            className="icon-btn"
            onClick={() => setIsDarkMode(!isDarkMode)}
            title="Toggle theme"
          >
            {isDarkMode ? "☀️" : "🌙"}
          </button>
          <button
            className="icon-btn"
            onClick={clearConversation}
            title="Clear conversation"
          >
            🗑️
          </button>
        </div>
      </header>

      {/* Messages */}
      <main className="messages-container">
        <div className="messages">
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.role}`}>
              {msg.role === "assistant" && (
                <div className="avatar assistant-avatar">🤖</div>
              )}
              <div className="message-content">
                <div className="message-bubble">
                  {msg.content.split("\n").map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                  {msg.toolCall && (
                    <div className="tool-indicator">
                      🔧 Used: {msg.toolCall.name}
                    </div>
                  )}
                </div>
                <span className="message-time">{formatTime(msg.timestamp)}</span>
              </div>
              {msg.role === "user" && (
                <div className="avatar user-avatar">👤</div>
              )}
            </div>
          ))}

          {isThinking && (
            <div className="message assistant">
              <div className="avatar assistant-avatar">🤖</div>
              <div className="message-content">
                <div className="message-bubble thinking">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        {messages.length <= 1 && (
          <div className="quick-actions">
            <p>Quick actions:</p>
            <div className="quick-action-buttons">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  className="quick-action-btn"
                  onClick={() => {
                    if (isConnected && !isThinking) {
                      wsRef.current?.send(
                        JSON.stringify({
                          type: "chat",
                          content: action.message,
                        })
                      );
                    }
                  }}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Input */}
      <footer className="input-container">
        <form onSubmit={sendMessage} className="input-form">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isConnected
                ? "Type your message..."
                : "Connecting to support..."
            }
            disabled={!isConnected || isThinking}
            className="message-input"
          />
          <button
            type="submit"
            disabled={!isConnected || !input.trim() || isThinking}
            className="send-btn"
          >
            Send
          </button>
        </form>
        <p className="powered-by">
          Powered by Cloudflare Workers AI • Llama 3.3
        </p>
      </footer>
    </div>
  );
}

export default App;
