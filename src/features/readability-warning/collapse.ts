/**
 * Marks a page region in which keyboard focus (`:focus-visible`) collapses the banner to its title
 * on a phone (ADR-0002): spread onto the region's element. The collapse itself is this feature's
 * CSS; the page only says where.
 */
export const COLLAPSES_WARNING = { 'data-collapses-warning': '' } as const;
