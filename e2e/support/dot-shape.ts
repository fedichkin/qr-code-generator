/// <reference lib="dom" />
import { expect, type Page } from '@playwright/test';
import { openAccordion } from './accordion';
import type { ColourPair } from './download';

export type ShapeName = 'Square' | 'Rounded' | 'Circle';
export const SHAPES: readonly ShapeName[] = ['Square', 'Rounded', 'Circle'];

export function shapeRadio(page: Page, name: ShapeName) {
  return page.getByRole('group', { name: 'Dot shape' }).getByRole('radio', { name, exact: true });
}

/** Chooses a dot shape by clicking its card and waits until it is the checked one. */
export async function chooseShape(page: Page, name: ShapeName) {
  await openAccordion(page, 'Shapes');
  await shapeRadio(page, name).click();
  await expect(shapeRadio(page, name)).toBeChecked();
}

export function contentField(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

export async function showCurrent(page: Page, content: string) {
  await contentField(page).fill(content);
  await expect(contentField(page)).toHaveValue(content);
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
}

export function hexField(page: Page, group: 'Module color' | 'Background color') {
  return page
    .getByRole('group', { name: group, exact: true })
    .getByRole('textbox', { name: 'Hex code' });
}

/** Applies a pair through the hex fields; the background goes first so no step makes them equal. */
export async function applyPair(page: Page, { module, background }: ColourPair) {
  await openAccordion(page, 'Colors');
  for (const [group, code] of [
    ['Background color', background],
    ['Module color', module],
  ] as const) {
    await hexField(page, group).fill(code);
    await hexField(page, group).press('Enter');
    await expect(hexField(page, group)).toHaveValue(code);
  }
}
