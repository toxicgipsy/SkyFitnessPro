export type ApiUser = { email: string; selectedCourses: string[] };
export type ApiCourse = {
  order?: number;
  _id: string;
  nameRU: string;
  nameEN: string;
  description: string;
  directions: string[];
  fitting: string[];
  workouts: string[];
  difficulty?: string;
  durationInDays?: number;
  dailyDurationInMinutes?: { from: number; to: number };
};
export type ApiExercise = { _id: string; name: string; quantity: number };
export type ApiWorkout = {
  _id: string;
  name: string;
  video: string;
  exercises: ApiExercise[];
};
export type ApiWorkoutProgress = {
  workoutId: string;
  workoutCompleted: boolean;
  progressData: number[];
};
export type ApiCourseProgress = {
  courseId: string;
  courseCompleted: boolean;
  workoutsProgress: ApiWorkoutProgress[];
};
