export type CoursePreview = {
  id: string;
  title: string;
  image: string;
  durationDays: number;
  dailyMinutes: { from: number; to: number };
  accentColor: string;
};

export type CourseDetails = CoursePreview & {
  banner?: string;
  fitting?: string[];
  directions?: string[];
};
