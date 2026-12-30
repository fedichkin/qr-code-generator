import type { ComponentProps } from 'react';
import { Icon, type IconName } from '../Icon';
import styles from './Button.module.css';

export interface ButtonProps extends Omit<ComponentProps<'button'>, 'type' | 'disabled'> {
  /** `primary` — the main action, one per screen; `outline` — its equal; `soft`, `plain` — the rest. */
  readonly variant?: 'primary' | 'outline' | 'soft' | 'plain';
  readonly size?: 'lg' | 'md' | 'sm';
  readonly icon?: IconName;
}

/**
 * The C3 button. There is no `disabled`: an unavailable button is `aria-disabled`, so it keeps its
 * place in the Tab order and its reason is read with it, and its owner ignores the press.
 */
export function Button({
  variant = 'plain',
  size = 'md',
  icon,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={[styles.button, styles[variant], styles[size], className]
        .filter(Boolean)
        .join(' ')}
    >
      {icon && <Icon name={icon} className={styles.icon} />}
      {children}
    </button>
  );
}
