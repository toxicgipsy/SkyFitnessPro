import { useEffect, useId, useRef, useState } from 'react';
import Button from '@/components/Button/Button';
import Dialog from '@/components/Dialog/Dialog';
import FormField from '@/components/FormField/FormField';
import { getExerciseName } from '@/utils/workout';
import type { ApiExercise } from '@/types/api';
import styles from './ProgressDialog.module.css';

type ProgressDialogProps = {
  exercises: ApiExercise[];
  progress: number[];
  onClose: () => void;
  onSave: (progress: number[], signal?: AbortSignal) => Promise<void>;
  onSaved: (progress: number[]) => void;
};

export default function ProgressDialog({
  exercises,
  progress,
  onClose,
  onSave,
  onSaved,
}: ProgressDialogProps) {
  const [values, setValues] = useState(() =>
    exercises.map((_, index) => String(progress[index] ?? 0)),
  );
  const [error, setError] = useState('');
  const [invalidIndex, setInvalidIndex] = useState<number>();
  const [isPending, setIsPending] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const errorId = useId();
  useEffect(() => () => controller.current?.abort(), []);
  return (
    <Dialog
      title="Мой прогресс"
      className={styles.dialog}
      titleClassName={styles.title}
      onClose={onClose}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (isPending) return;
          const counts = values.map(Number);
          const invalid = values.findIndex(
            (value, index) =>
              !value.trim() ||
              !Number.isInteger(counts[index]) ||
              counts[index] < 0 ||
              counts[index] > exercises[index].quantity,
          );
          if (invalid !== -1) {
            setInvalidIndex(invalid);
            setError(
              `Укажите целое число от 0 до ${exercises[invalid].quantity}.`,
            );
            return;
          }
          const abort = new AbortController();
          controller.current = abort;
          setIsPending(true);
          setError('');
          setInvalidIndex(undefined);
          void onSave(counts, abort.signal)
            .then(() => {
              if (!abort.signal.aborted) onSaved(counts);
            })
            .catch((reason: unknown) => {
              if (!abort.signal.aborted)
                setError(
                  reason instanceof Error
                    ? reason.message
                    : 'Не удалось сохранить прогресс.',
                );
            })
            .finally(() => {
              if (!abort.signal.aborted) {
                setIsPending(false);
                controller.current = null;
              }
            });
        }}
      >
        <div className={styles.fields}>
          {exercises.map((exercise, index) => {
            const name = getExerciseName(exercise.name);
            const label = `Сколько раз вы сделали ${name.charAt(0).toLocaleLowerCase('ru') + name.slice(1)}?`;
            return (
              <FormField
                key={exercise._id}
                label={label}
                visibleLabel
                type="number"
                inputMode="numeric"
                min="0"
                max={exercise.quantity}
                step="1"
                required
                value={values[index]}
                placeholder="0"
                disabled={isPending}
                onChange={(event) => {
                  setValues((current) =>
                    current.map((value, itemIndex) =>
                      itemIndex === index ? event.target.value : value,
                    ),
                  );
                  setInvalidIndex(undefined);
                  setError('');
                }}
                invalid={invalidIndex === index}
                errorId={errorId}
              />
            );
          })}
        </div>
        {error && (
          <p className={styles.error} id={errorId} role="alert">
            {error}
          </p>
        )}
        <Button type="submit" className={styles.save} disabled={isPending}>
          {isPending ? 'Сохраняем…' : 'Сохранить'}
        </Button>
      </form>
    </Dialog>
  );
}
