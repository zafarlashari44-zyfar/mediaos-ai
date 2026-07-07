import { createClient } from "@/lib/supabase/client";

export type ContentItem = {
  id: string;
  user_id: string;
  title: string;
  niche: string | null;
  platform: string | null;
  stage: string;
  status: string;
  score: number | null;
  notes: string | null;
  created_at: string;
};

export async function getContentItems() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as ContentItem[];
}

export async function createContentItem(input: {
  title: string;
  niche?: string;
  platform?: string;
  stage?: string;
  status?: string;
  score?: number;
  notes?: string;
}) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { data, error } = await supabase
    .from("content_items")
    .insert({
      user_id: user.id,
      title: input.title,
      niche: input.niche ?? null,
      platform: input.platform ?? null,
      stage: input.stage ?? "idea",
      status: input.status ?? "draft",
      score: input.score ?? 0,
      notes: input.notes ?? null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as ContentItem;
}