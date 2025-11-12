# Contractor Match - HTML/CSS/JS Concept Storyboards Implementation Roadmap

**Version**: 1.1.0
**Last Updated**: November 11, 2025
**Status**: Phase 1 Complete - Foundation Established ✅

## **Progress Tracking**

| Phase | Status | Completion | Hours Spent | Notes |
|-------|--------|------------|-------------|-------|
| **Phase 1: Foundation Setup** | ✅ Complete | 100% | 40 hours | All foundation components implemented |
| **Phase 2: Core Screens** | 🔄 Ready to Start | 0% | 0 hours | Foundation ready for screen implementation |
| **Phase 3: Secondary Flows** | ⏳ Pending | 0% | 0 hours | Awaiting Phase 2 completion |
| **Phase 4: Enhancements & Polish** | ⏳ Pending | 0% | 0 hours | Awaiting Phase 3 completion |
| **Phase 5: Integration & Testing** | ⏳ Pending | 0% | 0 hours | Awaiting Phase 4 completion |

**Overall Progress**: 20% (1/5 phases complete)
**Total Hours Completed**: 40 / 240 hours

---

## **Executive Summary**

This roadmap outlines the complete implementation plan for creating interactive HTML/CSS/JS concept storyboards for the Contractor Match mobile app. All storyboards will be developed in a dedicated `storyboards/` subdirectory using vanilla HTML, CSS, and JavaScript with no framework dependencies for maximum portability and rapid prototyping.

**Deliverables**:
- 12 interactive HTML screens
- Shared design system CSS (design tokens + components)
- Reusable JavaScript component library
- Screen navigation system
- Mobile-responsive layouts
- Accessibility-compliant markup

**Timeline**: 5 weeks (200-240 hours total effort)

**Tech Stack**: Pure HTML5, CSS3 (Grid/Flexbox), Vanilla ES6+ JavaScript

---

## **Project Architecture**

### **Directory Structure**

```
bryan_mobile_app/
├── storyboards/                    # All storyboard files here
│   ├── index.html                  # Home page with screen navigation
│   ├── splash.html                 # Splash screen
│   ├── onboarding.html             # Onboarding flow (carousel)
│   ├── permissions.html            # Permission requests
│   ├── camera-capture.html         # Camera viewfinder
│   ├── scanning.html               # Progress steps
│   ├── parse-review.html           # Parsed data review
│   ├── contractor-profile.html     # Contractor detail view
│   ├── home-feed.html              # Main home screen
│   ├── post-job-wizard.html        # Job posting wizard
│   ├── match-results.html          # Job match results
│   ├── lead-preview-contractor.html # Lead preview paywall
│   ├── checkout.html               # Payment checkout
│   ├── messaging.html              # In-app messaging
│   │
│   ├── css/
│   │   ├── design-system.css       # Design tokens as CSS custom properties
│   │   ├── components.css          # Component styles (Button, Card, Chip, etc.)
│   │   ├── global.css              # Reset, typography, utilities
│   │   └── screens.css             # Screen-specific styles
│   │
│   ├── js/
│   │   ├── components.js           # Reusable component functions
│   │   ├── navigation.js           # Screen transitions
│   │   ├── utils.js                # Helper functions
│   │   └── mock-data.js            # Sample data for prototypes
│   │
│   ├── assets/
│   │   ├── images/                 # Sample images (logos, photos)
│   │   ├── icons/                  # SVG icons
│   │   └── fonts/                  # Web fonts (if self-hosted)
│   │
│   └── README.md                   # Usage instructions, screen index
│
├── storyboard-prompts.md           # Visual storyboard prompts (reference)
├── component-map.yaml              # Component definitions (reference)
├── design-tokens.json              # Design system tokens (source)
├── interaction-model.csv           # User flow specifications (reference)
└── storyboards-implementation-roadmap.md  # This file
```

---

## **Technical Specifications**

### **Design System Implementation**

**CSS Custom Properties** (from `design-tokens.json`):

```css
/* storyboards/css/design-system.css */

:root {
  /* Colors */
  --color-primary: #1E3A8A;
  --color-primary-600: #1E40AF;
  --color-primary-700: #1D4ED8;
  --color-accent: #F59E0B;
  --color-accent-600: #D97706;
  --color-bg: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-text: #0F172A;
  --color-muted: #64748B;
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-danger: #EF4444;
  --color-border: #E2E8F0;

  /* Typography */
  --font-sans: Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  --font-size-xs: 12px;
  --font-size-sm: 14px;
  --font-size-base: 16px;
  --font-size-lg: 18px;
  --font-size-xl: 20px;
  --font-size-2xl: 24px;
  --font-size-3xl: 28px;
  --font-size-4xl: 32px;
  --font-weight-regular: 400;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  --line-height-tight: 1.2;
  --line-height-snug: 1.35;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.65;

  /* Spacing */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 12px;
  --spacing-lg: 16px;
  --spacing-xl: 24px;
  --spacing-2xl: 32px;

  /* Border Radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);

  /* Motion */
  --duration-fast: 120ms;
  --duration-base: 200ms;
  --duration-slow: 320ms;
  --easing-standard: cubic-bezier(0.2, 0, 0, 1);

  /* Z-Index */
  --z-nav: 10;
  --z-modal: 1000;
  --z-toast: 1100;

  /* Breakpoints (for media queries) */
  --breakpoint-sm: 360px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
}
```

**Global Styles**:

