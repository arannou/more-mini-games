/** Creates an element with a class and children. Strings become text, never markup. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...children);
  return element;
}

export function button(className: string, label: string, onClick?: () => void): HTMLButtonElement {
  const element = el('button', className, label);
  element.type = 'button';
  if (onClick) element.addEventListener('click', onClick);
  return element;
}
