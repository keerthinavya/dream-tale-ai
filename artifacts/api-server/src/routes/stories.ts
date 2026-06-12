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
  MakeStoryChoiceParams,
  MakeStoryChoiceBody,
  MakeStoryChoiceResponse,
} from "@workspace/api-zod";
import { generateStory } from "../lib/storyEngine";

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

  const generated = generateStory({
    profile,
    universe: parsed.data.universe,
    genre: parsed.data.genre,
    mood: parsed.data.mood,
    storyStyle: parsed.data.storyStyle,
    wordLength: parsed.data.wordLength,
    creativity: parsed.data.creativity,
    characterName: parsed.data.characterName,
    characterType: parsed.data.characterType,
    moralLesson: parsed.data.moralLesson,
    kingdomName: parsed.data.kingdomName,
    magicalPowers: parsed.data.magicalPowers,
  });

  const [story] = await db
    .insert(storiesTable)
    .values({
      profileId: parsed.data.profileId,
      title: generated.title,
      content: generated.content,
      universe: parsed.data.universe,
      genre: parsed.data.genre,
      mood: parsed.data.mood,
      storyStyle: parsed.data.storyStyle,
      wordLength: parsed.data.wordLength,
      creativity: parsed.data.creativity ?? 0.7,
      moralLesson: parsed.data.moralLesson,
      characterName: parsed.data.characterName,
      choices: generated.choices ? JSON.stringify(generated.choices) : null,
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

  const choiceContinuation = `\n\n---\n\n**${existing.characterName || "The hero"} chose: ${body.data.choice}**\n\nAnd so the adventure continued in a wonderful new direction...\n\nWith brave heart and curious spirit, ${existing.characterName || "our hero"} set off to ${body.data.choice.toLowerCase()}. The path ahead glimmered with possibility, each step bringing new wonders and discoveries. Along the way, friendships were forged, wisdom was gained, and the world became a little more magical.\n\nAnd though the journey was long, every step was filled with joy — because the greatest adventure is the one you choose for yourself.\n\n**The End — for now!**\n\n*Your choice made the story uniquely yours.*`;

  const newContent = existing.content + choiceContinuation;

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
