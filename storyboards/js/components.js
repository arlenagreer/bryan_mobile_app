/**
 * Component Library - JavaScript Functions
 * Contractor Match Storyboards
 */

/* ===== BUTTON COMPONENT ===== */
/**
 * Creates a button element
 * @param {string} text - Button text
 * @param {string} variant - Button variant: 'primary', 'secondary', 'ghost', 'danger'
 * @param {string} size - Button size: 'sm', 'md', 'lg'
 * @param {function} onClick - Click handler function
 * @param {object} options - Additional options (icon, disabled, fullWidth)
 * @returns {HTMLButtonElement}
 */
function createButton(text, variant = 'primary', size = 'md', onClick = null, options = {}) {
  const button = document.createElement('button');
  button.className = `btn btn-${variant} btn-${size}`;
  button.textContent = text;

  if (options.fullWidth) {
    button.classList.add('btn-full-width');
  }

  if (options.disabled) {
    button.disabled = true;
  }

  if (onClick) {
    button.addEventListener('click', onClick);
  }

  return button;
}

/* ===== CARD COMPONENT ===== */
/**
 * Creates a card element
 * @param {object} config - Card configuration
 * @returns {HTMLDivElement}
 */
function createCard(config) {
  const { title, subtitle, content, actions = [] } = config;

  const card = document.createElement('div');
  card.className = 'card';

  if (title) {
    const titleEl = document.createElement('h3');
    titleEl.className = 'card-title';
    titleEl.textContent = title;
    card.appendChild(titleEl);
  }

  if (subtitle) {
    const subtitleEl = document.createElement('p');
    subtitleEl.className = 'card-subtitle';
    subtitleEl.textContent = subtitle;
    card.appendChild(subtitleEl);
  }

  if (content) {
    const contentEl = document.createElement('div');
    contentEl.className = 'card-content';
    if (typeof content === 'string') {
      contentEl.textContent = content;
    } else {
      contentEl.appendChild(content);
    }
    card.appendChild(contentEl);
  }

  if (actions.length > 0) {
    const actionsEl = document.createElement('div');
    actionsEl.className = 'card-actions';
    actions.forEach(action => {
      actionsEl.appendChild(action);
    });
    card.appendChild(actionsEl);
  }

  return card;
}

/* ===== CHIP COMPONENT ===== */
/**
 * Creates a chip element
 * @param {string} label - Chip label
 * @param {string} tone - Chip tone: 'info', 'success', 'warning', 'danger', 'muted'
 * @returns {HTMLSpanElement}
 */
function createChip(label, tone = 'info') {
  const chip = document.createElement('span');
  chip.className = `chip chip-${tone}`;
  chip.textContent = label;
  return chip;
}

/* ===== INPUT COMPONENT ===== */
/**
 * Creates an input group element
 * @param {object} config - Input configuration
 * @returns {HTMLDivElement}
 */
function createInput(config) {
  const { label, placeholder, value = '', type = 'text', error = '', helper = '', onChange = null } = config;

  const group = document.createElement('div');
  group.className = 'input-group';

  if (label) {
    const labelEl = document.createElement('label');
    labelEl.className = 'input-label';
    labelEl.textContent = label;
    group.appendChild(labelEl);
  }

  const input = document.createElement('input');
  input.className = 'input';
  input.type = type;
  input.placeholder = placeholder || '';
  input.value = value;

  if (error) {
    input.classList.add('input-error');
  }

  if (onChange) {
    input.addEventListener('input', onChange);
  }

  group.appendChild(input);

  if (error) {
    const errorEl = document.createElement('span');
    errorEl.className = 'input-error-message';
    errorEl.textContent = error;
    group.appendChild(errorEl);
  } else if (helper) {
    const helperEl = document.createElement('span');
    helperEl.className = 'input-helper';
    helperEl.textContent = helper;
    group.appendChild(helperEl);
  }

  return group;
}

/* ===== PROGRESS STEPS COMPONENT ===== */
/**
 * Creates a progress steps element
 * @param {array} steps - Array of step labels
 * @param {number} activeIndex - Index of active step
 * @returns {HTMLDivElement}
 */
