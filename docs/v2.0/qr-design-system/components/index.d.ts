import type * as React from 'react';
export type IconName = 'x' | 'alert-circle' | 'selector' | 'search' | 'check' | 'download' | 'upload' | 'copy' | 'share-2' | 'chevron-down' | 'plus' | 'lock';
export interface ButtonProps { variant?: 'primary' | 'outline' | 'soft' | 'plain'; size?: 'lg' | 'md' | 'sm'; icon?: IconName; disabled?: boolean; ariaLabel?: string; title?: string; onClick?: () => void; children?: React.ReactNode }
export interface IconButtonProps { icon?: IconName; label: string; tone?: 'chip' | 'ghost'; onClick?: () => void }
export interface IconProps { name: IconName; size?: number; color?: string }
export interface LanguageSwitchProps { value?: 'en' | 'uk' | 'es'; options?: [string, string][]; onChange?: (v: string) => void }
export interface TypePillsProps { value?: string; options?: [string, string][]; label?: string; onChange?: (v: string) => void }
export interface SuggestBarProps { text: string; action: string; lang?: string; onAccept?: () => void }
export interface MainInputProps { value?: string; placeholder?: string; label?: string; focused?: boolean; hint?: HintPlateProps; pct?: number; onChange?: (v: string) => void }
export interface CapacityMeterProps { pct: number; text?: string }
export interface HintPlateProps { text: string; action?: string; secondary?: string; onAction?: () => void; onSecondary?: () => void }
export interface TextFieldProps { label: string; required?: boolean; value?: string; placeholder?: string; type?: string; multiline?: boolean; toggle?: [string, string]; prefix?: React.ReactNode; error?: string; wide?: boolean }
export interface PhonePrefixPickerProps { value?: string; open?: boolean; query?: string; countries?: [iso: string, dial: string, name: string][] }
export interface CheckboxProps { label: string; checked?: boolean; strong?: boolean }
export interface SegmentedProps { options: [string, string][]; value?: string; label?: string; minWidth?: number; onChange?: (v: string) => void }
export interface OptionButtonsProps { options: [string, string][]; value?: string; label?: string; note?: [value: string, text: string]; onChange?: (v: string) => void }
export interface ChipProps { size?: 'sm'; toggle?: boolean; selected?: boolean; onClick?: () => void; children?: React.ReactNode }
export interface SwatchPickerProps { label: string; swatches: [name: string, hex: string][]; value?: string; error?: string; hexDraft?: string; disabled?: boolean; onChange?: (hex: string) => void }
export interface ShapeOptionProps { part?: 'dots' | 'frame' | 'pupil'; label?: string; options?: [string, string][]; value?: string; onChange?: (v: string) => void }
export interface Look { name?: string; module: string; background: string; pupil: string | null; dot: 'square' | 'rounded' | 'circle'; frame: 'square' | 'rounded' | 'circle'; pupilShape: 'square' | 'rounded' | 'circle' }
export interface PresetTileProps { preset?: 'classic' | 'soft' | 'bubbles' | 'garden' | 'wine'; look?: Look; selected?: boolean; onClick?: () => void }
export interface AccordionProps { items: { title: string; summary?: string; chips?: string[]; content?: React.ReactNode }[]; open?: number }
export interface WarningPanelProps { title?: string; items: string[] }
export interface QRPreviewProps { value?: string; state?: 'live' | 'example' | 'stale' | 'none'; preset?: PresetTileProps['preset']; look?: Look; transparent?: boolean; frameStyle?: 'below' | 'above' | 'badge'; frameLabel?: string; ribbon?: string; noCode?: string; label?: string }
export interface StickyPreviewBarProps { value?: string; preset?: PresetTileProps['preset']; look?: Look; state?: 'live' | 'example' | 'stale'; transparent?: boolean; title?: string; subtitle?: string; risks?: string[]; pngDisabled?: boolean; showLabel?: string; onShowPreview?: () => void }
export interface DownloadActionsProps { disabled?: boolean; pngDisabled?: boolean; share?: boolean; status?: string }
export interface DropZoneProps { title?: string; hint?: string; formats?: string; dragging?: boolean }
export declare function Button(p: ButtonProps): React.ReactElement;
export declare function IconButton(p: IconButtonProps): React.ReactElement;
export declare function Icon(p: IconProps): React.ReactElement;
export declare function LanguageSwitch(p: LanguageSwitchProps): React.ReactElement;
export declare function TypePills(p: TypePillsProps): React.ReactElement;
export declare function SuggestBar(p: SuggestBarProps): React.ReactElement;
export declare function MainInput(p: MainInputProps): React.ReactElement;
export declare function CapacityMeter(p: CapacityMeterProps): React.ReactElement;
export declare function HintPlate(p: HintPlateProps): React.ReactElement;
export declare function TextField(p: TextFieldProps): React.ReactElement;
export declare function PhonePrefixPicker(p: PhonePrefixPickerProps): React.ReactElement;
export declare function Checkbox(p: CheckboxProps): React.ReactElement;
export declare function Segmented(p: SegmentedProps): React.ReactElement;
export declare function OptionButtons(p: OptionButtonsProps): React.ReactElement;
export declare function Chip(p: ChipProps): React.ReactElement;
export declare function SwatchPicker(p: SwatchPickerProps): React.ReactElement;
export declare function ShapeOption(p: ShapeOptionProps): React.ReactElement;
export declare function PresetTile(p: PresetTileProps): React.ReactElement;
export declare function Accordion(p: AccordionProps): React.ReactElement;
export declare function WarningPanel(p: WarningPanelProps): React.ReactElement;
export declare function QRPreview(p: QRPreviewProps): React.ReactElement;
export declare function StickyPreviewBar(p: StickyPreviewBarProps): React.ReactElement;
export declare function DownloadActions(p: DownloadActionsProps): React.ReactElement;
export declare function DropZone(p: DropZoneProps): React.ReactElement;
/** Five preset tiles in a grid (helper, not a catalogue card). */
export declare function PresetGrid(p: { value?: string; onChange?: (v: string) => void }): React.ReactElement;
