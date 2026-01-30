import { Agent } from "agents";
import { SYSTEM_PROMPT } from "./prompts";
import { tools, executeToolCall } from "./tools";

// Extend the Env interface to include our bindings
declare global {
  interface Env {
    AI: Ai;
    SupportAgent: DurableObjectNamespace;
  }
}

// Define the state structure for our support agent
interface SupportAgentState {
  messages: Message[];
  customerInfo: CustomerInfo | null;
  ticketId: string | null;
  createdAt: string;
}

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

interface CustomerInfo {
  name?: string;
  email?: string;
  orderId?: string;
}

// The main Support Agent class
export class SupportAgent extends Agent<Env, SupportAgentState> {
  // Set initial state when agent is first created
  initialState: SupportAgentState = {
    messages: [],
    customerInfo: null,
    ticketId: null,
    createdAt: new Date().toISOString(),
  };

  // Called when a new WebSocket connection is established
  async onConnect(
    connection: import("agents").Connection,
    ctx: import("agents").ConnectionContext
  ) {
    console.log("Client connected to support agent");

    // Send current conversation history to the new connection
    if (this.state.messages.length > 0) {
      connection.send(
        JSON.stringify({
          type: "history",
          messages: this.state.messages,
        })
      );
    }

    // Send welcome message if this is a new conversation
    if (this.state.messages.length === 0) {
      const welcomeMessage: Message = {
        role: "assistant",
        content:
          "👋 Hello! Welcome to our support center. I'm your AI assistant and I'm here to help you with:\n\n• Order tracking and status\n• Returns and refunds\n• Product questions\n• Account issues\n\nHow can I assist you today?",
        timestamp: new Date().toISOString(),
      };

      this.setState({
        ...this.state,
        messages: [welcomeMessage],
      });

      connection.send(
        JSON.stringify({
          type: "message",
          message: welcomeMessage,
        })
      );
    }
  }

  // Called when a WebSocket message is received
  async onMessage(
    connection: import("agents").Connection,
    message: string | ArrayBuffer
  ) {
    try {
      const data = JSON.parse(message as string);

      if (data.type === "chat") {
        await this.handleChatMessage(connection, data.content);
      } else if (data.type === "clear") {
        // Clear conversation history
        this.setState({
          ...this.initialState,
          createdAt: new Date().toISOString(),
        });
        connection.send(JSON.stringify({ type: "cleared" }));
      }
    } catch (error) {
      console.error("Error processing message:", error);
      connection.send(
        JSON.stringify({
          type: "error",
          message: "Sorry, I encountered an error processing your message.",
        })
      );
    }
  }

  // Handle incoming chat messages
  async handleChatMessage(
    connection: import("agents").Connection,
    userMessage: string
  ) {
    // Add user message to state
    const userMsg: Message = {
      role: "user",
      content: userMessage,
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...this.state.messages, userMsg];
    this.setState({
      ...this.state,
      messages: updatedMessages,
    });

    // Send acknowledgment
    connection.send(
      JSON.stringify({
        type: "message",
        message: userMsg,
      })
    );

    // Build conversation history for the AI
    const conversationHistory = updatedMessages.map((msg) => ({
      role: msg.role === "tool" ? "assistant" : msg.role,
      content: msg.toolCall
        ? `[Tool: ${msg.toolCall.name}] Result: ${msg.toolCall.result}`
        : msg.content,
    }));

    // Signal that AI is thinking
    connection.send(JSON.stringify({ type: "thinking", status: true }));

    try {
      // Call Llama 3.3 via Workers AI
      const response = await this.env.AI.run(
        "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
        {
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...conversationHistory,
          ],
          tools: tools,
          max_tokens: 1024,
          temperature: 0.7,
        }
      );

      // Handle tool calls if any
      if (response.tool_calls && response.tool_calls.length > 0) {
        for (const toolCall of response.tool_calls) {
          const toolResult = await executeToolCall(
            toolCall.name,
            toolCall.arguments
          );

          // Add tool call to messages
          const toolMsg: Message = {
            role: "tool",
            content: `Used tool: ${toolCall.name}`,
            timestamp: new Date().toISOString(),
            toolCall: {
              name: toolCall.name,
              arguments: toolCall.arguments as Record<string, unknown>,
              result: toolResult,
            },
          };

          updatedMessages.push(toolMsg);

          // Get a follow-up response after the tool call
          const followUpResponse = await this.env.AI.run(
            "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
            {
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                ...conversationHistory,
                {
                  role: "assistant",
                  content: `I used the ${toolCall.name} tool and got this result: ${toolResult}`,
                },
                {
                  role: "user",
                  content:
                    "Please summarize this information in a helpful way for the customer.",
                },
              ],
              max_tokens: 1024,
              temperature: 0.7,
            }
          );

          const assistantMsg: Message = {
            role: "assistant",
            content:
              (followUpResponse as { response?: string }).response ||
              toolResult,
            timestamp: new Date().toISOString(),
          };

          updatedMessages.push(assistantMsg);

          this.setState({
            ...this.state,
            messages: updatedMessages,
          });

          connection.send(
            JSON.stringify({
              type: "message",
              message: assistantMsg,
            })
          );
        }
      } else {
        // Regular response without tool calls
        const assistantMsg: Message = {
          role: "assistant",
          content:
            (response as { response?: string }).response ||
            "I apologize, but I couldn't generate a response. Please try again.",
          timestamp: new Date().toISOString(),
        };

        updatedMessages.push(assistantMsg);

        this.setState({
          ...this.state,
          messages: updatedMessages,
        });

        connection.send(
          JSON.stringify({
            type: "message",
            message: assistantMsg,
          })
        );
      }
    } catch (error) {
      console.error("AI Error:", error);
      const errorMsg: Message = {
        role: "assistant",
        content:
          "I apologize, but I'm experiencing technical difficulties. Please try again in a moment, or type 'agent' to request a human representative.",
        timestamp: new Date().toISOString(),
      };

      updatedMessages.push(errorMsg);
      this.setState({
        ...this.state,
        messages: updatedMessages,
      });

      connection.send(
        JSON.stringify({
          type: "message",
          message: errorMsg,
        })
      );
    } finally {
      connection.send(JSON.stringify({ type: "thinking", status: false }));
    }
  }

  // Handle state updates
  onStateUpdate(
    state: SupportAgentState,
    source: "server" | import("agents").Connection
  ) {
    console.log(
      "State updated:",
      state.messages.length,
      "messages, source:",
      source
    );
  }
}

// Export the fetch handler
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    
    // Handle agent WebSocket connections
    // URL pattern: /agents/SupportAgent/{sessionId}
    if (url.pathname.startsWith("/agents/SupportAgent/")) {
      const sessionId = url.pathname.split("/")[3] || "default";
      
      // Get the Durable Object instance
      const id = env.SupportAgent.idFromName(sessionId);
      const stub = env.SupportAgent.get(id);
      
      // Create a new request with the required headers for the agents SDK
      const headers = new Headers(request.headers);
      headers.set("x-partykit-namespace", "SupportAgent");
      headers.set("x-partykit-room", sessionId);
      
      const modifiedRequest = new Request(request.url, {
        method: request.method,
        headers: headers,
        body: request.body,
        // @ts-ignore - webSocket is available in Cloudflare Workers
        webSocket: request.webSocket,
      });
      
      // Forward the request to the Durable Object
      return stub.fetch(modifiedRequest);
    }
    
    // For all other requests, return 404 (assets are handled by vite)
    return new Response("Not found", { status: 404 });
  },
};