function createProgressSteps(steps, activeIndex) {
  const container = document.createElement('div');
  container.className = 'progress-steps';

  steps.forEach((step, index) => {
    const stepDiv = document.createElement('div');
    stepDiv.className = 'progress-step';

    if (index === activeIndex) {
      stepDiv.classList.add('active');
    }

    if (index < activeIndex) {
      stepDiv.classList.add('completed');
    }

    const circle = document.createElement('div');
    circle.className = 'progress-step-circle';
    circle.textContent = index + 1;
    stepDiv.appendChild(circle);

    const label = document.createElement('div');
    label.className = 'progress-step-label';
    label.textContent = step;
    stepDiv.appendChild(label);

    if (index < steps.length - 1) {
      const connector = document.createElement('div');
      connector.className = 'progress-step-connector';
      stepDiv.appendChild(connector);
    }

    container.appendChild(stepDiv);
  });

  return container;
}

/* ===== MODAL COMPONENT ===== */
/**
 * Creates and shows a modal
 * @param {object} config - Modal configuration
 * @returns {object} - Modal control object with close method
 */
function createModal(config) {
  const { title, body, footer = [], onClose = null } = config;

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'modal';

  // Header
  const header = document.createElement('div');
  header.className = 'modal-header';

  const titleEl = document.createElement('h2');
  titleEl.className = 'modal-title';
  titleEl.textContent = title;
  header.appendChild(titleEl);

  const closeBtn = document.createElement('button');
  closeBtn.className = 'modal-close';
  closeBtn.innerHTML = '×';
  closeBtn.setAttribute('aria-label', 'Close modal');
  header.appendChild(closeBtn);

  modal.appendChild(header);

  // Body
  const bodyEl = document.createElement('div');
  bodyEl.className = 'modal-body';
  if (typeof body === 'string') {
    bodyEl.textContent = body;
  } else {
    bodyEl.appendChild(body);
  }
  modal.appendChild(bodyEl);

  // Footer
  if (footer.length > 0) {
    const footerEl = document.createElement('div');
    footerEl.className = 'modal-footer';
    footer.forEach(button => {
      footerEl.appendChild(button);
    });
    modal.appendChild(footerEl);
  }

  overlay.appendChild(modal);

  const close = () => {
    overlay.remove();
    if (onClose) {
      onClose();
    }
  };

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      close();
    }
  });

  document.body.appendChild(overlay);

  return { close };
}

/* ===== NAVIGATION COMPONENT ===== */
/**
 * Creates a navigation bar
 * @param {object} config - Nav configuration
 * @returns {HTMLElement}
 */
function createNav(config) {
  const { title, showBack = false, actions = [], onBack = null } = config;

  const nav = document.createElement('nav');
  nav.className = 'nav';

  if (showBack) {
    const backBtn = document.createElement('div');
    backBtn.className = 'nav-back';
    backBtn.innerHTML = '← Back';
    backBtn.setAttribute('role', 'button');
    backBtn.setAttribute('tabindex', '0');
    if (onBack) {
      backBtn.addEventListener('click', onBack);
    }
    nav.appendChild(backBtn);
  }

  const titleEl = document.createElement('h1');
  titleEl.className = 'nav-title';
  titleEl.textContent = title;
  nav.appendChild(titleEl);

  if (actions.length > 0) {
    const actionsEl = document.createElement('div');
    actionsEl.className = 'nav-actions';
    actions.forEach(action => {
      actionsEl.appendChild(action);
    });
    nav.appendChild(actionsEl);
  }

  return nav;
}

/* ===== LOADING COMPONENT ===== */
/**
 * Creates a loading spinner
 * @returns {HTMLDivElement}
 */
function createLoadingSpinner() {
  const container = document.createElement('div');
  container.className = 'loading';

  const spinner = document.createElement('div');
  spinner.className = 'spinner';
  spinner.setAttribute('role', 'status');
  spinner.setAttribute('aria-label', 'Loading');

  container.appendChild(spinner);
  return container;
}

/* ===== SKELETON COMPONENT ===== */
/**
 * Creates a skeleton loader
 * @param {string} type - Skeleton type: 'text', 'title', 'card'
 * @returns {HTMLDivElement}
 */
