import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from "./logger";

if (!process.env.GEMINI_API_KEY) {
  logger.warn("GEMINI_API_KEY is not set — AI story generation will use fallback templates");
}

// Lazily initialise so the server starts even if the key is missing
let _genAI: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!_genAI) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY environment variable is not set");
    }
    _genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return _genAI;
}

export interface GeminiStoryRequest {
  childName: string;
  age: number;
  readingLevel: string;
  language: string;
  universe: string;
  genre: string;
  mood: string;
  storyStyle: string;
  wordLength: string;
  creativity: number;
  characterName?: string | null;
  moralLesson?: string | null;
  kingdomName?: string | null;
  magicalPowers?: string | null;
}

const WORD_COUNTS: Record<string, number> = {
  short: 300,
  medium: 700,
  long: 1200,
};

const UNIVERSE_CONTEXT: Record<string, string> = {
  adventure: "a magical world of forests, hidden treasures, talking animals, and brave quests",
  princess: "an enchanted fairy-tale kingdom with castles, unicorns, royal balls, and magic spells",
  disney: "a Disney-style animated magical world full of wonder, sidekicks, songs, and heartfelt moments",
  "hindu-mythology": "the sacred ancient world of Bharat where gods walk among mortals — include characters from Ramayana, Mahabharata, or stories of Krishna, Rama, Hanuman, Ganesha, Shiva, Durga, or Saraswati",
  bible: "the biblical world of ancient lands, miracles, parables, and teachings of kindness and faith — stories like The Good Samaritan, David and Goliath, or the parables of Jesus",
  "moral-educational": "a modern community setting with school friends, helpful neighbours, and everyday adventures that teach important life values",
  animals: "a vibrant animal kingdom where clever and kind animals go on adventures and learn life lessons together",
  fantasy: "a high-fantasy realm of wizards, dragons, magical academies, and ancient prophecies",
  "space-science": "the exciting cosmos of space exploration, friendly aliens, futuristic robots, and scientific discovery",
};

const MOOD_INSTRUCTIONS: Record<string, string> = {
  peaceful: "The story should feel calm, gentle, and soothing — perfect for bedtime.",
  funny: "The story should be humorous, playful, and full of silly moments that will make children laugh.",
  exciting: "The story should be thrilling and fast-paced with an exciting adventure.",
  educational: "The story should naturally teach something interesting and factual while staying engaging.",
  emotional: "The story should be heartwarming and touching, with moments that feel meaningful.",
  inspirational: "The story should be uplifting and motivating, ending with a sense of hope and possibility.",
};

const READING_LEVEL_INSTRUCTIONS: Record<string, string> = {
  beginner: "Use very simple words and very short sentences. Explain any tricky words simply. Perfect for ages 3-5.",
  intermediate: "Use descriptive language and moderate vocabulary. Ideal for ages 6-9.",
  advanced: "Use rich vocabulary, vivid imagery, and a more complex narrative structure. Ideal for ages 10-12.",
};

/**
 * Build a rich, detailed prompt for Gemini based on story parameters.
 */
function buildPrompt(req: GeminiStoryRequest): string {
  const targetWords = WORD_COUNTS[req.wordLength] ?? 700;
  const heroName = req.characterName || req.childName;
  const universeContext = UNIVERSE_CONTEXT[req.universe] ?? req.universe;
  const moodInstruction = MOOD_INSTRUCTIONS[req.mood] ?? "";
  const readingInstruction = READING_LEVEL_INSTRUCTIONS[req.readingLevel] ?? "";
  const moralClause = req.moralLesson
    ? `The story must teach this moral lesson: "${req.moralLesson}".`
    : "Include a gentle, positive moral or life lesson at the end.";
  const kingdomClause = req.kingdomName ? ` The story is set in the kingdom of "${req.kingdomName}".` : "";
  const powersClause = req.magicalPowers ? ` The hero has these magical powers: ${req.magicalPowers}.` : "";

  return `You are a world-class children's storyteller. Write an original, imaginative, age-appropriate story for a child.

STORY PARAMETERS:
- Hero/Main character name: ${heroName}
- Child's age: ${req.age} years old
- Story universe/setting: ${universeContext}${kingdomClause}${powersClause}
- Genre: ${req.genre}
- Mood: ${req.mood} — ${moodInstruction}
- Story style: ${req.storyStyle}
- Target length: approximately ${targetWords} words
- Reading level: ${req.readingLevel} — ${readingInstruction}
- Language: Write the entire story in ${req.language}

REQUIREMENTS:
1. Make ${heroName} the hero who drives the story forward.
2. ${moralClause}
3. Use rich, sensory descriptions — what the characters see, hear, smell, and feel.
4. Include at least one exciting challenge or problem the hero must solve.
5. The story must have a warm, happy, satisfying ending.
6. Use culturally respectful and child-friendly language throughout.
7. Do NOT use emojis in the story text.
8. Write in clear, flowing paragraphs separated by blank lines.
9. End with a clear "The End" marker and a one-line moral lesson summary.
10. Give the story a creative, captivating title on the very first line, formatted as: TITLE: [Your Title Here]

Write the story now:`;
}

/**
 * Generate a story using Google Gemini API.
 * Returns { title, content } or throws on failure.
 */
export async function generateStoryWithGemini(
  req: GeminiStoryRequest
): Promise<{ title: string; content: string }> {
  const client = getClient();

  // gemini-1.5-flash is fast, affordable, and great for creative writing
  const model = client.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      temperature: Math.min(Math.max(req.creativity, 0.1), 1.0),
      topP: 0.95,
      maxOutputTokens: 2048,
    },
  });

  const prompt = buildPrompt(req);
  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();

  // Extract title from the first line if present
  let title = `${req.characterName || req.childName}'s Magical Adventure`;
  let content = text;

  const titleMatch = text.match(/^TITLE:\s*(.+)/m);
  if (titleMatch) {
    title = titleMatch[1].trim();
    // Remove the title line from content
    content = text.replace(/^TITLE:\s*.+\n?/m, "").trim();
  }

  return { title, content };
}

/**
 * Continue a story based on a choose-your-adventure choice.
 */
export async function continueStoryWithGemini(
  originalContent: string,
  choice: string,
  childName: string,
  language: string
): Promise<string> {
  const client = getClient();
  const model = client.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      temperature: 0.8,
      topP: 0.95,
      maxOutputTokens: 1024,
    },
  });

  const prompt = `Here is the beginning of a children's story:

---
${originalContent}
---

The child chose: "${choice}"

Continue the story from this choice in 200-300 words. Keep the same warm, child-friendly tone. Write only the continuation text — no headings. End with "The End" and a one-line moral lesson. Write in ${language}.`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}
