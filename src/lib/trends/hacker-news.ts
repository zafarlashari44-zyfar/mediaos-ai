export type HackerNewsTrend = {
  objectId: string;
  title: string;
  url: string | null;
  author: string;
  points: number;
  comments: number;
  createdAt: string;
  ageInHours: number;
  trendScore: number;
};

type HackerNewsHit = {
  objectID?: string;
  title?: string | null;
  url?: string | null;
  author?: string;
  points?: number | null;
  num_comments?: number | null;
  created_at?: string;
};

type HackerNewsResponse = {
  hits?: HackerNewsHit[];
};

function calculateAgeInHours(createdAt: string): number {
  const createdTime = new Date(createdAt).getTime();

  if (!Number.isFinite(createdTime)) return 1;

  return Math.max(
    1,
    (Date.now() - createdTime) / (1000 * 60 * 60)
  );
}

function calculateTrendScore(
  points: number,
  comments: number,
  ageInHours: number
) {
  const activity = points + comments * 2;
  const velocity = activity / Math.max(ageInHours, 1);

  return Math.round(
    Math.min(100, Math.log10(velocity + 1) * 35)
  );
}

export async function getHackerNewsTrends(input: {
  query: string;
  maxResults?: number;
}): Promise<HackerNewsTrend[]> {
  const query = input.query.trim();

  if (!query) {
    throw new Error("Query is required.");
  }

  const maxResults = Math.min(
    Math.max(input.maxResults ?? 20, 1),
    50
  );

  const sevenDaysAgo = Math.floor(
    (Date.now() - 7 * 24 * 60 * 60 * 1000) / 1000
  );

  const params = new URLSearchParams({
    query,
    tags: "story",
    hitsPerPage: String(maxResults),
    numericFilters: `created_at_i>${sevenDaysAgo}`,
  });

  const response = await fetch(
    `https://hn.algolia.com/api/v1/search?${params.toString()}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch Hacker News.");
  }

  const data = (await response.json()) as HackerNewsResponse;

  return (data.hits ?? [])
    .filter(
      (hit) =>
        typeof hit.title === "string" &&
        typeof hit.objectID === "string"
    )
    .map((hit) => {
      const createdAt =
        hit.created_at ?? new Date().toISOString();

      const points = Number(hit.points ?? 0);
      const comments = Number(hit.num_comments ?? 0);

      const ageInHours = calculateAgeInHours(createdAt);

      return {
        objectId: hit.objectID!,
        title: hit.title!,
        url: hit.url ?? null,
        author: hit.author ?? "Unknown",
        points,
        comments,
        createdAt,
        ageInHours: Number(ageInHours.toFixed(1)),
        trendScore: calculateTrendScore(
          points,
          comments,
          ageInHours
        ),
      };
    })
    .sort((a, b) => b.trendScore - a.trendScore);
}