```css
/* storyboards/css/global.css */

/* CSS Reset */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px; /* Base font size */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  font-family: var(--font-sans);
  font-size: var(--font-size-base);
  line-height: var(--line-height-normal);
  color: var(--color-text);
  background-color: var(--color-bg);
  margin: 0;
  padding: 0;
  overflow-x: hidden;
}

/* Typography */
h1, h2, h3, h4, h5, h6 {
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-tight);
  margin-bottom: var(--spacing-md);
}

h1 { font-size: var(--font-size-4xl); }
h2 { font-size: var(--font-size-3xl); }
h3 { font-size: var(--font-size-2xl); }
h4 { font-size: var(--font-size-xl); }
h5 { font-size: var(--font-size-lg); }
h6 { font-size: var(--font-size-base); }

p {
  margin-bottom: var(--spacing-md);
}

/* Links */
a {
  color: var(--color-primary);
  text-decoration: none;
  transition: color var(--duration-base) var(--easing-standard);
}

a:hover {
  color: var(--color-primary-700);
  text-decoration: underline;
}

/* Images */
img {
  max-width: 100%;
  height: auto;
  display: block;
}

/* Buttons (base) */
button {
  font-family: inherit;
  cursor: pointer;
  border: none;
  outline: none;
}

/* Utility Classes */
.container {
  max-width: 400px;
  margin: 0 auto;
  padding: var(--spacing-lg);
}

.text-center { text-align: center; }
.text-muted { color: var(--color-muted); }
.mt-sm { margin-top: var(--spacing-sm); }
.mt-md { margin-top: var(--spacing-md); }
.mt-lg { margin-top: var(--spacing-lg); }
.mb-sm { margin-bottom: var(--spacing-sm); }
.mb-md { margin-bottom: var(--spacing-md); }
.mb-lg { margin-bottom: var(--spacing-lg); }
```

---

### **Component Library**

**Button Component**:

```css
/* storyboards/css/components.css */

/* Button Variants */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-md) var(--spacing-xl);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  border-radius: var(--radius-lg);
  transition: all var(--duration-base) var(--easing-standard);
  cursor: pointer;
  border: none;
  text-decoration: none;
  gap: var(--spacing-sm);
}

.btn-primary {
  background-color: var(--color-primary);
  color: var(--color-surface);
}

.btn-primary:hover {
  background-color: var(--color-primary-700);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.btn-secondary {
  background-color: var(--color-surface);
  color: var(--color-primary);
  border: 2px solid var(--color-border);
}

.btn-secondary:hover {
  background-color: var(--color-bg);
  border-color: var(--color-primary);
}

.btn-ghost {
  background-color: transparent;
  color: var(--color-primary);
}

.btn-ghost:hover {
  background-color: rgba(30, 58, 138, 0.1);
}

.btn-danger {
  background-color: var(--color-danger);
  color: var(--color-surface);
}

.btn-danger:hover {
  background-color: #DC2626;
}

/* Button Sizes */
.btn-sm {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: var(--font-size-sm);
}

.btn-md {
  padding: var(--spacing-md) var(--spacing-xl);
  font-size: var(--font-size-base);
}

.btn-lg {
  padding: var(--spacing-lg) var(--spacing-2xl);
  font-size: var(--font-size-lg);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

**Card Component**:

```css
/* Card */
.card {
  background-color: var(--color-surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  padding: var(--spacing-xl);
  transition: transform var(--duration-base) var(--easing-standard),
              box-shadow var(--duration-base) var(--easing-standard);
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.card-title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  margin-bottom: var(--spacing-sm);
  color: var(--color-text);
}

.card-subtitle {
  font-size: var(--font-size-sm);
  color: var(--color-muted);
  margin-bottom: var(--spacing-md);
}

.card-actions {
  display: flex;
  gap: var(--spacing-sm);
  margin-top: var(--spacing-lg);
}
```

**Chip Component**:

```css
/* Chip (Tag/Badge) */
.chip {
  display: inline-flex;
  align-items: center;
  padding: var(--spacing-xs) var(--spacing-md);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  border-radius: var(--radius-xl);
  gap: var(--spacing-xs);
}

.chip-info {
  background-color: rgba(59, 130, 246, 0.1);
  color: #3B82F6;
}

.chip-success {
  background-color: rgba(16, 185, 129, 0.1);
  color: var(--color-success);
}

.chip-warning {
  background-color: rgba(245, 158, 11, 0.1);
  color: var(--color-warning);
}

.chip-danger {
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--color-danger);
}

.chip-muted {
  background-color: rgba(100, 116, 139, 0.1);
  color: var(--color-muted);
}
```

**Input Component**:

```css
/* Input Field */
.input-group {
  margin-bottom: var(--spacing-lg);
}

.input-label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text);
  margin-bottom: var(--spacing-xs);
}

.input {
  width: 100%;
  padding: var(--spacing-md);
  font-size: var(--font-size-base);
  font-family: inherit;
  color: var(--color-text);
  background-color: var(--color-surface);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: border-color var(--duration-base) var(--easing-standard);
}

.input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(30, 58, 138, 0.1);
}

.input::placeholder {
  color: var(--color-muted);
}

.input-error {
  border-color: var(--color-danger);
}

.input-error-message {
  font-size: var(--font-size-xs);
  color: var(--color-danger);
  margin-top: var(--spacing-xs);
}
```

**Progress Steps Component**:

```css
/* Progress Steps */
.progress-steps {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--spacing-md);
  margin: var(--spacing-xl) 0;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
}

.progress-step-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-weight-bold);
  background-color: var(--color-border);
  color: var(--color-muted);
  transition: all var(--duration-base) var(--easing-standard);
}

.progress-step.active .progress-step-circle {
  background-color: var(--color-primary);
  color: var(--color-surface);
  transform: scale(1.1);
}

.progress-step.completed .progress-step-circle {
  background-color: var(--color-success);
  color: var(--color-surface);
}

.progress-step-label {
  font-size: var(--font-size-xs);
  color: var(--color-muted);
}

.progress-step.active .progress-step-label {
  color: var(--color-text);
  font-weight: var(--font-weight-semibold);
}
```

---

### **JavaScript Component Library**

**Component Functions** (`storyboards/js/components.js`):

```javascript
// Button Component
function createButton(text, variant = 'primary', size = 'md', onClick = null) {
  const button = document.createElement('button');
  button.className = `btn btn-${variant} btn-${size}`;
  button.textContent = text;
  if (onClick) button.addEventListener('click', onClick);
  return button;
}

// Card Component
function createCard(title, subtitle, actions = []) {
  const card = document.createElement('div');
  card.className = 'card';

  const cardTitle = document.createElement('h3');
  cardTitle.className = 'card-title';
  cardTitle.textContent = title;
  card.appendChild(cardTitle);

  if (subtitle) {
    const cardSubtitle = document.createElement('p');
    cardSubtitle.className = 'card-subtitle';
    cardSubtitle.textContent = subtitle;
    card.appendChild(cardSubtitle);
  }

  if (actions.length > 0) {
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'card-actions';
    actions.forEach(action => actionsDiv.appendChild(action));
    card.appendChild(actionsDiv);
  }

  return card;
}