function createSkeleton(type = 'text') {
  const skeleton = document.createElement('div');
  skeleton.className = `skeleton skeleton-${type}`;
  skeleton.setAttribute('aria-label', 'Loading content');
  return skeleton;
}

/* ===== AVATAR COMPONENT ===== */
/**
 * Creates an avatar element
 * @param {object} config - Avatar configuration
 * @returns {HTMLDivElement}
 */
function createAvatar(config) {
  const { src, alt = 'Avatar', size = 'md', initials = '' } = config;

  const avatar = document.createElement('div');
  avatar.className = `avatar avatar-${size}`;

  if (src) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    avatar.appendChild(img);
  } else if (initials) {
    avatar.textContent = initials;
  }

  return avatar;
}

/* ===== BADGE COMPONENT ===== */
/**
 * Creates a badge element
 * @param {string} text - Badge text
 * @param {string} variant - Badge variant: 'primary', 'success', 'warning', 'danger'
 * @returns {HTMLSpanElement}
 */
function createBadge(text, variant = 'primary') {
  const badge = document.createElement('span');
  badge.className = `badge badge-${variant}`;
  badge.textContent = text;
  return badge;
}

/* ===== EMPTY STATE COMPONENT ===== */
/**
 * Creates an empty state element
 * @param {object} config - Empty state configuration
 * @returns {HTMLDivElement}
 */
function createEmptyState(config) {
  const { icon = '📭', title, description, action = null } = config;

  const container = document.createElement('div');
  container.className = 'empty-state';

  const iconEl = document.createElement('div');
  iconEl.className = 'empty-state-icon';
  iconEl.textContent = icon;
  container.appendChild(iconEl);

  const titleEl = document.createElement('h3');
  titleEl.className = 'empty-state-title';
  titleEl.textContent = title;
  container.appendChild(titleEl);

  if (description) {
    const descEl = document.createElement('p');
    descEl.className = 'empty-state-description';
    descEl.textContent = description;
    container.appendChild(descEl);
  }

  if (action) {
    container.appendChild(action);
  }

  return container;
}

/* ===== ALERT COMPONENT ===== */
/**
 * Creates an alert element
 * @param {object} config - Alert configuration
 * @returns {HTMLDivElement}
 */
function createAlert(config) {
  const { type = 'info', title, message, icon = '•' } = config;

  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.setAttribute('role', 'alert');

  const iconEl = document.createElement('div');
  iconEl.className = 'alert-icon';
  iconEl.textContent = icon;
  alert.appendChild(iconEl);

  const content = document.createElement('div');
  content.className = 'alert-content';

  if (title) {
    const titleEl = document.createElement('div');
    titleEl.className = 'alert-title';
    titleEl.textContent = title;
    content.appendChild(titleEl);
  }

  if (message) {
    const messageEl = document.createElement('div');
    messageEl.textContent = message;
    content.appendChild(messageEl);
  }

  alert.appendChild(content);
  return alert;
}

/* ===== BOTTOM NAV COMPONENT ===== */
/**
 * Creates a bottom navigation
 * @param {array} items - Navigation items
 * @param {number} activeIndex - Index of active item
 * @returns {HTMLElement}
 */
function createBottomNav(items, activeIndex = 0) {
  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';

  items.forEach((item, index) => {
    const navItem = document.createElement('div');
    navItem.className = 'bottom-nav-item';

    if (index === activeIndex) {
      navItem.classList.add('active');
    }

    navItem.setAttribute('role', 'button');
    navItem.setAttribute('tabindex', '0');
    navItem.setAttribute('aria-label', item.label);

    const icon = document.createElement('div');
    icon.textContent = item.icon || '•';
    navItem.appendChild(icon);

    const label = document.createElement('div');
    label.className = 'bottom-nav-item-label';
    label.textContent = item.label;
    navItem.appendChild(label);

    if (item.onClick) {
      navItem.addEventListener('click', item.onClick);
    }

    nav.appendChild(navItem);
  });

  return nav;
}

// Export for use in other modules (if using modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createButton,
    createCard,
    createChip,
    createInput,
    createProgressSteps,
    createModal,
    createNav,
    createLoadingSpinner,
    createSkeleton,
    createAvatar,
    createBadge,
    createEmptyState,
    createAlert,
    createBottomNav
  };
}
