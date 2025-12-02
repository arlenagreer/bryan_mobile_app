# Contractor Match Storyboards

Interactive HTML/CSS/JS concept storyboards for the Contractor Match mobile app.

## Project Structure

```
storyboards/
├── css/
│   ├── design-system.css    # Design tokens as CSS custom properties
│   ├── global.css            # CSS reset, typography, utilities
│   └── components.css        # Component library styles
├── js/
│   ├── components.js         # Component creation functions
│   ├── navigation.js         # Navigation and routing system
│   └── utils.js              # Utility helper functions
├── screens/
│   └── [Screen HTML files will go here]
├── assets/
│   ├── images/
│   └── icons/
└── README.md
```

## Foundation Complete ✅

Phase 1 (Foundation Setup) has been completed:

### 1. Design System (`css/design-system.css`)
- ✅ All design tokens from `design-tokens.json` converted to CSS custom properties
- ✅ Colors (primary, accent, text, feedback, borders)
- ✅ Typography (font families, sizes, weights, line heights)
- ✅ Spacing scale (xs to 2xl)
- ✅ Border radius values
- ✅ Shadows and elevation
- ✅ Motion (duration and easing)
- ✅ Z-index layers
- ✅ Breakpoints
- ✅ Touch zone specifications

### 2. Global Styles (`css/global.css`)
- ✅ Modern CSS reset
- ✅ Typography system (h1-h6, paragraphs)
- ✅ Text utility classes
- ✅ Layout utilities (flexbox, containers)
- ✅ Spacing utilities (margins, padding)
- ✅ Display utilities
- ✅ Visibility utilities
- ✅ Transition utilities
- ✅ Responsive utilities
- ✅ Accessibility features (focus-visible, reduced-motion)

### 3. Component Library (`css/components.css`)
Complete CSS for all reusable components:
- ✅ Buttons (variants: primary, secondary, ghost, danger; sizes: sm, md, lg)
- ✅ Cards (with title, subtitle, content, actions)
- ✅ Chips (tones: info, success, warning, danger, muted)
- ✅ Inputs (with labels, errors, helpers)
- ✅ Progress Steps (with connectors, states)
- ✅ Modals (overlay, header, body, footer)
- ✅ Navigation (top nav, back buttons, actions)
- ✅ Bottom Navigation (mobile-optimized)
- ✅ Loading Spinner
- ✅ Skeleton Loaders (text, title, card)
- ✅ Avatars (sizes: sm, md, lg)
- ✅ Badges (variants: primary, success, warning, danger)
- ✅ Dividers
- ✅ Empty States
- ✅ Alerts (types: info, success, warning, danger)

### 4. JavaScript Components (`js/components.js`)
Component creation functions:
- ✅ `createButton()` - Dynamic button creation
- ✅ `createCard()` - Card component builder
- ✅ `createChip()` - Chip/tag builder
- ✅ `createInput()` - Input group builder
- ✅ `createProgressSteps()` - Progress indicator
- ✅ `createModal()` - Modal dialog system
- ✅ `createNav()` - Navigation bar builder
- ✅ `createLoadingSpinner()` - Loading indicator
- ✅ `createSkeleton()` - Skeleton loader builder
- ✅ `createAvatar()` - Avatar component
- ✅ `createBadge()` - Badge builder
- ✅ `createEmptyState()` - Empty state screens
- ✅ `createAlert()` - Alert notification builder
- ✅ `createBottomNav()` - Bottom navigation

### 5. Navigation System (`js/navigation.js`)
Complete routing and transition system:
- ✅ Screen transition engine (fade, slide-left/right/up/down, pulse)
- ✅ Navigation state management
- ✅ History tracking
- ✅ Back button support
- ✅ Navigation link handlers
- ✅ Loading states
- ✅ Confirmation dialogs
- ✅ Screen preloading
- ✅ Route definitions
- ✅ Flow helpers (onboarding, capture, job posting)

### 6. Utility Functions (`js/utils.js`)
Comprehensive helper library:
- ✅ DOM utilities ($, $$, createElement, addEvent)
- ✅ Function utilities (debounce, throttle)
- ✅ Data formatting (currency, dates, phone numbers)
- ✅ LocalStorage wrapper with error handling
- ✅ Validation functions (email, phone, URL)
- ✅ Animation utilities
- ✅ API fetch wrapper
- ✅ Image loading utilities
- ✅ Device detection (mobile, iOS, Android, touch)
- ✅ Clipboard utilities

