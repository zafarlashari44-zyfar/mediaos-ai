import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import { createClient } from "@/lib/supabase/server";

type ContentPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ContentPage({
  params,
}: ContentPageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: item, error } = await supabase
    .from("content_items")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !item) {
    notFound();
  }

  return (
    <AppShell>
      <section className="p-6 md:p-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
              Content Project
            </p>

            <h1 className="mt-3 text-3xl font-bold text-white md:text-4xl">
              {item.title}
            </h1>

            <p className="mt-3 text-sm text-zinc-400">
              {item.niche || "General"} •{" "}
              {item.platform || "No platform"}
            </p>
          </div>

          <Link
            href="/pipeline"
            className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            Back to Pipeline
          </Link>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-2">
          <ContentSection
            title="Research"
            content={item.research_notes}
          />

          <ContentSection
            title="Script"
            content={item.script}
          />

          <ContentSection
            title="Thumbnail Prompt"
            content={item.thumbnail_prompt}
          />

          <ContentSection
            title="Video Plan"
            content={item.video_prompt}
          />

          <ContentSection
            title="SEO Title"
            content={item.seo_title}
          />

          <ContentSection
            title="SEO Description"
            content={item.seo_description}
          />

          <ContentSection
            title="Keywords"
            content={item.seo_keywords}
          />

          <ContentSection
            title="Hashtags"
            content={item.hashtags}
          />
        </div>
      </section>
    </AppShell>
  );
}

type ContentSectionProps = {
  title: string;
  content: string | null;
};

function ContentSection({
  title,
  content,
}: ContentSectionProps) {
  return (
    <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <h2 className="text-lg font-semibold text-white">{title}</h2>

      <pre className="mt-4 whitespace-pre-wrap break-words font-sans text-sm leading-7 text-zinc-400">
        {content?.trim() || "Not generated yet."}
      </pre>
    </article>
  );
}