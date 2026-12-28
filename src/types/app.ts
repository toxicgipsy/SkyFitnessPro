export type AppIntent =
  { type: 'add-course'; courseId: string } | { type: 'navigate'; path: string };
