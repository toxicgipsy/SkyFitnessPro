import { useState } from 'react';
import { useNavigate } from 'react-router';
import Button from '@/components/Button/Button';
import Dialog from '@/components/Dialog/Dialog';
import type { ApiWorkout } from '@/types/api';
import styles from './WorkoutPicker.module.css';

type WorkoutPickerProps = {
  courseId: string;
  courseTitle?: string;
  workouts: ApiWorkout[];
  completedWorkoutIds?: string[];
  isPreview?: boolean;
  onClose: () => void;
};

export default function WorkoutPicker({
  courseId,
  courseTitle = 'Йога',
  workouts,
  completedWorkoutIds = [],
  isPreview = false,
  onClose,
}: WorkoutPickerProps) {
  const [selectedId, setSelectedId] = useState(
    () =>
      workouts.find((item) => !completedWorkoutIds.includes(item._id))?._id ??
      workouts[0]?._id ??
      '',
  );
  const navigate = useNavigate();
  return (
    <Dialog
      title="Выберите тренировку"
      className={styles.dialog}
      titleClassName={styles.title}
      onClose={onClose}
    >
      {workouts.length ? (
        <>
          <fieldset className={styles.list}>
            <legend className={styles.hidden}>Тренировки курса</legend>
            {workouts.map((workout, index) => (
              <label
                key={workout._id}
                className={styles.row}
                data-selected={selectedId === workout._id || undefined}
              >
                <input
                  className={styles.radio}
                  type="radio"
                  name="workout"
                  value={workout._id}
                  checked={selectedId === workout._id}
                  onChange={() => setSelectedId(workout._id)}
                />
                <span className={styles.indicator} aria-hidden="true">
                  {completedWorkoutIds.includes(workout._id) ? (
                    <img
                      src="/icons/check-circle.svg"
                      width="24"
                      height="24"
                      alt="Выполнена"
                    />
                  ) : (
                    <span className={styles.circle} />
                  )}
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>
                    {workout.name.replace(
                      /^(?:Урок|Тренировка)\s*\d+[.:-]?\s*/i,
                      '',
                    ) || workout.name}
                  </span>
                  <span className={styles.subtitle}>
                    {courseTitle} на каждый день / {index + 1} день
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          <Button
            className={styles.start}
            disabled={!selectedId}
            onClick={() => {
              onClose();
              navigate(
                `/courses/${courseId}/workouts/${selectedId}${isPreview ? '?preview=member' : ''}`,
              );
            }}
          >
            Начать
          </Button>
        </>
      ) : (
        <p className={styles.empty}>
          В этом курсе пока нет доступных тренировок.
        </p>
      )}
    </Dialog>
  );
}
