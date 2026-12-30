import { useId, type ReactNode } from 'react';
import { Icon } from '@/shared/ui/Icon';
import styles from './Accordion.module.css';

export interface AccordionItem<Id extends string> {
  readonly id: Id;
  readonly title: string;
  /** What the header shows on the right; hidden from screen readers. */
  readonly summary: ReactNode;
  /** The same summary in words, read after the title (AC-13). */
  readonly summaryText: string;
  readonly content: ReactNode;
}

export interface AccordionProps<Id extends string> {
  readonly items: readonly AccordionItem<Id>[];
  /** The only open item, or `null`; the parent keeps it (c3-redesign ADR-0007). */
  readonly openId: Id | null;
  /** The pressed header; its button is the scroll anchor of the change (ADR-0002). */
  readonly onToggle: (id: Id, button: HTMLButtonElement) => void;
  readonly headingLevel: 2 | 3 | 4;
}

/**
 * Header buttons in headings over their panels. A closed panel stays mounted under `hidden`: it is
 * out of sight, of the Tab order and of the accessibility tree, and keeps its state (AC-04).
 */
export function Accordion<Id extends string>({
  items,
  openId,
  onToggle,
  headingLevel,
}: AccordionProps<Id>) {
  const baseId = useId();
  const Heading = `h${headingLevel}` as const;

  return (
    <div className={styles.root}>
      {items.map((item) => {
        const open = item.id === openId;
        const headerId = `${baseId}-${item.id}`;
        const panelId = `${headerId}-panel`;
        return (
          <div key={item.id} className={styles.item}>
            <Heading className={styles.heading}>
              <button
                type="button"
                id={headerId}
                className={styles.header}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={(event) => onToggle(item.id, event.currentTarget)}
              >
                <span className={styles.title}>{item.title}</span>{' '}
                <span className={styles.visuallyHidden}>{item.summaryText}</span>
                {/* A new summary is a new element: the aligned text does not count as moved (CLS). */}
                <span key={item.summaryText} className={styles.summary} aria-hidden="true">
                  {item.summary}
                </span>
                <Icon name="chevron-down" size={16} className={styles.chevron} />
              </button>
            </Heading>
            <div
              id={panelId}
              className={styles.panel}
              role="region"
              aria-labelledby={headerId}
              hidden={!open}
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