## Using the Foundation

### Basic Screen Template

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Screen Name - Contractor Match</title>

  <!-- CSS -->
  <link rel="stylesheet" href="../css/design-system.css">
  <link rel="stylesheet" href="../css/global.css">
  <link rel="stylesheet" href="../css/components.css">
</head>
<body>
  <div class="screen">
    <!-- Navigation -->
    <nav class="nav">
      <div class="nav-back" data-nav-back="previous-screen.html">← Back</div>
      <h1 class="nav-title">Screen Title</h1>
    </nav>

    <!-- Content -->
    <main class="screen-content">
      <!-- Screen content here -->
    </main>
  </div>

  <!-- JavaScript -->
  <script src="../js/utils.js"></script>
  <script src="../js/components.js"></script>
  <script src="../js/navigation.js"></script>
  <script>
    // Initialize navigation
    initNavigation('screen-name');

    // Screen-specific code
  </script>
</body>
</html>
```

### Example: Creating Components Dynamically

```javascript
// Create a button
const primaryBtn = createButton('Get Started', 'primary', 'lg', () => {
  navigateTo(Routes.ONBOARDING, Transitions.FADE);
});

// Create a card
const card = createCard({
  title: 'Welcome',
  subtitle: 'Contractor Match App',
  content: 'Discover contractors near you',
  actions: [primaryBtn]
});

// Create progress steps
const steps = createProgressSteps(['OCR', 'Enrich', 'Match'], 1);

// Create an input
const emailInput = createInput({
  label: 'Email Address',
  placeholder: 'you@example.com',
  type: 'email',
  helper: 'We\'ll never share your email'
});

// Add to DOM
document.querySelector('.screen-content').appendChild(card);
```

### Example: Navigation

```javascript
// Navigate with transition
navigateTo('camera-capture.html', Transitions.SLIDE_UP);

// Navigate back
navigateBack(Transitions.SLIDE_RIGHT);

// Start predefined flows
startCaptureFlow();
startJobPostingFlow();

// Setup navigation links
setupNavigationLinks(); // Finds all [data-nav] elements
```

## Next Steps

Phase 2 will implement the core screens (refer to `storyboards-implementation-roadmap.md`):

1. **Splash Screen** - Welcome screen with branding
2. **Onboarding Flow** - 3-5 screens explaining app features
3. **Permissions Screen** - Camera and location permissions
4. **Camera Capture** - Live viewfinder with auto-capture
5. **Scanning Screen** - OCR processing with progress
6. **Parse Review** - Edit extracted contractor data
7. **Contractor Profile** - View contractor details
8. **Home Feed** - Main dashboard with actions

## Design Tokens Reference

All design tokens are available as CSS custom properties:

```css
/* Colors */
var(--color-primary)      /* #1E3A8A */
var(--color-accent)       /* #F59E0B */
var(--color-success)      /* #10B981 */

/* Spacing */
var(--spacing-xs)         /* 4px */
var(--spacing-md)         /* 12px */
var(--spacing-xl)         /* 24px */

/* Typography */
var(--font-size-base)     /* 16px */
var(--font-weight-bold)   /* 700 */

/* Motion */
var(--duration-base)      /* 200ms */
var(--easing-standard)    /* cubic-bezier(0.2, 0, 0, 1) */
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- iOS Safari 14+
- Chrome Android 90+

## Development Notes

- **Mobile-First**: All components optimized for mobile (360px+)
- **Touch-Friendly**: Minimum touch targets of 44px (iOS) / 48px (Android)
- **Accessible**: WCAG 2.1 AA compliance with ARIA labels and keyboard navigation
- **Performant**: Sub-500KB bundle size, 60fps animations
- **Progressive**: Works without JavaScript (degraded experience)

## Quality Standards

- ✅ Semantic HTML5
- ✅ BEM-style CSS naming
- ✅ Modern ES6+ JavaScript
- ✅ Mobile-first responsive design
- ✅ Accessibility (WCAG 2.1 AA)
- ✅ Performance optimization
- ✅ Cross-browser compatibility

---

**Status**: Phase 1 Complete (Foundation Setup)
**Next**: Phase 2 - Core Screens Implementation
**Timeline**: 5 weeks total (Week 1 of 5 complete)
