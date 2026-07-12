export type PlannedScene = {
  id: number;
  durationSeconds: number;
  narration: string;
  imagePrompt: string;
  imageUrl?: string | null;
  caption: string;
  cameraMovement: string;
  transition: string;
};

export type ScenePlan = {
  title: string;
  totalDurationSeconds: number;
  scenes: PlannedScene[];
};