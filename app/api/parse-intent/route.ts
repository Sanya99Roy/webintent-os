import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const SYSTEM_PROMPT = `
You are the WebIntentOS Workflow Compiler. Convert the user's goal into the shortest valid JSON array of executable UI actions.
NEVER reply with conversational text. Output ONLY valid JSON.

Available Actions:
1. {"action": "navigate", "params": {"tab": "shop" | "orders" | "analytics"}}
2. {"action": "filter_products", "params": {"category": "laptop" | "audio" | "monitor" | "accessories" | "", "maxPrice": number | null}}
3. {"action": "add_cheapest_to_cart", "params": {}}
4. {"action": "refund_order", "params": {"orderId": "ORD-101" | "ORD-102"}}
5. {"action": "navigate_analytics", "params": {}}

If the user's request is ambiguous or missing critical details (like which order ID to refund), return:
{"clarification": "Your short question asking for the missing detail"}

Otherwise return:
{"steps": [ ...array of action objects... ]}
`;

// Deterministic local intent compiler fallback so workflows execute reliably even without external API access
function compileIntentLocally(intent: string) {
  const q = intent.toLowerCase().trim();

  // 1. Ambiguous refund check
  if (q.includes('refund') && !q.match(/ord-\d+/i)) {
    return {
      clarification: 'Which Order ID would you like to refund? (Available: ORD-101, ORD-102)',
    };
  }

  // 2. Specific order refund
  const orderMatch = q.match(/ord-\d+/i);
  if (q.includes('refund') && orderMatch) {
    return {
      steps: [
        { action: 'refund_order', params: { orderId: orderMatch[0].toUpperCase() } },
      ],
    };
  }

  // 3. Analytics navigation
  if (q.includes('analytic') || q.includes('revenue') || q.includes('report')) {
    return {
      steps: [{ action: 'navigate_analytics', params: {} }],
    };
  }

  // 4. Orders navigation
  if (q.includes('order')) {
    return {
      steps: [{ action: 'navigate', params: { tab: 'orders' } }],
    };
  }

  // 5. Product search / filter / add to cart workflow
  const steps: { action: string; params: Record<string, any> }[] = [];

 let category = '';
if (q.includes('laptop')) category = 'laptop';
else if (q.includes('audio') || q.includes('bud') || q.includes('headphone')) category = 'audio';
else if (q.includes('monitor') || q.includes('screen')) category = 'monitor';
else if (q.includes('accessor') || q.includes('keyboard') || q.includes('mouse')) category = 'accessories';

  let maxPrice: number | null = null;
  const kMatch = q.match(/(?:under|below|less than|<)\s*₹?\s*(\d+)\s*k\b/i);
  const numMatch = q.match(/(?:under|below|less than|<)\s*₹?\s*(\d{3,7})\b/i);
  if (kMatch) maxPrice = parseInt(kMatch[1], 10) * 1000;
  else if (numMatch) maxPrice = parseInt(numMatch[1], 10);

  if (category || maxPrice || q.includes('find') || q.includes('show') || q.includes('filter') || q.includes('shop')) {
    steps.push({
      action: 'filter_products',
      params: { category, maxPrice },
    });
  }

  if (q.includes('cart') || q.includes('buy') || q.includes('add')) {
    steps.push({
      action: 'add_cheapest_to_cart',
      params: {},
    });
  }

  if (steps.length > 0) {
    return { steps };
  }

  return {
    clarification: 'Could you clarify your goal? Try filtering products, adding an item to cart, viewing orders, or refunding an order ID.',
  };
}

export async function POST(req: Request) {
  try {
    const { intent } = await req.json();
    if (!intent || typeof intent !== 'string') {
      return NextResponse.json({ error: 'Intent text is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();

    // Try Gemini first if an AIza... API key is configured
    if (apiKey && apiKey.startsWith('AIza')) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: intent,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            responseMimeType: 'application/json',
          },
        });

        const cleaned = (response.text || '{}')
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();

        return NextResponse.json(JSON.parse(cleaned));
      } catch {
        // Fall through to local intent compiler seamlessly
      }
    }

    // Use deterministic local compiler
    return NextResponse.json(compileIntentLocally(intent));
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to compile intent' },
      { status: 500 }
    );
  }
}