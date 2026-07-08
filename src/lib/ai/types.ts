export type ResearchResult = {
  research: string;
  keyPoints: string[];
  sources: string[];
};

export type ScriptResult = {
  hook: string;
  script: string;
  cta: string;
};

export type ThumbnailResult = {
  title: string;
  prompt: string;
};

export type SEOResult = {
  title: string;
  description: string;
  keywords: string[];
  hashtags: string[];
};