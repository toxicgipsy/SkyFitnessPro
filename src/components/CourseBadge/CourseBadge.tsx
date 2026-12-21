import type { ReactNode } from 'react';
import styles from './CourseBadge.module.css';

type CourseBadgeProps = { icon: string; children: ReactNode };

export default function CourseBadge({ icon, children }: CourseBadgeProps) {
  return (
    <li className={styles.badge}>
      <img src={icon} width="18" height="18" alt="" />
      <span>{children}</span>
    </li>
  );
}