// Chip Component
function createChip(label, tone = 'info') {
  const chip = document.createElement('span');
  chip.className = `chip chip-${tone}`;
  chip.textContent = label;
  return chip;
}

// Input Component
function createInput(label, placeholder, value = '', error = '') {
  const group = document.createElement('div');
  group.className = 'input-group';

  const labelEl = document.createElement('label');
  labelEl.className = 'input-label';
  labelEl.textContent = label;
  group.appendChild(labelEl);

  const input = document.createElement('input');
  input.className = error ? 'input input-error' : 'input';
  input.type = 'text';
  input.placeholder = placeholder;
  input.value = value;
  group.appendChild(input);

  if (error) {
    const errorMsg = document.createElement('div');
    errorMsg.className = 'input-error-message';
    errorMsg.textContent = error;
    group.appendChild(errorMsg);
  }

  return group;
}

// Progress Steps Component
function createProgressSteps(steps, activeIndex) {
  const container = document.createElement('div');
  container.className = 'progress-steps';

  steps.forEach((step, index) => {
    const stepDiv = document.createElement('div');
    stepDiv.className = 'progress-step';
    if (index === activeIndex) stepDiv.classList.add('active');
    if (index < activeIndex) stepDiv.classList.add('completed');

    const circle = document.createElement('div');
    circle.className = 'progress-step-circle';
    circle.textContent = index < activeIndex ? '✓' : index + 1;
    stepDiv.appendChild(circle);

    const label = document.createElement('div');
    label.className = 'progress-step-label';
    label.textContent = step;
    stepDiv.appendChild(label);

    container.appendChild(stepDiv);
  });

  return container;
}

// Toast Notification (Success/Error/Warning)
function showToast(message, type = 'info', duration = 3000) {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '20px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%)';
  toast.style.padding = 'var(--spacing-md) var(--spacing-xl)';
  toast.style.borderRadius = 'var(--radius-md)';
  toast.style.boxShadow = 'var(--shadow-lg)';
  toast.style.zIndex = 'var(--z-toast)';
  toast.style.backgroundColor = type === 'success' ? 'var(--color-success)' :
                                 type === 'error' ? 'var(--color-danger)' :
                                 type === 'warning' ? 'var(--color-warning)' :
                                 'var(--color-primary)';
  toast.style.color = 'var(--color-surface)';

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 200ms';
    setTimeout(() => document.body.removeChild(toast), 200);
  }, duration);
}
```

---

### **Navigation System**

**Screen Transitions** (`storyboards/js/navigation.js`):

```javascript
// Navigate to another screen with transition
function navigateTo(url, transition = 'fade') {
  const body = document.body;

  // Apply exit animation
  if (transition === 'fade') {
    body.style.opacity = '0';
    body.style.transition = 'opacity 200ms';
  } else if (transition === 'slide-left') {
    body.style.transform = 'translateX(-100%)';
    body.style.transition = 'transform 200ms cubic-bezier(0.2, 0, 0, 1)';
  } else if (transition === 'slide-right') {
    body.style.transform = 'translateX(100%)';
    body.style.transition = 'transform 200ms cubic-bezier(0.2, 0, 0, 1)';
  } else if (transition === 'slide-up') {
    body.style.transform = 'translateY(-100%)';
    body.style.transition = 'transform 200ms cubic-bezier(0.2, 0, 0, 1)';
  }

  // Navigate after animation completes
  setTimeout(() => {
    window.location.href = url;
  }, 200);
}

// Back button navigation
function goBack() {
  window.history.back();
}

// Initialize navigation on page load
document.addEventListener('DOMContentLoaded', () => {
  // Apply enter animation
  document.body.style.opacity = '0';
  document.body.style.transform = 'translateX(100%)';

  setTimeout(() => {
    document.body.style.opacity = '1';
    document.body.style.transform = 'translateX(0)';
    document.body.style.transition = 'opacity 200ms, transform 200ms cubic-bezier(0.2, 0, 0, 1)';
  }, 10);
});
```

---

## **IMPLEMENTATION PHASES**

### **PHASE 1: FOUNDATION SETUP (Week 1 - 40 hours)**

**Objective**: Establish project structure, design system, and reusable components.

**Tasks**:

**1.1 Project Structure Setup (2 hours)**
- Create `storyboards/` directory
- Set up subdirectories: `css/`, `js/`, `assets/`
- Create placeholder HTML files for all screens
- Initialize Git repository (if not already done)

**Deliverable**: Empty directory structure with placeholders

---

**1.2 Design System CSS (8 hours)**
- Convert `design-tokens.json` to CSS custom properties
- Create `css/design-system.css` with all tokens
- Create `css/global.css` with reset, typography, utilities
- Test token usage in isolated HTML file

**Acceptance Criteria**:
- All design tokens accessible as CSS custom properties
- Global styles apply consistently
- Typography scale renders correctly

**Deliverable**: `css/design-system.css`, `css/global.css`

---

**1.3 Component Library CSS (12 hours)**
- Implement `css/components.css`:
  - Button (variants: primary, secondary, ghost, danger; sizes: sm, md, lg)
  - Card (title, subtitle, actions)
  - Chip (tones: info, success, warning, danger, muted)
  - Input (label, placeholder, error state)
  - Progress Steps (active, completed states)
- Create component test page (`component-library.html`) showcasing all components

**Acceptance Criteria**:
- Each component renders correctly with all variants
- Hover/focus states work as expected
- Components are mobile-responsive

**Deliverable**: `css/components.css`, `component-library.html`

---

**1.4 JavaScript Component Library (10 hours)**
- Implement `js/components.js`:
  - `createButton()`
  - `createCard()`
  - `createChip()`
  - `createInput()`
  - `createProgressSteps()`
  - `showToast()`
- Test functions in `component-library.html`

**Acceptance Criteria**:
- All component functions generate correct DOM elements
- Functions accept props and render dynamically
- Event handlers work correctly

**Deliverable**: `js/components.js`

---

**1.5 Navigation System (6 hours)**
- Implement `js/navigation.js`:
  - `navigateTo()` with transition support (fade, slide-left, slide-right, slide-up)
  - `goBack()` function
  - Page enter/exit animations
- Test navigation between placeholder screens

**Acceptance Criteria**:
- Screen transitions smooth (200ms duration)
- Back button works correctly
- No visual glitches during transitions

**Deliverable**: `js/navigation.js`

---

**1.6 Mock Data & Utilities (2 hours)**
- Create `js/mock-data.js` with sample contractors, jobs, messages
- Create `js/utils.js` with helper functions (date formatting, truncation, etc.)

**Deliverable**: `js/mock-data.js`, `js/utils.js`

---

**Phase 1 Milestone**: Foundation complete, ready to build screens

---

### **PHASE 2: CORE SCREENS (Week 2 - 60 hours)**

**Objective**: Implement critical-path screens for main user journey.

**2.1 Splash Screen (4 hours)**

**File**: `storyboards/splash.html`

**Content**:
- App logo (centered)
- Tagline: "Snap. Discover. Connect."
- Subtitle: "Shazam for contractors"
- Loading spinner
- Auto-advance to `onboarding.html` after 2s (demo mode)

**Implementation**:
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contractor Match - Splash</title>
  <link rel="stylesheet" href="css/design-system.css">
  <link rel="stylesheet" href="css/global.css">
  <link rel="stylesheet" href="css/components.css">
</head>
<body>
  <div class="container text-center" style="height: 100vh; display: flex; flex-direction: column; justify-content: center;">
    <div style="font-size: 64px; margin-bottom: var(--spacing-lg);">🔨</div>
    <h1>Contractor Match</h1>
    <p class="text-muted">Snap. Discover. Connect.</p>
    <p class="text-muted" style="font-size: var(--font-size-sm);">Shazam for contractors</p>
    <div class="spinner" style="margin-top: var(--spacing-xl);"></div>
  </div>

  <script src="js/navigation.js"></script>
  <script>
    setTimeout(() => {
      navigateTo('onboarding.html', 'fade');
    }, 2000);
  </script>
</body>
</html>
```

