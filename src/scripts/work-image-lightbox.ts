type LightboxElements = {
  dialog: HTMLDialogElement;
  image: HTMLImageElement;
  caption: HTMLElement;
  close: HTMLButtonElement;
  previous: HTMLButtonElement;
  next: HTMLButtonElement;
};

const initializeWorkLightbox = () => {
  const dialog = document.querySelector<HTMLDialogElement>('[data-work-lightbox]');
  const image = dialog?.querySelector<HTMLImageElement>('[data-work-lightbox-image]');
  const caption = dialog?.querySelector<HTMLElement>('[data-work-lightbox-caption]');
  const close = dialog?.querySelector<HTMLButtonElement>('[data-work-lightbox-close]');
  const previous = dialog?.querySelector<HTMLButtonElement>('[data-work-lightbox-previous]');
  const next = dialog?.querySelector<HTMLButtonElement>('[data-work-lightbox-next]');

  if (!dialog || !image || !caption || !close || !previous || !next) return;

  const elements: LightboxElements = { dialog, image, caption, close, previous, next };
  const triggers = Array.from(document.querySelectorAll<HTMLImageElement>(
    '.work-volume-page-media img, .work-volume-page-gallery img, .work-volume-exhibition img',
  ));
  let activeTrigger: HTMLImageElement | null = null;
  let activeIndex = -1;

  const getCaption = (trigger: HTMLImageElement) => {
    const figure = trigger.closest('figure');
    const figureCaption = figure?.querySelector('figcaption')?.textContent?.trim();
    return figureCaption || trigger.alt || 'Image preview';
  };

  const render = (index: number) => {
    const trigger = triggers[index];
    if (!trigger) return;

    activeIndex = index;
    activeTrigger = trigger;
    elements.image.src = trigger.currentSrc || trigger.src;
    elements.image.alt = trigger.alt;
    elements.caption.textContent = getCaption(trigger);
    elements.previous.disabled = index === 0;
    elements.next.disabled = index === triggers.length - 1;
  };

  const navigate = (direction: -1 | 1) => {
    const nextIndex = activeIndex + direction;
    if (nextIndex < 0 || nextIndex >= triggers.length) return;
    render(nextIndex);
  };

  const open = (trigger: HTMLImageElement) => {
    const index = triggers.indexOf(trigger);
    if (index < 0) return;

    render(index);
    if (!elements.dialog.open) elements.dialog.showModal();
    elements.close.focus();
  };

  triggers.forEach((trigger) => {
    trigger.tabIndex = 0;
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', elements.dialog.id);
    trigger.setAttribute('aria-label', `View larger image: ${getCaption(trigger)}`);
    trigger.dataset.workLightboxTrigger = 'true';
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (target.dataset.workLightboxTrigger !== 'true') return;
    open(target);
  });

  document.addEventListener('keydown', (event) => {
    if (elements.dialog.open) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        navigate(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        navigate(1);
      }
      return;
    }

    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (target.dataset.workLightboxTrigger !== 'true') return;
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    open(target);
  });

  elements.previous.addEventListener('click', () => navigate(-1));
  elements.next.addEventListener('click', () => navigate(1));

  elements.close.addEventListener('click', (event) => {
    event.preventDefault();
    elements.dialog.close();
  });

  elements.dialog.addEventListener('click', (event) => {
    if (event.target === elements.dialog) elements.dialog.close();
  });

  elements.dialog.addEventListener('close', () => {
    elements.image.removeAttribute('src');
    elements.previous.disabled = true;
    elements.next.disabled = true;
    activeTrigger?.focus();
    activeTrigger = null;
    activeIndex = -1;
  });
};

initializeWorkLightbox();
