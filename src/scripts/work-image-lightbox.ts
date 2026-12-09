type LightboxElements = {
  dialog: HTMLDialogElement;
  image: HTMLImageElement;
  caption: HTMLElement;
  close: HTMLButtonElement;
};

const initializeWorkLightbox = () => {
  const dialog = document.querySelector<HTMLDialogElement>('[data-work-lightbox]');
  const image = dialog?.querySelector<HTMLImageElement>('[data-work-lightbox-image]');
  const caption = dialog?.querySelector<HTMLElement>('[data-work-lightbox-caption]');
  const close = dialog?.querySelector<HTMLButtonElement>('[data-work-lightbox-close]');

  if (!dialog || !image || !caption || !close) return;

  const elements: LightboxElements = { dialog, image, caption, close };
  let activeTrigger: HTMLImageElement | null = null;

  const getCaption = (trigger: HTMLImageElement) => {
    const figure = trigger.closest('figure');
    const figureCaption = figure?.querySelector('figcaption')?.textContent?.trim();
    return figureCaption || trigger.alt || 'Image preview';
  };

  const open = (trigger: HTMLImageElement) => {
    activeTrigger = trigger;
    elements.image.src = trigger.currentSrc || trigger.src;
    elements.image.alt = trigger.alt;
    elements.caption.textContent = getCaption(trigger);

    if (!elements.dialog.open) elements.dialog.showModal();
    elements.close.focus();
  };

  document.querySelectorAll<HTMLImageElement>(
    '.work-volume-page-media img, .work-volume-page-gallery img, .work-volume-exhibition img',
  ).forEach((trigger) => {
    trigger.tabIndex = 0;
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', elements.dialog.id);
    trigger.setAttribute(
      'aria-label',
      `View larger image: ${getCaption(trigger)}`,
    );
    trigger.dataset.workLightboxTrigger = 'true';
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (target.dataset.workLightboxTrigger !== 'true') return;
    open(target);
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (target.dataset.workLightboxTrigger !== 'true') return;
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    open(target);
  });

  elements.close.addEventListener('click', (event) => {
    event.preventDefault();
    elements.dialog.close();
  });

  elements.dialog.addEventListener('click', (event) => {
    if (event.target === elements.dialog) elements.dialog.close();
  });

  elements.dialog.addEventListener('close', () => {
    elements.image.removeAttribute('src');
    activeTrigger?.focus();
    activeTrigger = null;
  });
};

initializeWorkLightbox();
