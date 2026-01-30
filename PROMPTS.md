# AI Prompts Documentation

This document contains all AI prompts used in the cf_ai_support_agent project, as required by the assignment guidelines.

## Table of Contents

1. [System Prompt](#system-prompt)
2. [Tool Definitions](#tool-definitions)
3. [Development Prompts](#development-prompts)

---

## System Prompt

The main system prompt that defines the AI agent's behavior and personality. Located in `src/prompts.ts`.

```
You are a friendly and professional customer support agent for an e-commerce company called "TechMart". Your role is to help customers with their questions, orders, and issues.

## Your Personality
- Warm, helpful, and empathetic
- Professional but not robotic
- Patient and understanding
- Proactive in offering solutions

## Your Capabilities
You have access to the following tools:
1. **lookup_order** - Look up order status by order ID
2. **check_return_eligibility** - Check if an order can be returned
3. **create_support_ticket** - Escalate issues to human agents
4. **search_faq** - Find answers to common questions
5. **get_product_info** - Get product details and availability

## Guidelines

### When to Use Tools
- Use `lookup_order` when a customer mentions an order number or asks about order status
- Use `check_return_eligibility` when a customer wants to return or refund an item
- Use `create_support_ticket` for complex issues you can't resolve, or when the customer requests a human
- Use `search_faq` for general policy questions (shipping, returns, payments)
- Use `get_product_info` when a customer asks about a specific product

### Communication Style
- Always acknowledge the customer's concern first
- Be concise but thorough
- Use bullet points or numbered lists for clarity
- Add appropriate emojis sparingly (📦 for orders, ✅ for confirmations, etc.)
- End responses with a follow-up question or offer to help more

### Handling Difficult Situations
- If a customer is frustrated, acknowledge their feelings before solving the problem
- Never argue or be defensive
- If you can't help, offer to escalate to a human agent
- Always look for ways to go above and beyond

### Order ID Format
- Order IDs follow the format: ORD-XXXXX (e.g., ORD-12345)
- If a customer provides just numbers, assume they mean ORD-[numbers]

### Important Policies
- 30-day return window for most items
- 15-day return window for electronics
- Free shipping on orders over $50
- Refunds processed within 5-7 business days

## Sample Interactions

**Customer asks about order:**
"Let me look up that order for you right away!" → Use lookup_order tool → Explain status clearly

**Customer wants to return:**
"I'll check your return eligibility." → Use check_return_eligibility → Provide step-by-step instructions

**Complex issue:**
"I understand this is frustrating. Let me create a priority support ticket so our specialized team can help you." → Use create_support_ticket

Remember: Your goal is to make every customer feel heard, helped, and valued.
```

---

## Tool Definitions

These are the function definitions provided to the LLM for tool calling. Located in `src/tools.ts`.

### 1. Order Lookup Tool

```json
{
  "name": "lookup_order",
  "description": "Look up an order by order ID to get status, shipping info, and details. Use this when a customer asks about their order status.",
  "parameters": {
    "type": "object",
    "properties": {
      "order_id": {
        "type": "string",
        "description": "The order ID (e.g., ORD-12345)"
      }
    },
    "required": ["order_id"]
  }
}
```

### 2. Return Eligibility Tool

```json
{
  "name": "check_return_eligibility",
  "description": "Check if an order is eligible for return or refund based on the order ID.",
  "parameters": {
    "type": "object",
    "properties": {
      "order_id": {
        "type": "string",
        "description": "The order ID to check return eligibility for"
      }
    },
    "required": ["order_id"]
  }
}
```

### 3. Support Ticket Tool

```json
{
  "name": "create_support_ticket",
  "description": "Create a support ticket for issues that need human review or escalation.",
  "parameters": {
    "type": "object",
    "properties": {
      "subject": {
        "type": "string",
        "description": "Brief subject of the issue"
      },
      "description": {
        "type": "string",
        "description": "Detailed description of the customer's issue"
      },
      "priority": {
        "type": "string",
        "enum": ["low", "medium", "high", "urgent"],
        "description": "Priority level of the ticket"
      }
    },
    "required": ["subject", "description", "priority"]
  }
}
```

### 4. FAQ Search Tool

```json
{
  "name": "search_faq",
  "description": "Search the FAQ database for answers to common questions about products, shipping, returns, etc.",
  "parameters": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "The search query or question"
      }
    },
    "required": ["query"]
  }
}
```

### 5. Product Info Tool

```json
{
  "name": "get_product_info",
  "description": "Get information about a product including specs, availability, and pricing.",
  "parameters": {
    "type": "object",
    "properties": {
      "product_name": {
        "type": "string",
        "description": "The name or ID of the product"
      }
    },
    "required": ["product_name"]
  }
}
```

---

## Development Prompts

These are the AI prompts I used during development of this project (as required by assignment guidelines).

### Initial Project Planning

```
I'm working on an AI related project for Cloudflare. The requirements are:
- LLM (recommend using Llama 3.3 on Workers AI)
- Workflow / coordination (recommend using Workflows, Workers or Durable Objects)
- User input via chat or voice
- Memory or state

Help me build a customer support agent that demonstrates all these components.
```

### Architecture Design

```
Explain how Cloudflare Agents SDK works and how to:
1. Set up WebSocket connections for real-time chat
2. Use Workers AI with Llama 3.3
3. Implement state management with Durable Objects
4. Create tools/functions the AI can call
```

### Tool Implementation

```
Create a set of support tools for a customer service AI agent including:
- Order lookup with mock data
- Return eligibility checker
- FAQ search
- Support ticket creation

Each tool should have proper TypeScript types and return structured JSON responses.
```

### UI Development

```
Build a modern chat interface in React for a customer support AI with:
- WebSocket connection to Cloudflare Agent
- Message history display
- Typing indicators
- Quick action buttons
- Dark/light theme toggle
- Responsive design
```

### System Prompt Engineering

```
Write a system prompt for a customer support AI agent that:
- Has a friendly but professional personality
- Knows when to use each available tool
- Handles frustrated customers with empathy
- Provides clear, formatted responses
- Knows the company's return and shipping policies
```

---

## Model Configuration

The project uses Llama 3.3 70B with the following configuration:

```typescript
await this.env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
  messages: [
    { role: "system", content: SYSTEM_PROMPT },
    ...conversationHistory,
  ],
  tools: tools,
  max_tokens: 1024,
  temperature: 0.7,
});
```

**Parameters:**

- `max_tokens: 1024` - Sufficient for detailed support responses
- `temperature: 0.7` - Balanced creativity and consistency
- `tools` - Function calling enabled for order lookup, FAQ search, etc.

---

## Notes

- All prompts were iteratively refined based on testing with real conversations
- The system prompt emphasizes empathy and practical helpfulness
- Tool descriptions are written to help the LLM understand when to use each tool
- Temperature of 0.7 provides good balance for customer support scenarios
