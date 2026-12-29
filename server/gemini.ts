import { GoogleGenAI } from '@google/genai';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export interface DiseaseDiagnosis {
  cropName: string;
  diseaseName: string;
  isHealthy: boolean;
  confidence: number;
  severity: 'None' | 'Low' | 'Moderate' | 'High';
  summary: string;
  symptoms: string[];
  organicTreatment: string[];
  chemicalTreatment: string[];
  prevention: string[];
}

export async function analyzeLeafDisease(
  base64Data: string,
  mimeType: string,
  cropHint?: string
): Promise<DiseaseDiagnosis> {
  const ai = getClient();
  const prompt = cropHint
    ? `Analyze this plant leaf photo carefully for diseases, pests, or nutrient stress. The farmer mentioned the crop may be: "${cropHint}". Provide a clear, beginner-friendly diagnosis.`
    : `Analyze this plant leaf photo carefully for diseases, pests, or nutrient stress. Identify the likely crop and provide a clear, beginner-friendly diagnosis.`;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction:
      'You are an experienced agricultural plant pathologist helping beginner farmers. Examine the uploaded leaf image strictly based on visible symptoms. Return clean, practical JSON matching the requested schema. Keep advice safe, concise, and actionable. If the image is not a plant leaf, state that honestly in diseaseName and summary with severity "None" and low confidence.',
    input: [
      {
        type: 'image',
        mime_type: mimeType,
        data: base64Data,
      },
      {
        type: 'text',
        text: prompt,
      },
    ],
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          cropName: { type: 'string' },
          diseaseName: { type: 'string' },
          isHealthy: { type: 'boolean' },
          confidence: { type: 'number', description: 'Confidence percentage from 0 to 100' },
          severity: { type: 'string', enum: ['None', 'Low', 'Moderate', 'High'] },
          summary: { type: 'string' },
          symptoms: { type: 'array', items: { type: 'string' } },
          organicTreatment: { type: 'array', items: { type: 'string' } },
          chemicalTreatment: { type: 'array', items: { type: 'string' } },
          prevention: { type: 'array', items: { type: 'string' } },
        },
        required: [
          'cropName',
          'diseaseName',
          'isHealthy',
          'confidence',
          'severity',
          'summary',
          'symptoms',
          'organicTreatment',
          'chemicalTreatment',
          'prevention',
        ],
      },
    },
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('The image analysis service returned an empty response.');
  }
  const parsed = JSON.parse(text) as DiseaseDiagnosis;
  return {
    ...parsed,
    confidence: Math.max(0, Math.min(100, Math.round(parsed.confidence * 10) / 10)),
  };
}

export async function generateCropAdvice(params: {
  n: number;
  p: number;
  k: number;
  ph: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  topCrop: string;
  alternatives: string[];
}): Promise<string> {
  const ai = getClient();
  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction:
      'You are a friendly agronomist advising a beginner farmer. Write 3 short, clear sentences in plain English explaining why the recommended crop fits their field conditions and one practical planting tip. No bullet lists or markdown headings.',
    input: `Field readings: N=${params.n} kg/ha, P=${params.p} kg/ha, K=${params.k} kg/ha, pH=${params.ph}, Temp=${params.temperature}°C, Humidity=${params.humidity}%, Rainfall=${params.rainfall} mm. ML top crop: ${params.topCrop}. Alternatives: ${params.alternatives.join(', ')}.`,
    generation_config: {
      thinking_level: 'minimal',
    },
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('No advice was returned.');
  }
  return text;
}
