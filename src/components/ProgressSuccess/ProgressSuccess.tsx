import Dialog from '@/components/Dialog/Dialog';
import styles from './ProgressSuccess.module.css';

export default function ProgressSuccess({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      title="Ваш прогресс засчитан!"
      className={styles.dialog}
      titleClassName={styles.title}
      onClose={onClose}
    >
      <img
        className={styles.icon}
        src="/icons/check-circle.svg"
        width="68"
        height="68"
        alt=""
      />
    </Dialog>
  );
}
