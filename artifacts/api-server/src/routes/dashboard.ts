import { Router, type IRouter } from "express";
import { desc, count, eq, gte, and } from "drizzle-orm";
import { db, storiesTable, profilesTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetRecentStoriesResponse,
  GetUniverseStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [totalProfilesResult] = await db
    .select({ count: count() })
    .from(profilesTable);

  const [totalStoriesResult] = await db
    .select({ count: count() })
    .from(storiesTable);

  const [totalFavoritesResult] = await db
    .select({ count: count() })
    .from(storiesTable)
    .where(eq(storiesTable.isFavorite, true));

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const [storiesThisWeekResult] = await db
    .select({ count: count() })
    .from(storiesTable)
    .where(gte(storiesTable.createdAt, oneWeekAgo));

  const recentActivity = await db
    .select({ name: profilesTable.name, count: count(storiesTable.id) })
    .from(profilesTable)
    .leftJoin(storiesTable, eq(profilesTable.id, storiesTable.profileId))
    .groupBy(profilesTable.name)
    .orderBy(desc(count(storiesTable.id)))
    .limit(1);

  const universeActivity = await db
    .select({ universe: storiesTable.universe, count: count() })
    .from(storiesTable)
    .groupBy(storiesTable.universe)
    .orderBy(desc(count()))
    .limit(1);

  res.json(
    GetDashboardSummaryResponse.parse({
      totalProfiles: totalProfilesResult?.count ?? 0,
      totalStories: totalStoriesResult?.count ?? 0,
      totalFavorites: totalFavoritesResult?.count ?? 0,
      storiesThisWeek: storiesThisWeekResult?.count ?? 0,
      mostActiveProfile: recentActivity[0]?.name ?? null,
      topUniverse: universeActivity[0]?.universe ?? null,
    })
  );
});

router.get("/dashboard/recent-stories", async (_req, res): Promise<void> => {
  const stories = await db
    .select()
    .from(storiesTable)
    .orderBy(desc(storiesTable.createdAt))
    .limit(10);
  res.json(GetRecentStoriesResponse.parse(stories));
});

const UNIVERSE_LABELS: Record<string, string> = {
  adventure: "Personalized Adventure",
  princess: "Princess & Fairy Tale",
  "hindu-mythology": "Hindu Mythology",
  bible: "Bible Stories",
  "moral-educational": "Moral & Educational",
};

router.get("/dashboard/universe-stats", async (_req, res): Promise<void> => {
  const stats = await db
    .select({ universe: storiesTable.universe, count: count() })
    .from(storiesTable)
    .groupBy(storiesTable.universe)
    .orderBy(desc(count()));

  res.json(
    GetUniverseStatsResponse.parse(
      stats.map((s) => ({
        universe: s.universe,
        count: s.count,
        label: UNIVERSE_LABELS[s.universe] ?? s.universe,
      }))
    )
  );
});

export default router;
