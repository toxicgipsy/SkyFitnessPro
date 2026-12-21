export type CoursePreview = {
  id: string;
  title: string;
  image: string;
  durationDays: number;
  dailyMinutes: { from: number; to: number };
  accentColor: string;
};

export type CourseDetails = CoursePreview & {
  description?: string;
  banner?: string;
  bannerWidth?: number;
  bannerColor?: string;
  fitting?: string[];
  directions?: string[];
};

export type EnrolledCourse = { course: CoursePreview; progress: number };
