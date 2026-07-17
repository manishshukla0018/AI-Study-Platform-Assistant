import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { z } from 'zod';
import axios from 'axios';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json({ limit: '2mb' })); // support larger notes files

// Zod schemas for validation
const FlashcardSchema = z.object({
  id: z.number(),
  question: z.string().min(1, "Question cannot be empty"),
  answer: z.string().min(1, "Answer cannot be empty")
});

const QuizQuestionSchema = z.object({
  id: z.number(),
  question: z.string().min(1, "Quiz question cannot be empty"),
  options: z.array(z.string().min(1, "Option text cannot be empty")).length(4, "Must have exactly 4 options"),
  correctAnswer: z.number().int().min(0).max(3, "Correct answer must be a number from 0 to 3"),
  explanation: z.string().min(1, "Explanation cannot be empty")
});

const StudySessionSchema = z.object({
  title: z.string().min(1, "Title cannot be empty"),
  summary: z.string().min(1, "Summary cannot be empty"),
  flashcards: z.array(FlashcardSchema).min(1, "Must generate at least 1 flashcard"),
  quiz: z.array(QuizQuestionSchema).min(1, "Must generate at least 1 quiz question")
});

// Helper function to call Groq API using Axios
async function callGroqAPI(messages, model) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('API_KEY_MISSING');
  }

  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: model,
        messages: messages,
        temperature: 0.3,
        response_format: { type: "json_object" }
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 45000 // 45 seconds timeout
      }
    );

    const rawContent = response.data.choices?.[0]?.message?.content;
    if (!rawContent) {
      throw new Error('API_EMPTY_RESPONSE');
    }

    return rawContent;
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      throw new Error('API_TIMEOUT');
    }
    
    if (error.response) {
      const status = error.response.status;
      if (status === 429) {
        throw new Error('API_RATE_LIMIT');
      }
      console.error(`Groq API Error Status: ${status}. Details:`, error.response.data);
      throw new Error(`API_ERROR_${status}`);
    }
    
    throw error;
  }
}

// POST endpoint for generating study notes
app.post('/api/generate', async (req, res) => {
  const { text } = req.body;

  // Validate request body
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Empty input. Please provide study notes or a topic.'
    });
  }

  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

  const systemInstruction = `You are a professional study assistant. Your goal is to help students study the material provided.
You MUST output ONLY a valid, raw JSON object matching the exact schema below.
No markdown format. No code blocks. No explanations. No prefix or suffix text.

JSON Schema:
{
  "title": "A short, engaging title representing the topic",
  "summary": "A concise, well-structured summary of the key concepts from the input text. Use HTML bullet points or lists if helpful, but format the entire summary as a single string.",
  "flashcards": [
    {
      "id": 1,
      "question": "A clear, concise question covering a core concept",
      "answer": "A precise, informative answer"
    }
  ],
  "quiz": [
    {
      "id": 1,
      "question": "A conceptual multiple-choice question testing understanding",
      "options": [
        "Option A text",
        "Option B text",
        "Option C text",
        "Option D text"
      ],
      "correctAnswer": 0,
      "explanation": "A detailed explanation explaining why the correct answer is right and why other options are incorrect."
    }
  ]
}

Instructions:
1. Provide at least 5 flashcards and 5 quiz questions based on the content.
2. The "correctAnswer" property MUST be a number between 0 and 3, which is the index of the correct answer in the "options" array.
3. Make sure all JSON strings are properly escaped.`;

  const messages = [
    { role: 'system', content: systemInstruction },
    { role: 'user', content: `Generate a study session for the following topic/text:\n\n${text}` }
  ];

  try {
    let rawResponse = '';
    let parsedData = null;
    let attempts = 0;

    while (attempts < 2) {
      attempts++;
      console.log(`Generation attempt ${attempts} using model ${model}...`);
      try {
        rawResponse = await callGroqAPI(messages, model);
        
        // Clean JSON content if the model accidentally returned markdown code blocks
        let cleanJSON = rawResponse.trim();
        if (cleanJSON.startsWith('```')) {
          cleanJSON = cleanJSON.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
        }

        parsedData = JSON.parse(cleanJSON);
        
        // Validate with Zod
        StudySessionSchema.parse(parsedData);
        
        // If we reach here, validation passed!
        console.log(`Generation attempt ${attempts} succeeded and passed validation.`);
        break;
      } catch (err) {
        console.error(`Attempt ${attempts} failed:`, err.message);
        
        if (attempts === 1) {
          console.log("Attempting self-corrective retry...");
          // Append the failed response and the validation error to message history
          messages.push({ role: 'assistant', content: rawResponse || '{"error": "No response contents"}' });
          messages.push({ 
            role: 'user', 
            content: `Your previous response failed validation with the following error: ${err.message}. Please correct the response. Make sure it is standard, valid JSON (no code blocks, no trailing commas, correct types) and conforms strictly to the schema.` 
          });
        } else {
          // If second attempt fails, throw
          throw err;
        }
      }
    }

    // Defensive programming: normalise flashcard and quiz IDs to start at 1 and increment sequentially
    if (parsedData) {
      if (Array.isArray(parsedData.flashcards)) {
        parsedData.flashcards = parsedData.flashcards.map((card, idx) => ({
          ...card,
          id: idx + 1
        }));
      }
      if (Array.isArray(parsedData.quiz)) {
        parsedData.quiz = parsedData.quiz.map((q, idx) => ({
          ...q,
          id: idx + 1
        }));
      }
    }

    return res.status(200).json({
      success: true,
      data: parsedData
    });

  } catch (error) {
    console.error("Backend Generate Error:", error);

    // Map error to proper messages and statuses
    if (error.message === 'API_KEY_MISSING') {
      return res.status(500).json({
        success: false,
        error: 'Groq API Key is missing. Please configure GROQ_API_KEY in the backend .env file.'
      });
    }

    if (error.message === 'API_RATE_LIMIT') {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. The Groq API rate limit has been exceeded. Please try again later.'
      });
    }

    if (error.message === 'API_TIMEOUT') {
      return res.status(504).json({
        success: false,
        error: 'The request to Groq API timed out. The topic might be too long or the service is slow.'
      });
    }

    if (error.message.startsWith('API_ERROR_')) {
      const code = error.message.replace('API_ERROR_', '');
      return res.status(500).json({
        success: false,
        error: `Groq API returned an error (HTTP ${code}). Please try again later.`
      });
    }

    if (error instanceof SyntaxError) {
      return res.status(422).json({
        success: false,
        error: 'AI returned malformed JSON. The response structure could not be parsed.'
      });
    }

    if (error instanceof z.ZodError) {
      console.error("Zod Validation Errors:", error.errors);
      return res.status(422).json({
        success: false,
        error: 'AI returned invalid data structure. Schema validation failed.'
      });
    }

    return res.status(500).json({
      success: false,
      error: 'An unexpected server error occurred. Please try again.'
    });
  }
});

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Study Assistant Backend is running.' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