**Acceptance Criteria**:
- Splash screen displays for 2 seconds
- Smooth fade transition to onboarding
- Mobile-responsive

---

**2.2 Onboarding Carousel (8 hours)**

**File**: `storyboards/onboarding.html`

**Content**:
- 3 slides (swipeable carousel):
  1. "See Work Happening" (person photographing truck)
  2. "Instant Contractor Info" (phone showing parsed details)
  3. "Post Jobs & Get Matched" (homeowner receiving responses)
- Progress dots (indicating current slide)
- "Skip" button (top-right)
- "Next" button (advances slide)
- "Get Started" button (on slide 3, navigates to `permissions.html`)

**Implementation**:
- Use CSS Grid or Flexbox for slides
- JavaScript for slide navigation
- Touch gestures (swipe left/right) using Touch API

**Acceptance Criteria**:
- Slides transition smoothly (300ms slide animation)
- Progress dots update correctly
- Swipe gestures work on mobile
- "Skip" navigates to permissions
- "Get Started" navigates to permissions

---

**2.3 Permissions Screen (6 hours)**

**File**: `storyboards/permissions.html`

**Content**:
- Card 1: "Camera" permission
  - Icon, title, description
  - "Allow" button
- Card 2: "Location" permission
  - Icon, title, description
  - "Allow" button
- "Continue" button (bottom, navigates to `camera-capture.html`)

**Implementation**:
- Use Card components
- Simulate permission requests (no actual browser permissions for prototype)
- "Allow" buttons toggle to "Allowed ✓" state

**Acceptance Criteria**:
- Cards render correctly
- "Allow" buttons change state on tap
- "Continue" button navigates to camera capture

---

**2.4 Camera Capture Screen (10 hours)**

**File**: `storyboards/camera-capture.html`

**Content**:
- Simulated camera viewfinder (static image or video feed placeholder)
- Overlay: Bounding box indicating capture area
- Auto-capture indicator: "Hold steady..." → "Capturing!"
- Manual shutter button (bottom-center, large circular button)
- Tutorial overlay (first-time user): Arrows + tooltips
- Navigate to `scanning.html` on capture

**Implementation**:
- Use full-viewport container with background image (sample truck photo)
- Overlay SVG for bounding box
- Shutter button triggers capture animation (flash effect)
- JavaScript timeout to simulate auto-capture

**Acceptance Criteria**:
- Viewfinder fills screen
- Shutter button responsive
- Flash animation on capture
- Auto-capture triggers after 2-3s

---

**2.5 Scanning/Progress Screen (6 hours)**

**File**: `storyboards/scanning.html`

**Content**:
- Progress steps: "OCR" → "Enrich" → "Match"
- Active step highlighted with animation (pulsing circle)
- Loading message: "Reading contractor details..."
- Navigate to `parse-review.html` after 3s simulation

**Implementation**:
- Use `createProgressSteps()` component
- JavaScript interval to advance active step every 1s
- CSS animation for pulsing effect

**Acceptance Criteria**:
- Progress steps animate smoothly
- All 3 steps complete in 3 seconds
- Transition to parse review

---

**2.6 Parse Review Screen (10 hours)**

**File**: `storyboards/parse-review.html`

**Content**:
- Field list (editable inputs):
  - Company Name (confidence: 93%)
  - Phone (confidence: 87%)
  - URL (confidence: 62% - highlighted yellow)
  - Email (confidence: 75%)
  - License (confidence: 89%)
  - Services (multi-select chips)
- Confidence chips next to each field
- Pencil icons for editing
- "Save Contractor" button (bottom)
- Navigate to `contractor-profile.html` on save

**Implementation**:
- Use Input components for each field
- Confidence chips (color-coded: green >80%, yellow 60-80%, red <60%)
- Pencil icon toggles edit mode (contentEditable)
- Save button shows toast: "Contractor saved!" then navigates

**Acceptance Criteria**:
- All fields render with mock data
- Confidence chips display correctly
- Edit mode works (click pencil, type, save)
- Toast notification appears on save

---

**2.7 Contractor Profile Screen (10 hours)**

**File**: `storyboards/contractor-profile.html`

**Content**:
- Header: Avatar (logo), contractor name, verification badges
- Service chips (Roofing, HVAC, etc.)
- Mini map (showing service area radius)
- Contact actions: "Call", "Website", "Message"
- "Report" button (secondary, bottom)
- Back button (top-left)

