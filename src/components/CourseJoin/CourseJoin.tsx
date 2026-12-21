import Button from '@/components/Button/Button';
import styles from './CourseJoin.module.css';

type CourseJoinProps = {
  isAuthenticated?: boolean;
  isAdded?: boolean;
  isPending?: boolean;
  onOpenCourse?: () => void;
  onSignIn?: () => void;
  onAddCourse?: () => void;
};

const benefits = [
  'проработка всех групп мышц',
  'тренировка суставов',
  'улучшение циркуляции крови',
  'упражнения заряжают бодростью',
  'помогают противостоять стрессам',
];

export default function CourseJoin({
  isAuthenticated = false,
  isAdded = false,
  isPending = false,
  onOpenCourse,
  onSignIn,
  onAddCourse,
}: CourseJoinProps) {
  return (
    <section className={styles.section} aria-labelledby="course-join">
      <img
        className={styles.swoosh}
        src="/images/course/swoosh.svg"
        width="1160"
        height="536"
        alt=""
        loading="lazy"
      />
      <img
        className={styles.runner}
        src="/images/course/runner.svg"
        width="515"
        height="568"
        alt=""
        loading="lazy"
      />
      <div className={styles.content}>
        <h2 id="course-join" className={styles.heading}>
          Начните путь
          <br />к новому телу
        </h2>
        <ul className={styles.benefits}>
          {benefits.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Button
          className={styles.button}
          disabled={isPending}
          onClick={
            isAdded ? onOpenCourse : isAuthenticated ? onAddCourse : onSignIn
          }
        >
          {isPending
            ? 'Добавляем…'
            : isAdded
              ? 'Начать тренировки'
              : isAuthenticated
                ? 'Добавить курс'
                : 'Войдите, чтобы добавить курс'}
        </Button>
      </div>
    </section>
  );
}
