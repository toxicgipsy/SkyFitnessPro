import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  compactOnMobile?: boolean;
  variant?: 'primary' | 'outline';
};

export default function Button({
  children,
  variant = 'primary',
  compactOnMobile = false,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  const classes = [
    styles.button,
    variant === 'outline' ? styles.outline : '',
    compactOnMobile ? styles.compactOnMobile : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
