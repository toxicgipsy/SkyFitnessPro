import { useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import Button from '@/components/Button/Button';
import Container from '@/components/Container/Container';
import CourseProgress from '@/components/CourseProgress/CourseProgress';
import ProgressDialog from '@/components/ProgressDialog/ProgressDialog';
import ProgressSuccess from '@/components/ProgressSuccess/ProgressSuccess';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import VideoPlayer from '@/components/VideoPlayer/VideoPlayer';
import { exercisePercentage, getExerciseName } from '@/utils/workout';
import type { ApiWorkout } from '@/types/api';
import type { UserPreview } from '@/types/user';
import styles from './WorkoutPage.module.css';

type WorkoutPageProps = {
  workout: ApiWorkout;
  courseTitle?: string;
  workoutNumber?: number;
  initialProgress: number[];
  user: UserPreview;
  isPreview?: boolean;
  onSignOut: () => void;
  onSave: (progress: number[], signal?: AbortSignal) => Promise<void>;
};

export default function WorkoutPage({
  workout,
  courseTitle = 'Йога',
  workoutNumber = 1,
  initialProgress,
  user,
  isPreview = false,
  onSignOut,
  onSave,
}: WorkoutPageProps) {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(() =>
    workout.exercises.map((_, index) => initialProgress[index] ?? 0),
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const columns =
    workout.exercises.length > 4
      ? 3
      : Math.min(3, Math.max(1, workout.exercises.length));
  const rows = Math.max(1, Math.ceil(workout.exercises.length / columns));
  return (
    <>
      <SiteHeader
        user={user}
        showTagline={false}
        onSignOut={onSignOut}
        onProfile={() =>
          navigate(`/profile${isPreview ? '?preview=member' : ''}`)
        }
      />
      <main className={styles.main}>
        <Container>
          <h1 className={styles.title}>{courseTitle}</h1>
          <VideoPlayer
            key={workout.video}
            video={workout.video}
            title={`${courseTitle}: ${workout.name}`}
          />
          <section
            className={styles.exercises}
            aria-labelledby="workout-exercises"
          >
            <h2 id="workout-exercises">
              Упражнения тренировки {workoutNumber}
            </h2>
            {workout.exercises.length ? (
              <>
                <div
                  className={styles.grid}
                  style={
                    {
                      '--exercise-columns': columns,
                      '--exercise-rows': rows,
                    } as CSSProperties
                  }
                >
                  {workout.exercises.map((exercise, index) => (
                    <CourseProgress
                      key={exercise._id}
                      className={styles.progress}
                      label={getExerciseName(exercise.name)}
                      value={exercisePercentage(
                        progress[index],
                        exercise.quantity,
                      )}
                    />
                  ))}
                </div>
                <Button
                  className={styles.update}
                  onClick={() => setIsEditing(true)}
                >
                  {progress.some((count) => count > 0)
                    ? 'Обновить свой прогресс'
                    : 'Заполнить свой прогресс'}
                </Button>
              </>
            ) : (
              <p className={styles.empty}>
                В этой тренировке нет заданий для заполнения.
              </p>
            )}
          </section>
        </Container>
      </main>
      {isEditing && (
        <ProgressDialog
          exercises={workout.exercises}
          progress={progress}
          onClose={() => setIsEditing(false)}
          onSave={onSave}
          onSaved={(counts) => {
            setProgress(counts);
            setIsEditing(false);
            setIsSuccess(true);
          }}
        />
      )}
      {isSuccess && <ProgressSuccess onClose={() => setIsSuccess(false)} />}
    </>
  );
}
