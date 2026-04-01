import OpenAI from 'openai';
import { config } from '../config/env';
import { SYSTEM_PROMPT, buildPrompt } from '../prompts/system';

// DeepSeek uses OpenAI-compatible API
const client = new OpenAI({
  apiKey: config.DEEPSEEK_API_KEY,
  baseURL: config.DEEPSEEK_BASE_URL,
});

export interface InsightRequest {
  visualType: string;
  visualTitle: string;
  data: Record<string, unknown>[];
  columns: { name: string; type: string }[];
  filters?: Record<string, unknown>;
  domain?: string;
  question?: string;
}

export interface InsightResponse {
  content: string;
  tokensUsed: number;
  model: string;
  generatedAt: string;
}

/**
 * Generate insights for a Power BI visualization
 */
export async function generateInsight(request: InsightRequest): Promise<InsightResponse> {
  const userPrompt = buildPrompt({
    visualType: request.visualType,
    visualTitle: request.visualTitle,
    data: request.data,
    columns: request.columns,
    filters: request.filters,
    domain: request.domain,
    userQuestion: request.question,
  });

  const response = await client.chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3, // Lower = more focused, analytical
    max_tokens: 1500,
  });

  const content = response.choices[0]?.message?.content || 'Unable to generate insights.';

  return {
    content,
    tokensUsed: response.usage?.total_tokens || 0,
    model: 'deepseek-chat',
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Stream insights for real-time display
 */
export async function* streamInsight(
  request: InsightRequest
): AsyncGenerator<string, void, unknown> {
  const userPrompt = buildPrompt({
    visualType: request.visualType,
    visualTitle: request.visualTitle,
    data: request.data,
    columns: request.columns,
    filters: request.filters,
    domain: request.domain,
    userQuestion: request.question,
  });

  const stream = await client.chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
    max_tokens: 1500,
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      yield content;
    }
  }
}

/**
 * Follow-up question on existing insight
 */
export async function askFollowUp(
  originalContext: string,
  question: string
): Promise<InsightResponse> {
  const response = await client.chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'assistant', content: originalContext },
      { role: 'user', content: question },
    ],
    temperature: 0.4,
    max_tokens: 1000,
  });

  return {
    content: response.choices[0]?.message?.content || '',
    tokensUsed: response.usage?.total_tokens || 0,
    model: 'deepseek-chat',
    generatedAt: new Date().toISOString(),
  };
}
