import type { ScenePlan } from "@/lib/ai/scene-types";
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
  research_notes: string | null;
  script: string | null;
  thumbnail_prompt: string | null;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  hashtags: string | null;
  video_prompt: string | null;
  scene_plan: ScenePlan | null;
  publish_url: string | null;
  created_at: string;
  updated_at: string | null;
  voiceover_url: string | null;
};

type CreateContentItemInput = {
  title: string;
  niche?: string;
  platform?: string;
  stage?: string;
  status?: string;
  score?: number;
  notes?: string;
};

type UpdateContentItemInput = Partial<
  Omit<ContentItem, "id" | "user_id" | "created_at">
>;

export async function getContentItems() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("User not authenticated. Please login again.");

  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as ContentItem[];
}

export async function getContentItemById(id: string) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("User not authenticated. Please login again.");

  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error) throw new Error(error.message);

  return data as ContentItem;
}

export async function createContentItem(input: CreateContentItemInput) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("User not authenticated. Please login again.");

  const cleanTitle = input.title.trim();
  if (!cleanTitle) throw new Error("Title is required.");

  const { data, error } = await supabase
    .from("content_items")
    .insert({
      user_id: user.id,
      title: cleanTitle,
      niche: input.niche?.trim() || null,
      platform: input.platform?.trim() || null,
      stage: input.stage ?? "idea",
      status: input.status ?? "new",
      score: input.score ?? 0,
      notes: input.notes?.trim() || null,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as ContentItem;
}

export async function updateContentItem(
  id: string,
  input: UpdateContentItemInput
) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("User not authenticated. Please login again.");

  const { data, error } = await supabase
    .from("content_items")
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as ContentItem;
}