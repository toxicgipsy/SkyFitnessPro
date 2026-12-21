import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import Button from '@/components/Button/Button';
import Container from '@/components/Container/Container';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import type { ApiWorkout } from '@/types/api';
import type { UserPreview } from '@/types/user';
import styles from './WorkoutPage.module.css';

type WorkoutPageProps = {
  workout: ApiWorkout;
  initialProgress: number[];
  user: UserPreview;
  isPreview?: boolean;
  onSignOut: () => void;
  onSave: (progress: number[]) => Promise<void>;
};

function youtubeEmbed(video: string): string | undefined {
  try {
    const url = new URL(video);
    if (url.protocol !== 'https:') return;
    if (
      ![
        'youtube.com',
        'www.youtube.com',
        'youtu.be',
        'www.youtube-nocookie.com',
      ].includes(url.hostname)
    )
      return;
    const id =
      url.hostname === 'youtu.be'
        ? url.pathname.slice(1)
        : url.pathname.startsWith('/embed/')
          ? url.pathname.slice(7)
          : url.searchParams.get('v');
    if (id && /^[a-zA-Z0-9_-]{11}$/.test(id))
      return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    return;
  }
}

export default function WorkoutPage({
  workout,
  initialProgress,
  user,
  isPreview = false,
  onSignOut,
  onSave,
}: WorkoutPageProps) {
  const navigate = useNavigate();
  const [values, setValues] = useState(() =>
    workout.exercises.map((_, index) => String(initialProgress[index] ?? 0)),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const video = youtubeEmbed(workout.video);
  const profilePath = `/profile${isPreview ? '?preview=member' : ''}`;
  return (
    <>
      <SiteHeader
        user={user}
        showTagline={false}
        onSignOut={onSignOut}
        onProfile={() => {
          navigate(profilePath);
        }}
      />
      <main className={styles.main}>
        <Container>
          <Link to={profilePath} className={styles.back}>
            ← Мои курсы
          </Link>
          <h1 className={styles.title}>{workout.name}</h1>
          {video ? (
            <iframe
              className={styles.video}
              src={video}
              title={workout.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <div className={styles.videoEmpty}>
              Для этой тренировки пока нет видео.
            </div>
          )}
          {workout.exercises.length > 0 && (
            <section
              className={styles.exercises}
              aria-labelledby="workout-exercises"
            >
              <h2 id="workout-exercises">Мой прогресс</h2>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const counts = values.map(Number);
                  if (
                    values.some((value) => !value.trim()) ||
                    counts.some(
                      (value, index) =>
                        !Number.isInteger(value) ||
                        value < 0 ||
                        value > workout.exercises[index].quantity,
                    )
                  ) {
                    setError(
                      'Укажите количество повторений от нуля до цели упражнения.',
                    );
                    return;
                  }
                  setIsSaving(true);
                  setError('');
                  setMessage('');
                  void onSave(counts)
                    .then(() => setMessage('Прогресс сохранён'))
                    .catch((reason: unknown) =>
                      setError(
                        reason instanceof Error
                          ? reason.message
                          : 'Не удалось сохранить прогресс.',
                      ),
                    )
                    .finally(() => setIsSaving(false));
                }}
              >
                {workout.exercises.map((exercise, index) => (
                  <label
                    className={styles.exercise}
                    key={exercise._id}
                    htmlFor={`exercise-${exercise._id}`}
                  >
                    <span>
                      {exercise.name}
                      <small>Цель: {exercise.quantity} повторений</small>
                    </span>
                    <input
                      id={`exercise-${exercise._id}`}
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max={exercise.quantity}
                      step="1"
                      required
                      value={values[index]}
                      disabled={isSaving}
                      onChange={(event) =>
                        setValues((current) =>
                          current.map((value, itemIndex) =>
                            itemIndex === index ? event.target.value : value,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
                {error && (
                  <p role="alert" className={styles.error}>
                    {error}
                  </p>
                )}
                {message && <p role="status">{message}</p>}
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Сохраняем…' : 'Сохранить прогресс'}
                </Button>
              </form>
            </section>
          )}
        </Container>
      </main>
    </>
  );
}
