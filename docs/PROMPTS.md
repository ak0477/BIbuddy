# Customizing AI Prompts

The prompts that control how BIbuddy generates insights are in `backend/src/prompts/system.ts`. Here's how to customize them.

## File Structure

```typescript
// The main system prompt - defines the AI's personality and approach
export const SYSTEM_PROMPT = `...`;

// Domain-specific contexts - added when user selects a domain
export const DOMAIN_CONTEXTS: Record<string, string> = { ... };

// Hints for different visualization types
export const VISUALIZATION_HINTS: Record<string, string> = { ... };

// Function that assembles the final prompt
export function buildPrompt(params): string { ... }
```

## Customizing the Main Prompt

The `SYSTEM_PROMPT` sets the overall tone and behavior. Key sections:

### Personality
```typescript
"You are a senior business analyst helping someone understand their Power BI data."
```

Change this to match your preferred style:
- More formal: "You are a data analyst providing executive-level insights."
- More casual: "You're a helpful teammate who's great with data."
- Domain-specific: "You are a financial analyst specializing in retail metrics."

### Output Format
The prompt defines how insights should be structured:
- **The headline** (1-2 sentences)
- **What's happening** (2-4 bullet points)
- **Why it might matter**
- **What to do**
- **What to watch**

You can modify this structure or make it simpler/more detailed.

### Writing Style
Current rules include:
- "Be direct. Skip the fluff."
- "Use numbers when you have them."
- "Don't give 10 recommendations when 2 good ones will do."

Adjust these for your audience. Executives might want shorter insights; analysts might want more detail.

## Adding Domain Contexts

Add new domains to `DOMAIN_CONTEXTS`:

```typescript
export const DOMAIN_CONTEXTS: Record<string, string> = {
  // ... existing domains ...
  
  healthcare: `You're talking to someone in healthcare. They care about:
- Patient outcomes and readmission rates
- Resource utilization and capacity
- Quality metrics and compliance
- Cost per patient/procedure

Use healthcare terminology. They'll understand HCAHPS, LOS, case mix index, etc.`,

  ecommerce: `You're talking to someone in e-commerce. They care about:
- Conversion rates and cart abandonment
- Customer acquisition cost vs lifetime value
- Average order value and basket size
- Traffic sources and attribution

Focus on metrics that tie to revenue and customer behavior.`,
};
```

Then add the domain to the frontend selector in `InsightsPanel.tsx`:

```typescript
const DOMAINS = [
  // ... existing domains ...
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'ecommerce', label: 'E-commerce' },
];
```

## Adding Visualization Hints

Help the AI understand different chart types:

```typescript
export const VISUALIZATION_HINTS: Record<string, string> = {
  // ... existing hints ...
  
  'waterfall': 'This is a waterfall chart — shows how values add or subtract to reach a total. Look for: largest contributors, unexpected changes, cumulative impact.',
  
  'sankey': 'This is a Sankey diagram — shows flow between categories. Look for: major pathways, drop-offs, unexpected flows.',
};
```

## Adjusting Temperature

In `backend/src/services/deepseek.service.ts`, you can adjust the AI's creativity:

```typescript
const response = await client.chat.completions.create({
  model: 'deepseek-chat',
  temperature: 0.3, // Lower = more focused, Higher = more creative
  // ...
});
```

- **0.1-0.3**: Very consistent, analytical (recommended for BI)
- **0.4-0.6**: Balanced
- **0.7-0.9**: More creative, varied responses

## Testing Changes

1. Make your changes to the prompts
2. Restart the backend: `npm run dev`
3. Test with different visualizations and domains
4. Compare outputs before/after

## Tips for Good Prompts

### Be Specific
```
Bad:  "Analyze the data"
Good: "Lead with the single most important finding. Use specific numbers."
```

### Give Examples
```
Bad:  "Write clearly"
Good: "Bad: 'This visualization presents an interesting trend.'
       Good: 'Sales dropped 23% in March — your biggest monthly decline this year.'"
```

### Set Boundaries
```
"Don't give 10 recommendations when 2 good ones will do."
"If the data is simple, keep it brief."
```

### Match Your Audience
Adjust vocabulary and depth based on who uses the tool. CFOs want different insights than data analysts.

## Switching AI Providers

The code uses the OpenAI SDK format, which works with:
- DeepSeek (current)
- OpenAI (change base URL)
- Any OpenAI-compatible API

To switch providers, update in `backend/src/services/deepseek.service.ts`:

```typescript
const client = new OpenAI({
  apiKey: config.YOUR_API_KEY,
  baseURL: 'https://api.your-provider.com/v1',
});
```

And update the model name in the API calls.
