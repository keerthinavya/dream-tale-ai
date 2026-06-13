import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, storiesTable, profilesTable } from "@workspace/db";
import {
  ListStoriesQueryParams,
  ListStoriesResponse,
  CreateStoryBody,
  GetStoryParams,
  GetStoryResponse,
  DeleteStoryParams,
  ToggleFavoriteParams,
  ToggleFavoriteResponse,
  UpdateStoryPrivacyParams,
  UpdateStoryPrivacyBody,
  MakeStoryChoiceParams,
  MakeStoryChoiceBody,
  MakeStoryChoiceResponse,
} from "@workspace/api-zod";
import { generateStoryWithGemini, continueStoryWithGemini } from "../lib/gemini";
import { generateFallbackStory } from "../lib/storyEngine";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/stories", async (req, res): Promise<void> => {
  const parsed = ListStoriesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const conditions = [];
  if (parsed.data.profileId != null) {
    conditions.push(eq(storiesTable.profileId, parsed.data.profileId));
  }
  if (parsed.data.universe != null) {
    conditions.push(eq(storiesTable.universe, parsed.data.universe));
  }
  if (parsed.data.isFavorite != null) {
    conditions.push(eq(storiesTable.isFavorite, parsed.data.isFavorite));
  }

  const stories =
    conditions.length > 0
      ? await db.select().from(storiesTable).where(and(...conditions))
      : await db.select().from(storiesTable);

  res.json(ListStoriesResponse.parse(stories.map(serializeStory)));
});

router.post("/stories", async (req, res): Promise<void> => {
  const parsed = CreateStoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.id, parsed.data.profileId));

  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  // Prefer the per-story language chosen in the wizard; fall back to the profile's language
  const storyLanguage = parsed.data.language ?? profile.language ?? "en";

  req.log.info({ universe: parsed.data.universe, profile: profile.name, language: storyLanguage }, "Generating story with Gemini");

  let title: string;
  let content: string;

  try {
    // Use Gemini AI to generate a unique, personalised story in the chosen language
    const generated = await generateStoryWithGemini({
      childName: profile.name,
      age: profile.age,
      readingLevel: profile.readingLevel,
      language: storyLanguage,
      universe: parsed.data.universe,
      genre: parsed.data.genre,
      mood: parsed.data.mood,
      storyStyle: parsed.data.storyStyle,
      wordLength: parsed.data.wordLength,
      creativity: parsed.data.creativity ?? 0.7,
      characterName: parsed.data.characterName,
      moralLesson: parsed.data.moralLesson,
      kingdomName: parsed.data.kingdomName,
      magicalPowers: parsed.data.magicalPowers,
    });
    title = generated.title;
    content = generated.content;
    req.log.info({ title }, "Gemini story generation succeeded");
  } catch (err) {
    const e = err as { status?: number };
    // On quota/auth errors, fall back to template engine so the app still works
    const isQuotaOrAuthError = e?.status === 429 || e?.status === 403 || e?.status === 401;
    if (isQuotaOrAuthError) {
      req.log.warn({ status: e?.status }, "Gemini quota/auth error — using template fallback");
      const fallback = generateFallbackStory({
        childName: profile.name,
        age: profile.age,
        readingLevel: profile.readingLevel,
        language: storyLanguage,
        universe: parsed.data.universe,
        genre: parsed.data.genre,
        mood: parsed.data.mood,
        storyStyle: parsed.data.storyStyle,
        wordLength: parsed.data.wordLength,
        creativity: parsed.data.creativity ?? 0.7,
        characterName: parsed.data.characterName,
        moralLesson: parsed.data.moralLesson,
        kingdomName: parsed.data.kingdomName,
        magicalPowers: parsed.data.magicalPowers,
      });
      title = fallback.title;
      content = fallback.content;
      req.log.info({ title }, "Template fallback story generated");
    } else {
      req.log.error({ err }, "Gemini generation failed (non-quota error)");
      res.status(502).json({ error: "Story generation failed. Please try again." });
      return;
    }
  }

  // Generate choose-your-adventure choices with Gemini if creativity is high
  let choices: string[] | null = null;
  if ((parsed.data.creativity ?? 0.7) >= 0.6) {
    choices = [
      `Continue the adventure deeper into the magical world`,
      `Return home with newfound wisdom`,
      `Make a new friend and go on another quest`,
    ];
  }

  const [story] = await db
    .insert(storiesTable)
    .values({
      profileId: parsed.data.profileId,
      title,
      content,
      universe: parsed.data.universe,
      genre: parsed.data.genre,
      mood: parsed.data.mood,
      storyStyle: parsed.data.storyStyle,
      wordLength: parsed.data.wordLength,
      creativity: parsed.data.creativity ?? 0.7,
      moralLesson: parsed.data.moralLesson,
      characterName: parsed.data.characterName,
      language: storyLanguage,
      choices: choices ? JSON.stringify(choices) : null,
      isFavorite: false,
      readingProgress: 0,
    })
    .returning();

  res.status(201).json(GetStoryResponse.parse(serializeStory(story)));
});

