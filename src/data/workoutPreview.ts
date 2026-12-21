import type { ApiWorkout } from '@/types/api';

const names = [
  'Утренняя практика',
  'Красота и здоровье',
  'Асаны стоя',
  'Растягиваем мышцы бедра',
  'Гибкость спины',
];
const exercises = [
  'Наклоны вперед',
  'Наклоны назад',
  'Поднятие ног, согнутых в коленях',
];
export const previewWorkouts: ApiWorkout[] = names.map((name, index) => ({
  _id: `preview-${index + 1}`,
  name,
  video: 'https://www.youtube.com/embed/gJPs7b8SpVw',
  exercises: Array.from({ length: 9 }, (_, exercise) => ({
    _id: `exercise-${exercise + 1}`,
    name: exercises[exercise % 3],
    quantity: 50,
  })),
}));