**Implementation**:
- Use Card component for profile section
- Chip components for services and badges
- Static map image (or embedded Google Maps iframe)
- Buttons with icons (phone, globe, chat)

**Acceptance Criteria**:
- Profile renders with mock contractor data
- Verification badges visible
- Map displays (static image or iframe)
- Contact buttons navigate to respective screens (call → `tel:` link, website → external URL, message → `messaging.html`)

---

**2.8 Home Feed Screen (6 hours)**

**File**: `storyboards/home-feed.html`

**Content**:
- Header: "Contractor Match" logo, notification icon (top)
- CTA Card: "Post a Job" (large, prominent)
- Section: "Nearby Contractors" (grid of contractor cards)
- Section: "My Captures" (list of recently captured contractors)
- Floating action button: Camera icon (bottom-right, navigates to `camera-capture.html`)
- Bottom navigation: Home, Capture, Messages, Profile (tabs)

**Implementation**:
- Use Card components for contractor cards
- Grid layout for nearby contractors (2 columns)
- List layout for my captures
- FAB (floating action button) with fixed positioning
- Bottom nav bar with icons

**Acceptance Criteria**:
- All sections render with mock data
- FAB navigates to camera capture
- Bottom nav tabs highlight active tab
- Contractor cards link to `contractor-profile.html`

---

**Phase 2 Milestone**: Core user journey complete (Splash → Capture → Save → Browse)

---

### **PHASE 3: SECONDARY FLOWS (Week 3 - 60 hours)**

**Objective**: Implement job posting, matching, and contractor-side screens.

**3.1 Post Job Wizard (12 hours)**

**File**: `storyboards/post-job-wizard.html`

**Content**:
- Multi-step wizard:
  1. **Category**: Large tiles (Roofing, HVAC, Plumbing, Electrical, etc.)
  2. **Describe**: Text area, photo upload
  3. **Budget**: Slider (range: $500 - $10,000+)
  4. **Timing**: Date picker, urgency toggle
  5. **Location**: Address input, map confirmation
- Stepper indicator (shows current step)
- "Back" and "Next" buttons
- "Submit Job" button (final step)
- Navigate to `match-results.html` on submit

**Implementation**:
- JavaScript to manage wizard state (currentStep)
- Show/hide step content based on currentStep
- Slider component for budget
- Date input for timing
- Form validation before advancing steps

**Acceptance Criteria**:
- Wizard advances step-by-step
- All inputs functional
- Validation prevents skipping required fields
- Submit navigates to match results with loading animation

---

**3.2 Match Results Screen (10 hours)**

**File**: `storyboards/match-results.html`

**Content**:
- Header: "3 Contractors Match Your Job"
- Contractor cards (list):
  - Name, avatar, rating, distance
  - Match confidence: "95% match"
  - Verification badges
  - Actions: "Message", "Shortlist"
- Sort/filter button (top-right)
- "Refine Search" button (bottom)

**Implementation**:
- Use Card components for each contractor
- Match confidence chip (percentage)
- Message button → `messaging.html`
- Shortlist button toggles state (outline → filled heart icon)

**Acceptance Criteria**:
- Contractor list renders with mock data
- Match confidence displays correctly
- Action buttons work (message, shortlist)
- Sort/filter UI appears (modal or sheet)

---

**3.3 Lead Preview (Contractor View) (8 hours)**

**File**: `storyboards/lead-preview-contractor.html`

**Content**:
- Blurred card showing partial job details:
  - Job title: "Roof Repair - Shingle Replacement"
  - Partial location: "3-5 miles from you"
  - Scope tags: "Urgent", "Budget: $2K-5K"
  - Homeowner quality: "Verified homeowner"
- Match score: "95% match for your services"
- Competition indicator: "Only 2 other contractors match"
- Price tag: "$12 to unlock"
- Actions: "Unlock Lead" (primary), "Pass" (secondary)
- Navigate to `checkout.html` on unlock

**Implementation**:
- Blurred content using CSS `filter: blur(5px)` on sensitive details
- Match score and competition indicators as chips
- Price tag prominent

**Acceptance Criteria**:
- Partial details visible, sensitive info blurred
- Match indicators display correctly
- "Unlock" button navigates to checkout
- "Pass" button dismisses lead (show next lead or empty state)

---

**3.4 Checkout/Paywall Screen (10 hours)**

**File**: `storyboards/checkout.html`

**Content**:
- Tabs: "Per-Lead ($12)" vs. "Subscription ($99/month)"
- Per-Lead tab:
  - "Unlock this lead for $12"
  - Apple Pay, Google Pay, Card buttons
  - Microcopy: "Average ROI: $3,500 per lead"
- Subscription tab:
  - "Get 10 leads/month for $99"
  - "Save 18% vs. per-lead pricing"
  - Payment buttons
- "Terms & Conditions" link (footer)
- Navigate to `messaging.html` on successful payment

**Implementation**:
- Tab switching with JavaScript (show/hide content)
- Payment buttons (simulate payment with 2s loading spinner → success toast)
- Calculate savings dynamically

**Acceptance Criteria**:
- Tabs switch correctly
- Payment simulation works (loading → success)
- Toast notification: "Payment successful! Lead unlocked."
- Navigate to messaging after payment

---

**3.5 Messaging Screen (12 hours)**

**File**: `storyboards/messaging.html`

**Content**:
- Header: Contractor/homeowner name, back button
- Message thread (scrollable):
  - Sent messages (right-aligned, blue bubble)
  - Received messages (left-aligned, gray bubble)
  - Timestamps
  - Image attachments (inline)
- Input bar (bottom):
  - Text input
  - Attachment button (camera icon)
  - Send button (paper airplane icon)
- Quick-reply chips: "When can you start?", "Can you share photos?"
- Safety banner: "Keep conversations on Contractor Match" (top, yellow background, dismissible)

**Implementation**:
- Message bubbles using flexbox (justify-content: flex-end for sent, flex-start for received)
- Scrollable message container (overflow-y: auto)
- Input bar fixed to bottom
- Quick-reply chips prepopulate input on tap
- Send button appends message to thread (optimistic update, no backend)

