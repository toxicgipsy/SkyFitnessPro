import { Link } from 'react-router';
import Dialog from '@/components/Dialog/Dialog';
import type { ApiWorkout } from '@/types/api';
import styles from './WorkoutPicker.module.css';

type WorkoutPickerProps = {
  courseId: string;
  workouts: ApiWorkout[];
  isPreview?: boolean;
  onClose: () => void;
};

export default function WorkoutPicker({
  courseId,
  workouts,
  isPreview = false,
  onClose,
}: WorkoutPickerProps) {
  return (
    <Dialog title="Выберите тренировку" onClose={onClose}>
      {workouts.length ? (
        <ul className={styles.list}>
          {workouts.map((workout, index) => (
            <li key={workout._id}>
              <Link
                className={styles.link}
                to={`/courses/${courseId}/workouts/${workout._id}${isPreview ? '?preview=member' : ''}`}
                onClick={onClose}
              >
                <span className={styles.number}>{index + 1}</span>
                <span>{workout.name}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>
          В этом курсе пока нет доступных тренировок.
        </p>
      )}
    </Dialog>
  );
}
