const API_KEY = process.env.REACT_APP_ANTHROPIC_API_KEY;
const API_URL = 'https://api.anthropic.com/v1/messages';

function parseImageData(imageBase64) {
  let base64Data = imageBase64;
  let mediaType = 'image/jpeg';

  if (imageBase64.startsWith('data:')) {
    const match = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);
    if (match) {
      mediaType = match[1];
      base64Data = match[2];
    }
  }

  return { base64Data, mediaType };
}

const PROMPT = `Analyze this image and identify any bottles of alcohol/spirits/liquor you see.
For each bottle, return a JSON array with:
- name: full brand and product name
- category: one of [whiskey, bourbon, scotch, rum, vodka, gin, tequila, mezcal, brandy, cognac, vermouth, amaro, bitters, liqueur, wine, champagne, beer, other]
- abv: estimated ABV percentage
- flavor_profile: array of 3-5 flavor descriptors
- origin: country of origin
- confidence: high/medium/low

Return ONLY valid JSON, no other text.`;

// Accept a single image string or an array of image strings
export async function identifyBottles(images) {
  const imageArray = Array.isArray(images) ? images : [images];

  const imageBlocks = imageArray.map((img) => {
    const { base64Data, mediaType } = parseImageData(img);
    return {
      type: 'image',
      source: { type: 'base64', media_type: mediaType, data: base64Data },
    };
  });

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2048,
        messages: [
          {
            role: 'user',
            content: [
              ...imageBlocks,
              { type: 'text', text: PROMPT },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('Too many requests. Please wait a moment and try again.');
      }
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return JSON.parse(text);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Could not parse bottle identification results. Please try again.');
    }
    throw error;
  }
}