**Acceptance Criteria**:
- Message thread renders with mock messages
- Sent/received styling correct
- Input bar functional (type message, send)
- Quick-reply chips work
- Safety banner dismisses on X tap

---

**3.6 Contractor Dashboard (Home for Contractors) (8 hours)**

**File**: `storyboards/contractor-dashboard.html`

**Content**:
- Header: "Welcome, Mike's Roofing"
- Stats cards:
  - "5 New Leads" (this week)
  - "$18K Revenue" (this month)
  - "12 Active Jobs"
- Section: "Recent Leads" (list of lead preview cards)
- Section: "Active Conversations" (message threads)
- Bottom nav: Dashboard, Leads, Messages, Profile

**Implementation**:
- Stats cards using Card components
- Lead preview cards (tap → `lead-preview-contractor.html`)
- Message thread cards (tap → `messaging.html`)
- Bottom navigation with icons

**Acceptance Criteria**:
- Stats display correctly
- Lead cards navigate to lead preview
- Message threads navigate to messaging
- Bottom nav highlights active tab

---

**Phase 3 Milestone**: Job posting → matching → contractor unlock → messaging flow complete

---

### **PHASE 4: ENHANCEMENTS & POLISH (Week 4 - 50 hours)**

**Objective**: Add micro-interactions, animations, accessibility, and error/empty states.

**4.1 Micro-Interactions (10 hours)**

**Tasks**:
- Button press animations (scale down 0.95, spring back)
- Card hover effects (lift + shadow)
- Chip selection animations (background color fade)
- Progress step transitions (scale + color change)
- Toast notifications (slide up from bottom)
- Loading spinners (pulsing dots)
- Camera shutter flash effect

**Implementation**:
- CSS transitions and keyframe animations
- JavaScript for programmatic animations (e.g., shutter flash)

**Acceptance Criteria**:
- All interactions smooth (60fps)
- Animations feel natural (not too fast or slow)
- No visual glitches

---

**4.2 Skeleton Screens (6 hours)**

**Tasks**:
- Create skeleton placeholders for:
  - Contractor cards (loading state)
  - Message threads (loading state)
  - Job match results (loading state)
- Implement CSS animation (shimmer effect)

**Implementation**:
- Gray rectangles with pulsing animation
- Replace with actual content once "loaded"

**Acceptance Criteria**:
- Skeleton screens appear during simulated loading
- Smooth transition to actual content

---

**4.3 Error States (8 hours)**

**Tasks**:
- Create error screens:
  - Network error
  - Camera permission denied
  - Parsing failure
  - Payment failed
  - Server error (500)
- Add error illustrations (SVG or emoji)
- Add error messages and recovery CTAs

**Implementation**:
- Create `error-network.html`, `error-camera.html`, etc.
- Use EmptyState component pattern
- Recovery CTAs: "Retry", "Open Settings", "Try Again"

**Acceptance Criteria**:
- Error screens accessible via navigation (for demo purposes)
- Messages clear and actionable
- Illustrations or icons present

---

**4.4 Empty States (6 hours)**

**Tasks**:
- Create empty state screens:
  - No contractors nearby
  - No job matches
  - No messages
  - No search results
- Add friendly illustrations and encouraging messages

**Implementation**:
- Create `empty-contractors.html`, `empty-matches.html`, etc.
- Use EmptyState component pattern
- CTAs: "Capture Your First Contractor", "Post a Job", "Browse All Contractors"

**Acceptance Criteria**:
- Empty states accessible via navigation
- Messages encouraging and helpful
- CTAs guide user to next action

---

**4.5 Accessibility Enhancements (12 hours)**

**Tasks**:
- Add ARIA labels to all interactive elements
- Ensure keyboard navigation works (tab order, focus indicators)
- Add `alt` text to all images and icons
- Test with screen reader (VoiceOver on Mac/iOS)
- Add focus-visible styles (outline for keyboard users, not mouse)
- Ensure color contrast meets WCAG AA (4.5:1 for body text, 3:1 for large text)
- Add skip-to-content link for keyboard users
- Ensure form labels properly associated with inputs

**Implementation**:
- Add `aria-label`, `aria-labelledby`, `role` attributes
- Add `tabindex` where needed
- Add `:focus-visible` styles in CSS
- Test with Chrome DevTools Lighthouse accessibility audit

**Acceptance Criteria**:
- Lighthouse accessibility score >95
- Screen reader announces all content correctly
- Keyboard navigation works on all screens
- Color contrast passes WCAG AA

---

**4.6 Responsive Layouts (8 hours)**

**Tasks**:
- Test all screens on multiple screen sizes:
  - Small mobile (360px)
  - Large mobile (414px)
  - Tablet portrait (768px)
  - Tablet landscape (1024px)
- Adjust layouts for tablet (2-column grids where appropriate)
- Add landscape mode support for camera capture

**Implementation**:
- Use CSS media queries for breakpoints
- Test in Chrome DevTools device mode
- Adjust component spacing and sizing

**Acceptance Criteria**:
- All screens render correctly on 360px - 1024px widths
- No horizontal scrolling
- Text legible at all sizes
- Touch targets ≥44x44px on mobile

---

**Phase 4 Milestone**: Polished prototype with animations, accessibility, and edge cases handled

---

### **PHASE 5: INTEGRATION & TESTING (Week 5 - 30 hours)**

**Objective**: Connect all screens into cohesive prototype, test user flows, and document.

**5.1 Screen Navigation Integration (8 hours)**

**Tasks**:
- Ensure all screens link correctly:
  - Splash → Onboarding → Permissions → Camera → Scanning → Parse Review → Profile
  - Home Feed → Post Job → Match Results → Messaging
  - Contractor Dashboard → Lead Preview → Checkout → Messaging
- Add back buttons to all detail screens
- Implement bottom navigation (Home, Capture, Messages, Profile tabs)
- Test all navigation paths

**Implementation**:
- Update navigation.js to handle all transitions
- Add back button event listeners
- Bottom nav tabs update active state based on current page

**Acceptance Criteria**:
- All navigation links work
- Back buttons return to previous screen
- Bottom nav reflects active tab

---

**5.2 End-to-End User Flow Testing (6 hours)**

**Tasks**:
- Test complete homeowner flow:
  - Onboarding → Capture → Save → Browse → Post Job → Match → Message
