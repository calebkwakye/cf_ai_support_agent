# 🛒 cf_ai_support_agent

An AI-powered customer support agent built entirely on Cloudflare's platform. This application demonstrates a production-ready support chatbot that can handle customer inquiries, track orders, process returns, and escalate issues to human agents.

## 🎯 Features

- **💬 Natural Language Chat**: Conversational interface powered by Llama 3.3
- **📦 Order Tracking**: Look up order status with simulated order data
- **🔄 Returns & Refunds**: Check return eligibility and provide instructions
- **🎫 Ticket Escalation**: Create support tickets for complex issues
- **❓ FAQ Search**: Answer common questions about policies
- **💾 Conversation Memory**: Persists chat history across sessions
- **🌓 Dark/Light Theme**: Toggle between themes
- **📱 Responsive Design**: Works on desktop and mobile

## 🏗️ Architecture

This project satisfies all requirements for an AI-powered Cloudflare application:

| Requirement               | Implementation                                                            |
| ------------------------- | ------------------------------------------------------------------------- |
| **LLM**                   | Llama 3.3 70B via Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) |
| **Workflow/Coordination** | Durable Objects (Agent class with built-in state management)              |
| **User Input**            | React-based chat interface with WebSocket real-time communication         |
| **Memory/State**          | Agent state persistence + conversation history storage                    |

### Tech Stack

- **Runtime**: Cloudflare Workers
- **AI**: Workers AI (Llama 3.3)
- **State**: Durable Objects with SQLite storage
- **Frontend**: React 19 + TypeScript
- **Build**: Vite + Cloudflare Vite Plugin
- **Realtime**: WebSockets (via Agents SDK)

## 📁 Project Structure

```
cf_ai_support_agent/
├── src/
│   ├── server.ts      # Main agent logic & WebSocket handling
│   ├── tools.ts       # Support tools (order lookup, FAQ, tickets)
│   ├── prompts.ts     # System prompts for the AI
│   ├── app.tsx        # React chat UI component
│   ├── main.tsx       # React entry point
│   └── styles.css     # UI styling
├── public/            # Static assets
├── wrangler.jsonc     # Cloudflare Workers configuration
├── package.json       # Dependencies
├── tsconfig.json      # TypeScript configuration
├── vite.config.ts     # Vite build configuration
├── README.md          # This file
├── PROMPTS.md         # AI prompts documentation (required)
└── .dev.vars.example  # Environment variables template
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [Cloudflare account](https://dash.cloudflare.com/sign-up) (free tier works)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

### Local Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/cf_ai_support_agent.git
   cd cf_ai_support_agent
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm start
   ```

4. **Open the app**
   Navigate to `http://localhost:8787` in your browser

> **Note**: Workers AI is available in local development mode. No API keys required!

### Deploy to Cloudflare

1. **Login to Cloudflare**

   ```bash
   npx wrangler login
   ```

2. **Deploy**

   ```bash
   npm run deploy
   ```

3. **Access your app**
   Your app will be available at `https://cf-ai-support-agent.<your-subdomain>.workers.dev`

## 🧪 Testing the Agent

### Sample Order IDs for Testing

The agent includes mock data for demonstration:

| Order ID    | Status     | Description                        |
| ----------- | ---------- | ---------------------------------- |
| `ORD-12345` | In Transit | Wireless headphones + phone cases  |
| `ORD-67890` | Delivered  | Laptop stand (eligible for return) |
| `ORD-11111` | Processing | Mechanical keyboard + mouse pad    |

### Sample Conversations

**Track an Order:**

```
You: I want to check my order status
AI: I'd be happy to help! Could you provide your order number?
You: ORD-12345
AI: [Uses order lookup tool and provides detailed status]
```

**Return an Item:**

```
You: I want to return something from order ORD-67890
AI: [Checks eligibility and provides step-by-step return instructions]
```

**Ask About Policies:**

```
You: What's your return policy?
AI: [Searches FAQ and provides policy information]
```

**Escalate to Human:**

```
You: I need to speak with a human agent
AI: [Creates support ticket and provides ticket number]
```

## 🔧 Configuration

### Wrangler Configuration (`wrangler.jsonc`)

Key bindings configured:

- `AI`: Workers AI binding for Llama 3.3
- `SupportAgent`: Durable Object for state management

### Customization

- **Modify prompts**: Edit `src/prompts.ts` to change the agent's personality
- **Add tools**: Extend `src/tools.ts` with new capabilities
- **Change styling**: Update `src/styles.css` for custom themes
- **Mock data**: Modify the mock objects in `src/tools.ts` for different test scenarios

## 📚 Learn More

- [Cloudflare Agents Documentation](https://developers.cloudflare.com/agents/)
- [Workers AI Models](https://developers.cloudflare.com/workers-ai/models/)
- [Durable Objects](https://developers.cloudflare.com/durable-objects/)
- [Agents SDK Reference](https://developers.cloudflare.com/agents/api-reference/agents-api/)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - see LICENSE file for details.

---

Built with ❤️ on Cloudflare
