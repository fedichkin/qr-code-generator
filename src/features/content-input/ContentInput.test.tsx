import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ContentInput } from './index';

const TOO_LONG_TEXT = 'Text is too long for a QR code. Shorten it to update the code.';

function field() {
  return screen.getByRole('textbox', { name: 'Text or link' });
}

function slot() {
  const id = field().getAttribute('aria-describedby');
  expect(id).toBeTruthy();
  const element = document.getElementById(id!);
  expect(element).not.toBeNull();
  return element!;
}

function Controlled({ onChange }: { onChange: (value: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <ContentInput
      value={value}
      error={null}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

describe('ContentInput', () => {
  it('renders a labelled multiline field with the placeholder', () => {
    render(<ContentInput value="" error={null} onChange={() => {}} />);

    expect(field().tagName).toBe('TEXTAREA');
    expect(field()).toHaveAttribute('placeholder', 'Type or paste text or a link…');
  });

  it('turns off autofill, spellcheck, autocorrect and autocapitalize (AC-10)', () => {
    render(<ContentInput value="" error={null} onChange={() => {}} />);

    expect(field()).toHaveAttribute('autocomplete', 'off');
    expect(field()).toHaveAttribute('spellcheck', 'false');
    expect(field()).toHaveAttribute('autocorrect', 'off');
    expect(field()).toHaveAttribute('autocapitalize', 'off');
  });

  it('never caps the length of the field (AC-05: text is not truncated)', () => {
    render(<ContentInput value={'x'.repeat(5000)} error="too-long" onChange={() => {}} />);

    expect(field()).not.toHaveAttribute('maxlength');
    expect(field()).toHaveValue('x'.repeat(5000));
  });

  it('keeps an empty polite live slot described by the field when there is no error', () => {
    render(<ContentInput value="hello" error={null} onChange={() => {}} />);

    expect(slot()).toHaveAttribute('aria-live', 'polite');
    expect(slot()).toBeEmptyDOMElement();
    expect(field()).not.toHaveAttribute('aria-invalid');
  });

  it('shows the too-long explanation in the same slot and marks the field invalid (AC-05, AC-11)', () => {
    render(<ContentInput value="long" error="too-long" onChange={() => {}} />);

    expect(slot()).toHaveAttribute('aria-live', 'polite');
    expect(slot()).toHaveTextContent(TOO_LONG_TEXT);
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription(TOO_LONG_TEXT);
  });

  it('keeps the same explanation node while the error persists, then clears and refills it (AC-11)', () => {
    const { rerender } = render(<ContentInput value="a" error="too-long" onChange={() => {}} />);
    const slotElement = slot();
    const textNode = slotElement.firstChild;

    rerender(<ContentInput value="ab" error="too-long" onChange={() => {}} />);
    expect(slot()).toBe(slotElement);
    expect(slotElement.firstChild).toBe(textNode);

    rerender(<ContentInput value="a" error={null} onChange={() => {}} />);
    expect(slot()).toBe(slotElement);
    expect(slotElement).toBeEmptyDOMElement();

    rerender(<ContentInput value="abc" error="too-long" onChange={() => {}} />);
    expect(slot()).toBe(slotElement);
    expect(slotElement).toHaveTextContent(TOO_LONG_TEXT);
  });

  it('passes every change up, Enter included as a line feed (AC-09)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);

    await user.type(field(), 'a{Enter}b');

    expect(onChange).toHaveBeenLastCalledWith('a\nb');
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('passes a pasted value through untouched', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);

    field().focus();
    await user.paste('Привіт, світ 👋 ');

    expect(onChange).toHaveBeenLastCalledWith('Привіт, світ 👋 ');
  });

  it('is the only interactive control (no submit button)', () => {
    render(<ContentInput value="" error={null} onChange={() => {}} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