- Test complete contractor flow:
  - Dashboard → View Lead → Unlock → Message
- Identify and fix navigation bugs
- Ensure data persistence (use localStorage for mock data between screens)

**Implementation**:
- Create test checklist for each flow
- Use browser localStorage to store captured contractors, posted jobs
- JavaScript to read/write localStorage on each screen

**Acceptance Criteria**:
- Homeowner flow works end-to-end
- Contractor flow works end-to-end
- Data persists across screens (e.g., captured contractors appear in Home Feed)

---

**5.3 Cross-Browser Testing (4 hours)**

**Tasks**:
- Test in Chrome, Safari, Firefox
- Test on iOS Safari (iPhone) and Android Chrome
- Identify and fix browser-specific issues (CSS prefixes, JavaScript compatibility)

**Implementation**:
- Use BrowserStack or manual device testing
- Add vendor prefixes for CSS properties (e.g., `-webkit-transform`)

**Acceptance Criteria**:
- Prototype works in Chrome, Safari, Firefox (last 2 versions)
- Works on iOS and Android mobile browsers

---

**5.4 Performance Optimization (4 hours)**

**Tasks**:
- Optimize images (compress, use WebP if supported)
- Minify CSS and JavaScript (or document for production)
- Lazy load images (use `loading="lazy"` attribute)
- Measure page load times (Lighthouse performance audit)

**Implementation**:
- Use image compression tools (TinyPNG, Squoosh)
- Add `loading="lazy"` to all images
- Inline critical CSS for first paint optimization

**Acceptance Criteria**:
- Lighthouse performance score >90
- Page load time <3s on 3G

---

**5.5 Documentation (8 hours)**

**Tasks**:
- Create `storyboards/README.md` with:
  - Overview of storyboard prototype
  - Screen index (list of all screens with descriptions)
  - Usage instructions (how to run locally)
  - Navigation map (flowchart showing screen connections)
  - Known limitations
  - Future enhancements
- Add inline comments to all JavaScript code
- Add code documentation for component library

**Deliverable**: `storyboards/README.md`

**Content Outline**:
```markdown
# Contractor Match - Interactive Storyboards

## Overview
This directory contains interactive HTML/CSS/JS storyboards demonstrating the UX/UI of the Contractor Match mobile app. These are high-fidelity prototypes designed for user testing, stakeholder demos, and developer reference.

## Screen Index
1. **Splash Screen** (`splash.html`) - App logo and loading
2. **Onboarding** (`onboarding.html`) - 3-slide carousel introducing app value
3. **Permissions** (`permissions.html`) - Camera and location permission requests
4. **Camera Capture** (`camera-capture.html`) - Photo capture interface with auto-capture
5. **Scanning** (`scanning.html`) - OCR progress visualization
6. **Parse Review** (`parse-review.html`) - Editable contractor data review
7. **Contractor Profile** (`contractor-profile.html`) - Full contractor detail view
8. **Home Feed** (`home-feed.html`) - Main homeowner dashboard
9. **Post Job Wizard** (`post-job-wizard.html`) - Multi-step job posting form
10. **Match Results** (`match-results.html`) - Job-contractor matching results
11. **Lead Preview** (`lead-preview-contractor.html`) - Contractor-side lead preview (paywall)
12. **Checkout** (`checkout.html`) - Payment screen (per-lead or subscription)
13. **Messaging** (`messaging.html`) - In-app messaging interface
14. **Contractor Dashboard** (`contractor-dashboard.html`) - Contractor home screen

## Usage
1. Open `index.html` in a web browser
2. Click any screen to navigate
3. Use device mode in Chrome DevTools for mobile simulation (360px x 640px recommended)

## Navigation Map
[Insert flowchart or text diagram showing screen connections]

## Technologies
- HTML5 (semantic markup)
- CSS3 (Grid, Flexbox, Custom Properties)
- Vanilla JavaScript ES6+ (no frameworks)
- Mobile-first responsive design
- WCAG 2.1 AA accessible

## Known Limitations
- No backend integration (all data is mocked)
- No actual camera access (uses static placeholder)
- Payments are simulated (no real Stripe integration)
- Offline functionality simulated (no real Service Worker)

## Future Enhancements
- React Native implementation using these designs
- Figma high-fidelity mockups
- Backend API integration
- Real camera integration with OCR
```

---

**Phase 5 Milestone**: Complete, tested, documented prototype ready for stakeholder review and user testing

---

## **DELIVERABLES SUMMARY**

### **Files Delivered**

**HTML Screens (14 files)**:
1. `index.html` - Screen index/navigation
2. `splash.html`
3. `onboarding.html`
4. `permissions.html`
5. `camera-capture.html`
6. `scanning.html`
7. `parse-review.html`
8. `contractor-profile.html`
9. `home-feed.html`
10. `post-job-wizard.html`
11. `match-results.html`
12. `lead-preview-contractor.html`
13. `checkout.html`
14. `messaging.html`
15. `contractor-dashboard.html`

**CSS Files (4 files)**:
1. `css/design-system.css` - Design tokens
2. `css/global.css` - Reset, typography, utilities
3. `css/components.css` - Component styles
4. `css/screens.css` - Screen-specific styles

**JavaScript Files (4 files)**:
1. `js/components.js` - Reusable component functions
2. `js/navigation.js` - Screen transitions
3. `js/utils.js` - Helper functions
4. `js/mock-data.js` - Sample data

**Documentation (1 file)**:
1. `storyboards/README.md` - Usage guide and screen index

**Assets**:
- Sample images (contractor logos, truck photos, user avatars)
- SVG icons (camera, phone, message, etc.)
- Web fonts (if self-hosted)

---

## **QUALITY STANDARDS**

### **Technical Requirements**

**Performance**:
- Page load time: <500ms on local server
- Animation frame rate: 60fps
- Total bundle size: <500KB (all CSS + JS combined)
- Image optimization: All images <200KB each

**Accessibility**:
- WCAG 2.1 AA compliance
- Lighthouse accessibility score: >95
- Keyboard navigation: 100% functional
- Screen reader: All content announced correctly
- Color contrast: 4.5:1 minimum (body text), 3:1 minimum (large text)
- Touch targets: ≥44x44px

