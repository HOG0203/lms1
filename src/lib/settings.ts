import { supabase } from "@/lib/supabase";

export interface SystemSettings {
  videoThreshold: number;
  quizPassingScore: number;
}

export async function getSystemSettings(): Promise<SystemSettings> {
  const { data } = await supabase.from("system_settings").select("*");
  
  const settings: SystemSettings = {
    videoThreshold: 0.95,
    quizPassingScore: 80,
  };

  data?.forEach((item) => {
    if (item.key === "video_completion_threshold") settings.videoThreshold = parseFloat(item.value);
    if (item.key === "quiz_passing_score") settings.quizPassingScore = parseInt(item.value, 10);
  });

  return settings;
}
