import IconAlertCircle from '@tabler/icons-react/icons/IconAlertCircle';
import IconCheck from '@tabler/icons-react/icons/IconCheck';
import IconChevronDown from '@tabler/icons-react/icons/IconChevronDown';
import IconDownload from '@tabler/icons-react/icons/IconDownload';
import IconLock from '@tabler/icons-react/icons/IconLock';
import IconPlus from '@tabler/icons-react/icons/IconPlus';

/** One import per icon: only these outlines reach the bundle (c3-redesign sad.md §2). */
const ICONS = {
  'alert-circle': IconAlertCircle,
  check: IconCheck,
  'chevron-down': IconChevronDown,
  download: IconDownload,
  lock: IconLock,
  plus: IconPlus,
};

export type IconName = keyof typeof ICONS;

export interface IconProps {
  readonly name: IconName;
  /** 18 px in buttons, plates and headers, 16 px beside small text and for «+», 15 px for a check. */
  readonly size?: 18 | 16 | 15;
  readonly className?: string;
}

/** The only place that draws icons. Always decorative: the text beside it, or the button, has the name. */
export function Icon({ name, size = 18, className }: IconProps) {
  const Outline = ICONS[name];
  return <Outline size={size} stroke={2} className={className} aria-hidden="true" />;
}