**Browser Support**:
- Chrome (last 2 versions)
- Safari (last 2 versions)
- Firefox (last 2 versions)
- iOS Safari 14+
- Android Chrome 90+

**Code Quality**:
- Semantic HTML5 markup
- BEM or consistent naming convention for CSS classes
- ESLint compliant JavaScript (or well-documented code)
- No inline styles (except for dynamic JavaScript-generated styles)
- Comments for complex logic

---

## **TESTING CHECKLIST**

**Functional Testing**:
- [ ] All navigation links work
- [ ] All buttons trigger correct actions
- [ ] All forms accept input and validate
- [ ] All animations complete without glitches
- [ ] Mock data displays correctly

**Responsive Testing**:
- [ ] Works on 360px width (small mobile)
- [ ] Works on 414px width (large mobile)
- [ ] Works on 768px width (tablet portrait)
- [ ] Works on 1024px width (tablet landscape)
- [ ] No horizontal scrolling at any breakpoint

**Accessibility Testing**:
- [ ] All images have alt text
- [ ] All interactive elements have ARIA labels
- [ ] Tab order is logical
- [ ] Focus indicators visible
- [ ] Screen reader announces all content
- [ ] Color contrast passes WCAG AA
- [ ] Skip-to-content link works

**Cross-Browser Testing**:
- [ ] Chrome (Mac/Windows)
- [ ] Safari (Mac/iOS)
- [ ] Firefox (Mac/Windows)
- [ ] Android Chrome (mobile)

**Performance Testing**:
- [ ] Lighthouse performance score >90
- [ ] Lighthouse accessibility score >95
- [ ] Page load time <3s on 3G
- [ ] No console errors

---

## **TIMELINE & EFFORT SUMMARY**

| Phase | Duration | Effort (Hours) | Milestone |
|-------|----------|----------------|-----------|
| **Phase 1: Foundation Setup** | Week 1 | 40 hours | Design system, component library, navigation |
| **Phase 2: Core Screens** | Week 2 | 60 hours | Critical-path screens (Splash → Profile, Home Feed) |
| **Phase 3: Secondary Flows** | Week 3 | 60 hours | Job posting, matching, contractor screens |
| **Phase 4: Enhancements & Polish** | Week 4 | 50 hours | Micro-interactions, animations, accessibility, error states |
| **Phase 5: Integration & Testing** | Week 5 | 30 hours | End-to-end testing, documentation |
| **Total** | 5 weeks | **240 hours** | Complete interactive prototype |

**Team Composition**: 1-2 frontend developers (HTML/CSS/JS expertise)

**Cost Estimate** (at $100/hour blended rate): **$24,000**

---

## **RISK MITIGATION**

**Risk 1: Browser Compatibility Issues**
- **Mitigation**: Use CSS prefixes, test early and often on multiple browsers
- **Contingency**: Add polyfills for older browsers (if needed)

**Risk 2: Performance Degradation on Low-End Devices**
- **Mitigation**: Optimize images, use CSS-only animations where possible
- **Contingency**: Reduce animation complexity, lazy load images

**Risk 3: Scope Creep (Additional Screens Requested)**
- **Mitigation**: Stick to 14 defined screens, defer additional requests to Phase 6
- **Contingency**: Estimate additional screens at 4-6 hours each

**Risk 4: Accessibility Compliance Failure**
- **Mitigation**: Test with screen readers throughout development, not just at end
- **Contingency**: Allocate buffer time (10 hours) for accessibility fixes

---

## **SUCCESS CRITERIA**

**Prototype is considered complete when**:
- ✅ All 14 screens implemented and functional
- ✅ Navigation flows work end-to-end (homeowner and contractor journeys)
- ✅ Design system applied consistently (colors, typography, spacing)
- ✅ Accessibility score >95 (Lighthouse)
- ✅ Performance score >90 (Lighthouse)
- ✅ Works on Chrome, Safari, Firefox (desktop and mobile)
- ✅ Documentation complete (`README.md` with usage instructions)
- ✅ Stakeholder approval for user testing readiness

---

## **NEXT STEPS AFTER COMPLETION**

**Post-Prototype Actions**:
1. **User Testing**: Conduct usability testing with 5-10 homeowners and contractors
2. **Stakeholder Demo**: Present prototype to investors, partners, team
3. **Figma Mockups**: Convert to high-fidelity Figma designs for developer handoff
4. **React Native Development**: Use prototype as reference for production app build
5. **Backend API Design**: Define API contracts based on prototype interactions
6. **Iteration**: Incorporate user feedback and refine designs before production

---

## **APPENDIX: CODE TEMPLATES**

### **HTML Screen Template**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contractor Match - [Screen Name]</title>
  <link rel="stylesheet" href="css/design-system.css">
  <link rel="stylesheet" href="css/global.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/screens.css">
</head>
<body>
  <!-- Screen Content -->
  <div class="container">
    <h1>[Screen Title]</h1>
    <p>[Screen description or content]</p>

    <!-- Example: Button -->
    <button class="btn btn-primary" onclick="navigateTo('next-screen.html')">
      Next
    </button>
  </div>

  <!-- Scripts -->
  <script src="js/utils.js"></script>
  <script src="js/components.js"></script>
  <script src="js/navigation.js"></script>
  <script>
    // Screen-specific JavaScript
    document.addEventListener('DOMContentLoaded', () => {
      console.log('[Screen Name] loaded');
    });
  </script>
</body>
</html>
```

---

## **CONCLUSION**

This roadmap provides a comprehensive, step-by-step plan for implementing interactive HTML/CSS/JS concept storyboards for the Contractor Match mobile app. By following this structured approach across 5 weeks, the team will deliver a high-quality, accessible, and performant prototype suitable for user testing, stakeholder demos, and developer reference.

**Key Success Factors**:
- Adherence to design system (consistency)
- Mobile-first responsive design
- Accessibility compliance (WCAG 2.1 AA)
- Smooth animations and interactions (60fps)
- Comprehensive documentation

**Ready to Begin**: Phase 1 (Foundation Setup) can start immediately.

---

**Document Version**: 1.0.0
**Author**: Claude (Anthropic AI Assistant)
**Approved By**: [Bryan/Project Lead]
**Next Review Date**: [Date after Phase 1 completion]
