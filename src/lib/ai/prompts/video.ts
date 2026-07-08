
export function videoPrompt(
  title: string,
  niche: string,
  platform: string,
  script: string
) {
  return `
Return valid JSON only.

Create a video production plan for this short-form content.

Title: ${title}
Niche: ${niche}
Platform: ${platform}

Script:
${script}

JSON shape:
{
  "concept": "overall visual concept",
  "shotList": ["scene 1", "scene 2", "scene 3"],
  "voiceTiming": ["0-3s timing note", "3-10s timing note"],
  "brollIdeas": ["b-roll idea 1", "b-roll idea 2"],
  "editingNotes": "editing direction, pacing, subtitles, transitions",
  "musicStyle": "music/sound design style"
}
`;
}
'@ | Set-Content -Encoding UTF8 .\src\lib\ai\prompts\video.ts