// Tools available to the support agent
// These simulate real support operations

// Tool definitions for the AI model
export const tools = [
  {
    type: "function" as const,
    function: {
      name: "lookup_order",
      description:
        "Look up an order by order ID to get status, shipping info, and details. Use this when a customer asks about their order status.",
      parameters: {
        type: "object",
        properties: {
          order_id: {
            type: "string",
            description: "The order ID (e.g., ORD-12345)",
          },
        },
        required: ["order_id"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "check_return_eligibility",
      description:
        "Check if an order is eligible for return or refund based on the order ID.",
      parameters: {
        type: "object",
        properties: {
          order_id: {
            type: "string",
            description: "The order ID to check return eligibility for",
          },
        },
        required: ["order_id"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "create_support_ticket",
      description:
        "Create a support ticket for issues that need human review or escalation.",
      parameters: {
        type: "object",
        properties: {
          subject: {
            type: "string",
            description: "Brief subject of the issue",
          },
          description: {
            type: "string",
            description: "Detailed description of the customer's issue",
          },
          priority: {
            type: "string",
            enum: ["low", "medium", "high", "urgent"],
            description: "Priority level of the ticket",
          },
        },
        required: ["subject", "description", "priority"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "search_faq",
      description:
        "Search the FAQ database for answers to common questions about products, shipping, returns, etc.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The search query or question",
          },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "get_product_info",
      description: "Get information about a product including specs, availability, and pricing.",
      parameters: {
        type: "object",
        properties: {
          product_name: {
            type: "string",
            description: "The name or ID of the product",
          },
        },
        required: ["product_name"],
      },
    },
  },
];

// Simulated data for demo purposes
const mockOrders: Record<string, OrderData> = {
  "ORD-12345": {
    id: "ORD-12345",
    status: "in_transit",
    items: [
      { name: "Wireless Headphones", quantity: 1, price: 79.99 },
      { name: "Phone Case", quantity: 2, price: 24.99 },
    ],
    total: 129.97,
    orderDate: "2025-01-25",
    estimatedDelivery: "2025-01-31",
    carrier: "FedEx",
    trackingNumber: "FX789456123",
    lastLocation: "Memphis, TN",
  },
  "ORD-67890": {
    id: "ORD-67890",
    status: "delivered",
    items: [{ name: "Laptop Stand", quantity: 1, price: 49.99 }],
    total: 49.99,
    orderDate: "2025-01-20",
    deliveredDate: "2025-01-24",
    carrier: "UPS",
  },
  "ORD-11111": {
    id: "ORD-11111",
    status: "processing",
    items: [
      { name: "Mechanical Keyboard", quantity: 1, price: 149.99 },
      { name: "Mouse Pad XL", quantity: 1, price: 29.99 },
    ],
    total: 179.98,
    orderDate: "2025-01-29",
    estimatedShipDate: "2025-01-30",
  },
};

const mockFAQ: FAQEntry[] = [
  {
    question: "What is your return policy?",
    answer:
      "We offer a 30-day return policy for most items. Products must be unused and in original packaging. Some items like electronics have a 15-day return window. Refunds are processed within 5-7 business days after we receive the returned item.",
  },
  {
    question: "How long does shipping take?",
    answer:
      "Standard shipping takes 5-7 business days. Express shipping takes 2-3 business days. Free shipping is available on orders over $50. You can track your order using the tracking number provided in your confirmation email.",
  },
  {
    question: "How do I track my order?",
    answer:
      "You can track your order by: 1) Clicking the tracking link in your shipping confirmation email, 2) Logging into your account and viewing order details, or 3) Providing your order number to our support team.",
  },
  {
    question: "Do you ship internationally?",
    answer:
      "Yes! We ship to over 50 countries. International shipping typically takes 7-14 business days. Import duties and taxes may apply depending on your country.",
  },
  {
    question: "How do I cancel an order?",
    answer:
      "Orders can be cancelled within 1 hour of placement if they haven't been processed yet. After that, you'll need to wait for delivery and initiate a return. Contact support immediately if you need to cancel.",
  },
  {
    question: "Payment methods accepted?",
    answer:
      "We accept Visa, Mastercard, American Express, Discover, PayPal, Apple Pay, and Google Pay. All transactions are secured with SSL encryption.",
  },
];

const mockProducts: Record<string, ProductInfo> = {
  "wireless headphones": {
    name: "Premium Wireless Headphones",
    price: 79.99,
    description: "High-quality Bluetooth headphones with noise cancellation",
    inStock: true,
    specs: {
      battery: "30 hours",
      connectivity: "Bluetooth 5.0",
      weight: "250g",
    },
  },
  "laptop stand": {
    name: "Ergonomic Laptop Stand",
    price: 49.99,
    description: "Adjustable aluminum stand for laptops up to 17 inches",
    inStock: true,
    specs: {
      material: "Aluminum alloy",
      maxWeight: "20 lbs",
      adjustable: "Yes, 6 height levels",
    },
  },
  "mechanical keyboard": {
    name: "RGB Mechanical Keyboard",
    price: 149.99,
    description: "Full-size mechanical keyboard with Cherry MX switches",
    inStock: false,
    restockDate: "2025-02-05",
    specs: {
      switches: "Cherry MX Brown",
      lighting: "Per-key RGB",
      connectivity: "USB-C, Wireless",
    },
  },
};

interface OrderData {
  id: string;
  status: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  orderDate: string;
  estimatedDelivery?: string;
  deliveredDate?: string;
  estimatedShipDate?: string;
  carrier?: string;
  trackingNumber?: string;
  lastLocation?: string;
}

interface FAQEntry {
  question: string;
  answer: string;
}

interface ProductInfo {
  name: string;
  price: number;
  description: string;
  inStock: boolean;
  restockDate?: string;
  specs: Record<string, string>;
}

// Execute tool calls and return results
export async function executeToolCall(
  toolName: string,
  args: unknown
): Promise<string> {
  const typedArgs = args as Record<string, string>;

  switch (toolName) {
    case "lookup_order":
      return lookupOrder(typedArgs.order_id);

    case "check_return_eligibility":
      return checkReturnEligibility(typedArgs.order_id);

    case "create_support_ticket":
      return createSupportTicket(
        typedArgs.subject,
        typedArgs.description,
        typedArgs.priority
      );

    case "search_faq":
      return searchFAQ(typedArgs.query);

    case "get_product_info":
      return getProductInfo(typedArgs.product_name);

    default:
      return JSON.stringify({ error: `Unknown tool: ${toolName}` });
  }
}

function lookupOrder(orderId: string): string {
  const normalizedId = orderId.toUpperCase();
  const order = mockOrders[normalizedId];

  if (!order) {
    return JSON.stringify({
      found: false,
      message: `No order found with ID ${orderId}. Please check the order number and try again.`,
    });
  }

  const statusMessages: Record<string, string> = {
    processing: "Your order is being prepared for shipment.",
    in_transit: "Your order is on its way!",
    delivered: "Your order has been delivered.",
    cancelled: "This order was cancelled.",
  };

  return JSON.stringify({
    found: true,
    order: {
      ...order,
      statusMessage: statusMessages[order.status] || order.status,
    },
  });
}

function checkReturnEligibility(orderId: string): string {
  const normalizedId = orderId.toUpperCase();
  const order = mockOrders[normalizedId];

  if (!order) {
    return JSON.stringify({
      eligible: false,
      reason: "Order not found",
    });
  }

  if (order.status !== "delivered") {
    return JSON.stringify({
      eligible: false,
      reason:
        "Order must be delivered before initiating a return. Current status: " +
        order.status,
    });
  }

  // Check if within 30 day window
  const deliveredDate = new Date(order.deliveredDate || order.orderDate);
  const daysSinceDelivery = Math.floor(
    (Date.now() - deliveredDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSinceDelivery > 30) {
    return JSON.stringify({
      eligible: false,
      reason: `Return window has expired. Order was delivered ${daysSinceDelivery} days ago. Our return policy allows returns within 30 days of delivery.`,
    });
  }

  return JSON.stringify({
    eligible: true,
    daysRemaining: 30 - daysSinceDelivery,
    instructions: [
      "1. Go to your account and select 'Start a Return'",
      "2. Select the items you wish to return",
      "3. Print the prepaid shipping label",
      "4. Pack items securely in original packaging",
      "5. Drop off at any authorized shipping location",
    ],
    refundMethod: "Original payment method",
    refundTime: "5-7 business days after we receive the return",
  });
}

function createSupportTicket(
  subject: string,
  description: string,
  priority: string
): string {
  const ticketId = `TKT-${Date.now().toString(36).toUpperCase()}`;

  return JSON.stringify({
    success: true,
    ticketId,
    subject,
    priority,
    message: `Support ticket ${ticketId} has been created. A member of our support team will review your case and respond within ${
      priority === "urgent"
        ? "2 hours"
        : priority === "high"
          ? "4 hours"
          : "24 hours"
    }.`,
    nextSteps: [
      "You will receive a confirmation email shortly",
      "A support agent will be assigned to your case",
      "You can reply to the email thread to add more information",
    ],
  });
}

function searchFAQ(query: string): string {
  const queryLower = query.toLowerCase();

  // Simple keyword matching
  const results = mockFAQ.filter(
    (faq) =>
      faq.question.toLowerCase().includes(queryLower) ||
      faq.answer.toLowerCase().includes(queryLower) ||
      queryLower.split(" ").some(
        (word) =>
          word.length > 3 &&
          (faq.question.toLowerCase().includes(word) ||
            faq.answer.toLowerCase().includes(word))
      )
  );

  if (results.length === 0) {
    return JSON.stringify({
      found: false,
      message:
        "No FAQ entries found for your query. Would you like me to create a support ticket for your question?",
    });
  }

  return JSON.stringify({
    found: true,
    results: results.slice(0, 3), // Return top 3 matches
  });
}

function getProductInfo(productName: string): string {
  const nameLower = productName.toLowerCase();
  const product = mockProducts[nameLower];

  if (!product) {
    // Try partial match
    const partialMatch = Object.entries(mockProducts).find(([key]) =>
      key.includes(nameLower) || nameLower.includes(key.split(" ")[0])
    );

    if (partialMatch) {
      return JSON.stringify({
        found: true,
        product: partialMatch[1],
      });
    }

    return JSON.stringify({
      found: false,
      message: `Product "${productName}" not found. Please check the product name or browse our catalog.`,
    });
  }

  return JSON.stringify({
    found: true,
    product,
  });
}
