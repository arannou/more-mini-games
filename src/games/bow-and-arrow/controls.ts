/** What the player asked for, whatever the device. */
export interface ControlActions {
  readonly load: () => void;
  readonly draw: () => void;
  readonly release: () => void;
  readonly cancelDraw: () => void;
  /** Distance in CSS pixels, positive downwards. */
  readonly move: (pixels: number) => void;
}

export interface Controls {
  /** Forgets every button and finger being held, without firing. */
  reset(): void;
}

/**
 * Right button loads, left button draws while held and fires when released,
 * moving with the left button held moves the archer.
 */
export function attachMouseControls(
  field: HTMLElement,
  actions: ControlActions,
  signal: AbortSignal,
): Controls {
  let holding = false;
  let lastY = 0;

  const cancel = (): void => {
    holding = false;
    actions.cancelDraw();
  };

  // Mouse events, unlike pointer events, report each button of a chord.
  field.addEventListener(
    'mousedown',
    (event) => {
      event.preventDefault();
      // On macOS, Control-click is a right click.
      if (event.button === 2 || (event.button === 0 && event.ctrlKey)) {
        actions.load();
      } else if (event.button === 0) {
        holding = true;
        lastY = event.clientY;
        actions.draw();
      }
    },
    { signal },
  );
  window.addEventListener(
    'mousemove',
    (event) => {
      if (!holding) return;
      if ((event.buttons & 1) === 0) {
        // The button was released where the page could not see it.
        cancel();
        return;
      }
      actions.move(event.clientY - lastY);
      lastY = event.clientY;
    },
    { signal },
  );
  window.addEventListener(
    'mouseup',
    (event) => {
      if (event.button !== 0 || !holding) return;
      holding = false;
      actions.release();
    },
    { signal },
  );

  return { reset: cancel };
}

export interface TouchElements {
  readonly moveArea: HTMLElement;
  readonly loadButton: HTMLElement;
  readonly shootButton: HTMLElement;
}

/** Each control follows its own finger, so they can all be used at once. */
export function attachTouchControls(
  { moveArea, loadButton, shootButton }: TouchElements,
  actions: ControlActions,
  /** Position of a finger along the game's vertical axis, in CSS pixels, positive downwards. */
  gameY: (event: PointerEvent) => number,
  signal: AbortSignal,
): Controls {
  let lastY = 0;

  loadButton.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button === 0) actions.load();
    },
    { signal },
  );

  const moving = followPointer(moveArea, signal, {
    start: (event) => {
      lastY = gameY(event);
    },
    move: (event) => {
      actions.move(gameY(event) - lastY);
      lastY = gameY(event);
    },
  });
  const shooting = followPointer(shootButton, signal, {
    start: actions.draw,
    end: actions.release,
    cancel: actions.cancelDraw,
  });

  return {
    reset: () => {
      moving.forget();
      shooting.forget();
      actions.cancelDraw();
    },
  };
}

interface PointerCallbacks {
  readonly start: (event: PointerEvent) => void;
  readonly move?: (event: PointerEvent) => void;
  readonly end?: () => void;
  readonly cancel?: () => void;
}

/** Tracks one finger from its press on an element to its release, wherever that happens. */
function followPointer(
  element: HTMLElement,
  signal: AbortSignal,
  callbacks: PointerCallbacks,
): { forget: () => void } {
  let activeId: number | undefined;

  const stop = (event: PointerEvent, callback?: () => void): void => {
    if (event.pointerId !== activeId) return;
    activeId = undefined;
    element.classList.remove('is-held');
    callback?.();
  };

  element.addEventListener(
    'pointerdown',
    (event) => {
      if (activeId !== undefined || event.button !== 0) return;
      activeId = event.pointerId;
      element.setPointerCapture(event.pointerId);
      element.classList.add('is-held');
      callbacks.start(event);
    },
    { signal },
  );
  element.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerId === activeId) callbacks.move?.(event);
    },
    { signal },
  );
  element.addEventListener('pointerup', (event) => stop(event, callbacks.end), { signal });
  element.addEventListener('pointercancel', (event) => stop(event, callbacks.cancel), { signal });
  element.addEventListener('lostpointercapture', (event) => stop(event, callbacks.cancel), { signal });

  return {
    forget: () => {
      activeId = undefined;
      element.classList.remove('is-held');
    },
  };
}