router.get("/stories/:id", async (req, res): Promise<void> => {
  const params = GetStoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [story] = await db
    .select()
    .from(storiesTable)
    .where(eq(storiesTable.id, params.data.id));

  if (!story) {
    res.status(404).json({ error: "Story not found" });
    return;
  }

  res.json(GetStoryResponse.parse(serializeStory(story)));
});

router.delete("/stories/:id", async (req, res): Promise<void> => {
  const params = DeleteStoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [story] = await db
    .delete(storiesTable)
    .where(eq(storiesTable.id, params.data.id))
    .returning();

  if (!story) {
    res.status(404).json({ error: "Story not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/stories/:id/favorite", async (req, res): Promise<void> => {
  const params = ToggleFavoriteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(storiesTable)
    .where(eq(storiesTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Story not found" });
    return;
  }

  const [story] = await db
    .update(storiesTable)
    .set({ isFavorite: !existing.isFavorite })
    .where(eq(storiesTable.id, params.data.id))
    .returning();

  res.json(ToggleFavoriteResponse.parse(serializeStory(story)));
});

router.patch("/stories/:id/privacy", async (req, res): Promise<void> => {
  const params = UpdateStoryPrivacyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateStoryPrivacyBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(storiesTable)
    .where(eq(storiesTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Story not found" });
    return;
  }

  const updates: Partial<typeof storiesTable.$inferInsert> = {};
  if (body.data.isPublic !== undefined) updates.isPublic = body.data.isPublic;
  if (body.data.hideChildName !== undefined) updates.hideChildName = body.data.hideChildName;

  const [story] = await db
    .update(storiesTable)
    .set(updates)
    .where(eq(storiesTable.id, params.data.id))
    .returning();

  res.json(GetStoryResponse.parse(serializeStory(story)));
});

router.post("/stories/:id/choice", async (req, res): Promise<void> => {
  const params = MakeStoryChoiceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = MakeStoryChoiceBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(storiesTable)
    .where(eq(storiesTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Story not found" });
    return;
  }

  req.log.info({ choice: body.data.choice }, "Continuing story with Gemini");

  let continuation: string;
  try {
    // Use Gemini to continue the story based on the child's choice
    continuation = await continueStoryWithGemini(
      existing.content,
      body.data.choice,
      existing.characterName ?? "the hero",
      "English"
    );
  } catch (err) {
    req.log.error({ err }, "Gemini continuation failed, using fallback");
    continuation = `\n\n${existing.characterName ?? "The hero"} chose to ${body.data.choice.toLowerCase()}.\n\nAnd so the adventure continued with courage and joy. Every step of the journey brought new wonders, new friends, and new wisdom.\n\n**The End**\n\n*Moral: Every choice is a new beginning.*`;
  }

  const newContent = existing.content + "\n\n---\n\n" + continuation;

  const [story] = await db
    .update(storiesTable)
    .set({ content: newContent, choices: null })
    .where(eq(storiesTable.id, params.data.id))
    .returning();

  res.json(MakeStoryChoiceResponse.parse(serializeStory(story)));
});

function serializeStory(story: typeof storiesTable.$inferSelect) {
  let choices: string[] | null = null;
  if (story.choices) {
    try {
      choices = JSON.parse(story.choices);
    } catch {
      choices = null;
    }
  }
  return { ...story, choices };
}

export default router;
