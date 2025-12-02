# Error States Integration Guide

Complete guide for implementing error states, empty states, form validation, and error recovery across all screens of the Contractor Match mobile app.

---

## Quick Start

### 1. Add to All Screens

Add these files to the `<head>` section of every screen:

```html
<!-- In <head> after design tokens and animations -->
<link rel="stylesheet" href="../enhancements/error-states.css">
<script src="../enhancements/animations.js" defer></script>
<script src="../enhancements/error-states.js" defer></script>
```

**Note**: `animations.js` is required because `error-states.js` uses its toast notifications and screen reader utilities.

---

## CSS Class Reference

### Error Containers

| Class | Usage |
|-------|-------|
| `.error-page` | Full-page error (404, permissions, session) |
| `.error-banner` | Inline error banner at top of content |
| `.warning-banner` | Warning notification banner |
| `.info-banner` | Information banner |
| `.network-error` | Network/connectivity error card |
| `.permission-error` | Permission denied error screen |
| `.loading-failure` | Failed to load content state |

### Form Validation

| Class | Usage |
|-------|-------|
| `.input-error` | Error state for input fields |
| `.field-error` | Error message below input |
| `.form-error-summary` | List of form errors at top |

### Empty States

| Class | Usage |
|-------|-------|
| `.empty-state` | Generic empty state container |
| `.empty-state-list` | Empty list state |
| `.empty-state-search` | No search results found |

### Status Indicators

| Class | Usage |
|-------|-------|
| `.offline-indicator` | Fixed offline banner |
| `.session-expired` | Session timeout message |

---

## JavaScript Function Reference

### Error Display Functions

#### `showErrorPage(options)`
Display full-page error screen (replaces entire page content).

```javascript
showErrorPage({
  icon: '🔍',           // Error icon (emoji or HTML)
  title: 'Not Found',  // Error title
  message: "Page doesn't exist", // Error message
  actionText: 'Go Home', // Button text (optional)
  onAction: () => window.location.href = 'home-feed.html' // Button callback
});
```

**Use cases**: 404 errors, permission denials, session expired, critical errors

---

#### `showErrorBanner(options)`
Display dismissible error banner at top of page.

```javascript
showErrorBanner({
  type: 'error',        // 'error' | 'warning' | 'info'
  title: 'Upload Failed', // Banner title
  message: 'Image too large. Max 5MB', // Banner message
  dismissible: true,    // Can be closed (default: true)
  duration: 5000        // Auto-dismiss after 5s (0 = manual dismiss only)
});
```

**Use cases**: Non-critical errors, warnings, informational messages, operation failures

---

#### `clearErrorBanners()`
Remove all error banners from the page.

```javascript
clearErrorBanners(); // Clear all banners before showing new content
```

---

### Form Validation Functions

#### `showFieldError(input, message)`
Show validation error on a specific form field.

```javascript
const emailInput = document.querySelector('[name="email"]');
showFieldError(emailInput, 'Please enter a valid email address');
```

**Features**:
- Adds red border and background to input
- Shows error message below field
- Links error to input with ARIA
- Announces error to screen readers

---

#### `clearFieldError(input)`
Remove validation error from a field.

```javascript
const emailInput = document.querySelector('[name="email"]');
clearFieldError(emailInput);
```

---

#### `validateForm(form, validationRules)`
Validate entire form and show all errors. Returns `true` if valid.

```javascript
const form = document.querySelector('#job-form');
const isValid = validateForm(form, {
  title: {
    required: true,
    minLength: 10,
    message: 'Job title must be at least 10 characters'
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Please enter a valid email address'
  },
  budget: {
    required: true,
    validate: (value) => parseFloat(value) >= 50,
    message: 'Budget must be at least $50'
  }
});

if (isValid) {
  // Submit form
  submitForm(form);
}
```

**Validation Options**:
- `required`: Field must have a value
- `pattern`: Regex pattern to match
- `minLength`: Minimum character length
- `maxLength`: Maximum character length
- `validate`: Custom validation function returning boolean

---

#### `addRealtimeValidation(form, validationRules)`
Add live validation that checks fields as user types/leaves them.

```javascript
const form = document.querySelector('#registration-form');
addRealtimeValidation(form, {
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Valid email required'
  },
  phone: {
    required: true,
    minLength: 10,
    message: 'Phone must be at least 10 digits'
  }
});
```

**Behavior**:
- Validates field when user leaves it (blur)
- Clears error when user starts typing again
- Provides immediate feedback

---

### Network Error Functions

#### `showNetworkError(options)`
Display network/connectivity error with retry button.

```javascript
showNetworkError({
  title: 'Connection Lost',
  message: 'Unable to load contractors. Check your connection.',
  onRetry: async () => {
    await loadContractors(); // Your retry logic
  },
  container: document.querySelector('#contractors-list')
});
```

---

#### `retryRequest(requestFn, options)`
Retry a failed network request with exponential backoff.

```javascript
try {
  const data = await retryRequest(
    () => fetch('/api/contractors').then(r => r.json()),
    {
      maxRetries: 3,      // Try up to 3 times
      baseDelay: 1000,    // Start with 1s delay
      maxDelay: 10000,    // Cap delay at 10s
      onRetry: (attempt, maxRetries, delay) => {
        console.log(`Retry ${attempt}/${maxRetries} in ${delay}ms`);
      }
    }
  );
} catch (error) {
  showNetworkError({ onRetry: () => loadData() });
}
```

**Retry timing**: 1s → 2s → 4s (exponential backoff)

---

### Empty State Functions

#### `showEmptyState(options)`
Display generic empty state with optional action button.

```javascript
showEmptyState({
  icon: '📋',
  title: 'No Jobs Posted',
  message: "You haven't posted any jobs yet. Start connecting with contractors!",
  actionText: 'Post a Job',
  onAction: () => window.location.href = 'post-job-wizard.html',
  container: document.querySelector('#jobs-list')
});
```

---

#### `showEmptySearchResults(query, container, onClear)`
Show "no search results" message with clear option.

```javascript
showEmptySearchResults(
  searchQuery,
  document.querySelector('#results'),
  () => {
    searchInput.value = '';
    loadAllContractors();
  }
);
```

---

#### `showEmptyList(options)`
Show empty list state with type-specific messaging.

```javascript
showEmptyList({
  type: 'captures',
  actionText: 'Scan a Logo',
  onAction: () => window.location.href = 'camera-capture.html',
  container: document.querySelector('#captures-list')
});
```

---

### Specific Error Functions

#### `show404Page(options)`
Show 404 not found page.

```javascript
show404Page({
  title: 'Contractor Not Found',
  message: 'This contractor profile no longer exists.'
});
```

---

#### `showPermissionError(permission, container)`
Show permission denied error with troubleshooting steps.

```javascript
// When camera permission denied
showPermissionError('camera'); // Full-page error

// Or in a specific container
showPermissionError('location', document.querySelector('#map-container'));
```

**Supported permissions**: `camera`, `location`, `notifications`

---

#### `showSessionExpired()`
Show session expired error and redirect to login.

```javascript
// Automatically called on 401 responses
fetch('/api/profile')
  .then(r => {
    if (r.status === 401) {
      showSessionExpired();
    }
    return r.json();
  });
```

---

#### `showPaymentError(options)`
Show payment-specific error messages.

```javascript
showPaymentError({
  type: 'declined',  // 'declined' | 'invalid' | 'network'
  message: 'Card declined. Please try another payment method.',
  onRetry: () => showCheckoutForm()
});
```

---

#### `showLoadingFailure(options)`
Show loading failure state with retry button.

```javascript
showLoadingFailure({
  message: 'Failed to load contractor details.',
  onRetry: async () => {
    await loadContractorProfile(contractorId);
  },
  container: document.querySelector('#profile-content')
});
```

---

### Error Logging

#### `logError(error, context)`
Log errors for debugging and analytics.

```javascript
try {
  await processPayment(data);
} catch (error) {
  logError(error, 'payment_processing');
  showPaymentError({ type: 'network' });
}
```

**Logged information**:
- Timestamp
- Error message and stack trace
- User agent and URL
- Custom context string

---

#### `getRecentErrors(count)`
Retrieve recent error log entries for debugging.

```javascript
const errors = getRecentErrors(10); // Last 10 errors
console.table(errors);
```

---

## Screen-by-Screen Integration

### 1. Splash Screen (`splash.html`)

**No errors needed** (static screen), but handle navigation failures:

```javascript
document.querySelector('.get-started-btn').addEventListener('click', () => {
  try {
    navigateWithTransition('permissions.html');
  } catch (error) {
    logError(error, 'splash_navigation');
    toast.error('Navigation Failed', 'Please try again');
  }
});
```

---

### 2. Permissions Screen (`permissions.html`)

**Permission denial errors**:

```javascript
async function requestCameraPermission() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    stream.getTracks().forEach(track => track.stop());

    toast.success('Camera Enabled', 'You can now scan logos');
    navigateWithTransition('camera-capture.html');

  } catch (error) {
    logError(error, 'camera_permission');
    showPermissionError('camera', document.querySelector('#camera-card'));
  }
}

async function requestLocationPermission() {
  try {
    const position = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });

    toast.success('Location Enabled', 'Find nearby contractors');

  } catch (error) {
    logError(error, 'location_permission');
    showPermissionError('location', document.querySelector('#location-card'));
  }
}
```

---

### 3. Camera Capture (`camera-capture.html`)

**Camera access errors + capture failures**:

```javascript
async function initCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' }
    });

    videoEl.srcObject = stream;

  } catch (error) {
    logError(error, 'camera_init');

    if (error.name === 'NotAllowedError') {
      showPermissionError('camera');
    } else {
      showErrorBanner({
        type: 'error',
        title: 'Camera Error',
        message: 'Unable to access camera. Please try again.',
        dismissible: true
      });
    }
  }
}

async function captureImage() {
  const captureBtn = document.querySelector('#capture-btn');

  try {
    setButtonLoading(captureBtn, true);

    // Capture and process image
    const imageData = captureFromVideo();

    // Navigate to scanning
    navigateWithTransition('scanning.html');

  } catch (error) {
    setButtonLoading(captureBtn, false);
    shakeElement(captureBtn);
    logError(error, 'image_capture');

    toast.error('Capture Failed', 'Please try again');
  }
}
```

---

### 4. Scanning Screen (`scanning.html`)

**OCR/processing errors + network failures**:

```javascript
async function processImage(imageData) {
  try {
    const response = await retryRequest(
      () => fetch('/api/scan', {
        method: 'POST',
        body: JSON.stringify({ image: imageData })
      }).then(r => {
        if (!r.ok) throw new Error('Scan failed');
        return r.json();
      }),
      {
        maxRetries: 3,
        baseDelay: 1000,
        onRetry: (attempt) => {
          console.log(`Retry attempt ${attempt}`);
        }
      }
    );

    navigateWithTransition('parse-review.html');

  } catch (error) {
    logError(error, 'image_processing');

    showNetworkError({
      title: 'Processing Failed',
      message: 'Unable to scan the image. Please try again.',
      onRetry: () => {
        window.location.href = 'camera-capture.html';
      }
    });
  }
}
```

---

### 5. Parse Review (`parse-review.html`)

**Form validation + save errors**:

```javascript
const form = document.querySelector('#contractor-form');

// Add real-time validation
addRealtimeValidation(form, {
  company: {
    required: true,
    minLength: 2,
    message: 'Company name required (min 2 characters)'
  },
  phone: {
    required: true,
    pattern: /^\d{10,}$/,
    message: 'Valid phone number required (10+ digits)'
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Valid email address required'
  },
  website: {
    pattern: /^https?:\/\/.+/,
    message: 'Valid URL required (starts with http:// or https://)'
  }
});

// Validate on submit
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const isValid = validateForm(form, {
    company: { required: true, minLength: 2, message: 'Company name required' },
    phone: { required: true, pattern: /^\d{10,}$/, message: 'Valid phone required' }
  });

  if (!isValid) {
    toast.error('Validation Failed', 'Please fix errors and try again');
    return;
  }

  const saveBtn = document.querySelector('#save-btn');

  try {
    setButtonLoading(saveBtn, true);

    const formData = new FormData(form);
    await fetch('/api/contractors', {
      method: 'POST',
      body: JSON.stringify(Object.fromEntries(formData))
    });

    setButtonLoading(saveBtn, false);
    showSuccessAnimation(document.body, () => {
      navigateWithTransition('contractor-profile.html');
    });

  } catch (error) {
    setButtonLoading(saveBtn, false);
    logError(error, 'contractor_save');

    showErrorBanner({
      type: 'error',
      title: 'Save Failed',
      message: 'Unable to save contractor. Please try again.',
      dismissible: true,
      duration: 5000
    });
  }
});
```

---

### 6. Contractor Profile (`contractor-profile.html`)

**Loading failures + action errors**:

```javascript
async function loadContractorProfile(contractorId) {
  const container = document.querySelector('#profile-content');

  // Show skeleton while loading
  showSkeleton(container, 'card');

  try {
    const contractor = await retryRequest(
      () => fetch(`/api/contractors/${contractorId}`).then(r => {
        if (r.status === 404) {
          show404Page({
            title: 'Contractor Not Found',
            message: 'This contractor profile no longer exists.'
          });
          throw new Error('404');
        }
        if (!r.ok) throw new Error('Load failed');
        return r.json();
      }),
      { maxRetries: 3 }
    );

    // Render profile
    hideSkeleton(container, renderProfile(contractor));

  } catch (error) {
    if (error.message !== '404') {
      logError(error, 'profile_load');

      showLoadingFailure({
        message: 'Failed to load contractor profile.',
        onRetry: () => loadContractorProfile(contractorId),
        container
      });
    }
  }
}

async function callContractor(phone) {
  try {
    window.location.href = `tel:${phone}`;
  } catch (error) {
    logError(error, 'call_contractor');
    toast.error('Call Failed', 'Unable to initiate call');
  }
}

async function reportContractor(contractorId) {
  const reportBtn = document.querySelector('#report-btn');

  try {
    setButtonLoading(reportBtn, true);

    await fetch(`/api/contractors/${contractorId}/report`, {
      method: 'POST'
    });

    setButtonLoading(reportBtn, false);
    toast.success('Report Submitted', 'Thank you for your feedback');

  } catch (error) {
    setButtonLoading(reportBtn, false);
    logError(error, 'report_contractor');
    toast.error('Report Failed', 'Please try again later');
  }
}
```

---

### 7. Home Feed (`home-feed.html`)

**Empty states + loading failures**:

```javascript
async function loadFeedSections() {
  await Promise.all([
    loadNearbyContractors(),
    loadMyCaptures(),
    loadRecentJobs()
  ]);
}

async function loadNearbyContractors() {
  const container = document.querySelector('#nearby-contractors');
  showSkeleton(container, 'list');

  try {
    const contractors = await fetch('/api/contractors/nearby').then(r => r.json());

    if (contractors.length === 0) {
      showEmptyState({
        icon: '🔍',
        title: 'No Nearby Contractors',
        message: 'No contractors found in your area yet. Try expanding your search.',
        container
      });
    } else {
      hideSkeleton(container, renderContractors(contractors));
    }

  } catch (error) {
    logError(error, 'load_nearby');

    showLoadingFailure({
      message: 'Failed to load nearby contractors.',
      onRetry: loadNearbyContractors,
      container
    });
  }
}

async function loadMyCaptures() {
  const container = document.querySelector('#my-captures');
  showSkeleton(container, 'grid');

  try {
    const captures = await fetch('/api/captures').then(r => r.json());

    if (captures.length === 0) {
      showEmptyList({
        type: 'captures',
        actionText: 'Scan a Logo',
        onAction: () => navigateWithTransition('camera-capture.html'),
        container
      });
    } else {
      hideSkeleton(container, renderCaptures(captures));
    }

  } catch (error) {
    logError(error, 'load_captures');

    showLoadingFailure({
      message: 'Failed to load your captures.',
      onRetry: loadMyCaptures,
      container
    });
  }
}
```

---

### 8. Post Job Wizard (`post-job-wizard.html`)

**Multi-step form validation + submission errors**:

```javascript
const steps = document.querySelectorAll('.wizard-step');
let currentStep = 0;

function validateCurrentStep() {
  const stepEl = steps[currentStep];
  const form = stepEl.querySelector('form');

  const validationRules = {
    0: { // Category
      category: { required: true, message: 'Please select a job category' }
    },
    1: { // Description
      title: { required: true, minLength: 10, message: 'Title must be at least 10 characters' },
      description: { required: true, minLength: 50, message: 'Description must be at least 50 characters' }
    },
    2: { // Photos (optional)
    },
    3: { // Budget
      budget: {
        required: true,
        validate: (v) => parseFloat(v) >= 50,
        message: 'Budget must be at least $50'
      }
    },
    4: { // Location
      address: { required: true, message: 'Address required' },
      zipcode: { required: true, pattern: /^\d{5}$/, message: 'Valid 5-digit ZIP required' }
    }
  };

  const rules = validationRules[currentStep];
  if (!rules || Object.keys(rules).length === 0) {
    return true; // No validation for this step
  }

  return validateForm(form, rules);
}

function nextStep() {
  if (!validateCurrentStep()) {
    toast.error('Validation Error', 'Please fix errors before continuing');
    return;
  }

  steps[currentStep].classList.remove('active');
  currentStep++;
  steps[currentStep].classList.add('active');

  updateStepIndicator();
}

async function submitJob() {
  if (!validateCurrentStep()) {
    toast.error('Validation Error', 'Please complete all required fields');
    return;
  }

  const submitBtn = document.querySelector('#submit-job-btn');

  try {
    setButtonLoading(submitBtn, true);

    const formData = collectAllStepData();

    await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    }).then(r => {
      if (!r.ok) throw new Error('Submission failed');
      return r.json();
    });

    setButtonLoading(submitBtn, false);

    // Show success animation
    const container = document.querySelector('.wizard-container');
    showSuccessAnimation(container, () => {
      createConfetti(container, 30);
      setTimeout(() => {
        toast.success('Job Posted!', 'Contractors will start responding soon');
        navigateWithTransition('match-results.html');
      }, 1500);
    });

  } catch (error) {
    setButtonLoading(submitBtn, false);
    shakeElement(submitBtn);
    logError(error, 'job_submission');

    showErrorBanner({
      type: 'error',
      title: 'Submission Failed',
      message: 'Unable to post job. Please check your connection and try again.',
      dismissible: true
    });
  }
}
```

---

### 9. Match Results (`match-results.html`)

**Empty search + loading failures**:

```javascript
async function searchContractors(query) {
  const container = document.querySelector('#results-list');
  clearErrorBanners();

  if (!query || query.trim().length === 0) {
    showEmptyState({
      icon: '🔍',
      title: 'Start Searching',
      message: 'Enter keywords to find contractors',
      container
    });
    return;
  }

  showSkeleton(container, 'list');

  try {
    const results = await fetch(`/api/contractors/search?q=${encodeURIComponent(query)}`)
      .then(r => r.json());

    if (results.length === 0) {
      showEmptySearchResults(
        query,
        container,
        () => {
          document.querySelector('#search-input').value = '';
          loadAllContractors();
        }
      );
    } else {
      hideSkeleton(container, renderResults(results));
    }

  } catch (error) {
    logError(error, 'contractor_search');

    showLoadingFailure({
      message: 'Search failed. Please try again.',
      onRetry: () => searchContractors(query),
      container
    });
  }
}
```

---

### 10. Lead Preview (`lead-preview-contractor.html`)

**Payment errors + unlock failures**:

```javascript
async function unlockLead(leadId) {
  const unlockBtn = document.querySelector('#unlock-btn');

  try {
    setButtonLoading(unlockBtn, true);

    const response = await fetch(`/api/leads/${leadId}/unlock`, {
      method: 'POST'
    });

    if (response.status === 402) {
      // Payment required
      setButtonLoading(unlockBtn, false);
      navigateWithTransition('checkout-paywall.html?leadId=' + leadId);
      return;
    }

    if (!response.ok) {
      throw new Error('Unlock failed');
    }

    const leadData = await response.json();

    setButtonLoading(unlockBtn, false);
    showSuccessAnimation(document.body, () => {
      toast.success('Lead Unlocked!', 'Contact information revealed');
      navigateWithTransition('messaging.html?leadId=' + leadId);
    });

  } catch (error) {
    setButtonLoading(unlockBtn, false);
    shakeElement(unlockBtn);
    logError(error, 'lead_unlock');

    showErrorBanner({
      type: 'error',
      title: 'Unlock Failed',
      message: 'Unable to unlock lead. Please try again or contact support.',
      dismissible: true
    });
  }
}
```

---

### 11. Checkout/Paywall (`checkout-paywall.html`)

**Payment validation + processing errors**:

```javascript
const paymentForm = document.querySelector('#payment-form');

// Add real-time validation
addRealtimeValidation(paymentForm, {
  cardNumber: {
    required: true,
    pattern: /^\d{16}$/,
    message: 'Valid 16-digit card number required'
  },
  expiry: {
    required: true,
    pattern: /^(0[1-9]|1[0-2])\/\d{2}$/,
    message: 'Valid expiry (MM/YY) required'
  },
  cvv: {
    required: true,
    pattern: /^\d{3,4}$/,
    message: 'Valid CVV required'
  }
});

async function processPayment() {
  const isValid = validateForm(paymentForm, {
    cardNumber: { required: true, pattern: /^\d{16}$/, message: 'Valid card number required' },
    expiry: { required: true, pattern: /^(0[1-9]|1[0-2])\/\d{2}$/, message: 'Valid expiry required' },
    cvv: { required: true, pattern: /^\d{3,4}$/, message: 'Valid CVV required' }
  });

  if (!isValid) {
    toast.error('Invalid Payment', 'Please check your payment details');
    return;
  }

  const payBtn = document.querySelector('#pay-btn');

  try {
    setButtonLoading(payBtn, true);

    const formData = new FormData(paymentForm);
    const response = await fetch('/api/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(formData))
    });

    if (response.status === 402) {
      // Payment declined
      setButtonLoading(payBtn, false);
      shakeElement(payBtn);
      showPaymentError({ type: 'declined' });
      return;
    }

    if (!response.ok) {
      throw new Error('Payment failed');
    }

    setButtonLoading(payBtn, false);

    // Show success
    const container = document.querySelector('.checkout-container');
    showSuccessAnimation(container, () => {
      createConfetti(container, 50);
      setTimeout(() => {
        toast.success('Payment Successful!', 'Thank you for your purchase');
        navigateWithTransition('contractor-dashboard.html');
      }, 2000);
    });

  } catch (error) {
    setButtonLoading(payBtn, false);
    shakeElement(payBtn);
    logError(error, 'payment_processing');

    if (error.message.includes('network') || !navigator.onLine) {
      showPaymentError({ type: 'network' });
    } else {
      showPaymentError({ type: 'invalid' });
    }
  }
}
```

---

### 12. Messaging (`messaging.html`)

**Message send failures + connection errors**:

```javascript
async function sendMessage(messageText) {
  if (!messageText || messageText.trim().length === 0) {
    showFieldError(
      document.querySelector('#message-input'),
      'Message cannot be empty'
    );
    return;
  }

  const sendBtn = document.querySelector('#send-btn');

  try {
    setButtonLoading(sendBtn, true);

    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipientId: currentRecipientId,
        message: messageText
      })
    });

    setButtonLoading(sendBtn, false);

    // Add message to thread
    addMessageToThread({
      text: messageText,
      sender: 'me',
      timestamp: new Date()
    });

    // Clear input
    document.querySelector('#message-input').value = '';

  } catch (error) {
    setButtonLoading(sendBtn, false);
    shakeElement(sendBtn);
    logError(error, 'message_send');

    toast.error('Send Failed', 'Message could not be sent. Try again.');
  }
}

async function uploadAttachment(file) {
  if (file.size > 5 * 1024 * 1024) {
    showErrorBanner({
      type: 'error',
      title: 'File Too Large',
      message: 'Attachments must be less than 5MB',
      dismissible: true,
      duration: 5000
    });
    return;
  }

  const uploadBtn = document.querySelector('#upload-btn');

  try {
    setButtonLoading(uploadBtn, true);

    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/messages/attachments', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) throw new Error('Upload failed');

    const { url } = await response.json();

    setButtonLoading(uploadBtn, false);
    toast.success('File Uploaded', 'Attachment added to message');

    return url;

  } catch (error) {
    setButtonLoading(uploadBtn, false);
    logError(error, 'attachment_upload');

    showErrorBanner({
      type: 'error',
      title: 'Upload Failed',
      message: 'Unable to upload file. Please try again.',
      dismissible: true
    });
  }
}
```

---

### 13. Contractor Dashboard (`contractor-dashboard.html`)

**Session handling + data loading errors**:

```javascript
// Check authentication on load
async function checkAuth() {
  try {
    const response = await fetch('/api/auth/check');

    if (response.status === 401) {
      showSessionExpired();
      return false;
    }

    return true;

  } catch (error) {
    logError(error, 'auth_check');

    showNetworkError({
      title: 'Connection Error',
      message: 'Unable to verify session. Please check your connection.',
      onRetry: checkAuth
    });

    return false;
  }
}

async function loadDashboardData() {
  const isAuthenticated = await checkAuth();
  if (!isAuthenticated) return;

  await Promise.all([
    loadActiveLeads(),
    loadRecentMessages(),
    loadEarningsStats()
  ]);
}

async function loadActiveLeads() {
  const container = document.querySelector('#active-leads');
  showSkeleton(container, 'list');

  try {
    const leads = await fetch('/api/contractor/leads/active').then(r => r.json());

    if (leads.length === 0) {
      showEmptyList({
        type: 'active leads',
        actionText: 'Browse Opportunities',
        onAction: () => navigateWithTransition('lead-preview.html'),
        container
      });
    } else {
      hideSkeleton(container, renderLeads(leads));
    }

  } catch (error) {
    logError(error, 'load_active_leads');

    showLoadingFailure({
      message: 'Failed to load active leads.',
      onRetry: loadActiveLeads,
      container
    });
  }
}
```

---

## Best Practices

### 1. Always Handle Network Errors

```javascript
// ✅ Good: Comprehensive error handling
async function fetchData() {
  try {
    const data = await retryRequest(
      () => fetch('/api/data').then(r => r.json()),
      { maxRetries: 3 }
    );
    return data;
  } catch (error) {
    logError(error, 'data_fetch');
    showNetworkError({ onRetry: fetchData });
  }
}

// ❌ Bad: No error handling
async function fetchData() {
  const data = await fetch('/api/data').then(r => r.json());
  return data;
}
```

---

### 2. Validate Forms Before Submission

```javascript
// ✅ Good: Validate before submit
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const isValid = validateForm(form, validationRules);
  if (!isValid) return;

  await submitForm();
});

// ❌ Bad: Submit without validation
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  await submitForm();
});
```

---

### 3. Show Empty States, Not Blank Screens

```javascript
// ✅ Good: Empty state with action
if (items.length === 0) {
  showEmptyList({
    type: 'contractors',
    actionText: 'Find Contractors',
    onAction: () => navigateWithTransition('search.html'),
    container
  });
}

// ❌ Bad: Blank screen
if (items.length === 0) {
  container.innerHTML = '';
}
```

---

### 4. Provide Retry Mechanisms

```javascript
// ✅ Good: Retry with exponential backoff
const data = await retryRequest(
  () => fetch('/api/data').then(r => r.json()),
  {
    maxRetries: 3,
    onRetry: (attempt) => console.log(`Retry ${attempt}`)
  }
);

// ❌ Bad: Single attempt, no retry
const data = await fetch('/api/data').then(r => r.json());
```

---

### 5. Log Errors for Debugging

```javascript
// ✅ Good: Log errors with context
try {
  await processPayment();
} catch (error) {
  logError(error, 'payment_processing');
  showPaymentError({ type: 'network' });
}

// ❌ Bad: Silent failure
try {
  await processPayment();
} catch (error) {
  // Nothing
}
```

---

### 6. Handle Offline States

Network monitoring is automatic, but respond to offline state:

```javascript
// Listen for online/offline events
window.addEventListener('offline', () => {
  // Disable features that require network
  document.querySelectorAll('[data-requires-network]').forEach(el => {
    el.disabled = true;
  });
});

window.addEventListener('online', () => {
  // Re-enable features
  document.querySelectorAll('[data-requires-network]').forEach(el => {
    el.disabled = false;
  });

  // Retry failed requests
  retryFailedRequests();
});
```

---

### 7. Accessible Error Messages

All error functions automatically handle accessibility:
- ARIA live regions announce errors to screen readers
- Proper focus management on validation errors
- High contrast error states for visual clarity
- Keyboard-accessible dismiss buttons

```javascript
// Automatically accessible
showErrorBanner({
  type: 'error',
  title: 'Upload Failed',
  message: 'File is too large'
});

// Announces: "Error: Upload Failed. File is too large"
```

---

## Testing Checklist

### Functional Testing

- [ ] All form validations work correctly
- [ ] Error banners display and dismiss properly
- [ ] Network errors show retry buttons
- [ ] Empty states appear when appropriate
- [ ] Permission errors show troubleshooting steps
- [ ] Payment errors provide clear feedback
- [ ] 404 pages redirect correctly
- [ ] Session expiration redirects to login
- [ ] Offline indicator appears when offline

### Visual Testing

- [ ] Error states match design tokens (colors, spacing, typography)
- [ ] Error animations play smoothly
- [ ] Error banners stack properly when multiple shown
- [ ] Empty states are visually centered
- [ ] Form validation errors are clearly visible
- [ ] Loading failures show proper iconography
- [ ] Responsive at all breakpoints (360px, 768px, 1024px)

### Accessibility Testing

- [ ] Screen readers announce all errors
- [ ] Keyboard navigation works for dismissing errors
- [ ] Focus moves to first error field on validation
- [ ] High contrast mode displays errors clearly
- [ ] Error messages linked to inputs via ARIA
- [ ] Reduced motion respected for error animations
- [ ] Error banners have proper ARIA roles

### Network Testing

- [ ] Offline indicator appears immediately when offline
- [ ] Retry mechanisms work with exponential backoff
- [ ] Network errors display properly
- [ ] Failed requests retry automatically
- [ ] Online/offline transitions handled smoothly

### Edge Cases

- [ ] Multiple simultaneous errors handled
- [ ] Very long error messages wrap properly
- [ ] Rapid form submission prevented during loading
- [ ] Session expiration during action handled
- [ ] Payment failures with specific error codes
- [ ] Malformed API responses don't crash app
- [ ] Large file uploads rejected before sending

---

## Error Recovery Patterns

### Pattern 1: Retry with Feedback

```javascript
const retryBtn = document.querySelector('#retry-btn');

retryBtn.addEventListener('click', async () => {
  const originalText = retryBtn.textContent;
  setButtonLoading(retryBtn, true);

  try {
    await performAction();
    toast.success('Success!', 'Operation completed');
  } catch (error) {
    shakeElement(retryBtn);
    toast.error('Still Failed', 'Please contact support');
  } finally {
    setButtonLoading(retryBtn, false);
  }
});
```

### Pattern 2: Progressive Degradation

```javascript
async function loadWithFallback() {
  try {
    // Try primary source
    return await fetch('/api/v2/data').then(r => r.json());
  } catch (error) {
    try {
      // Fallback to v1 API
      return await fetch('/api/v1/data').then(r => r.json());
    } catch (fallbackError) {
      // Show cached data if available
      const cached = localStorage.getItem('cachedData');
      if (cached) {
        showErrorBanner({
          type: 'warning',
          title: 'Using Cached Data',
          message: 'Unable to fetch latest. Showing cached version.',
          dismissible: true
        });
        return JSON.parse(cached);
      }

      throw fallbackError;
    }
  }
}
```

### Pattern 3: Optimistic UI with Rollback

```javascript
async function deleteItem(itemId) {
  // Optimistically remove from UI
  const itemEl = document.querySelector(`[data-id="${itemId}"]`);
  const backup = itemEl.cloneNode(true);
  itemEl.remove();

  try {
    await fetch(`/api/items/${itemId}`, { method: 'DELETE' });
    toast.success('Deleted', 'Item removed successfully');

  } catch (error) {
    // Rollback on error
    itemEl.parentNode.appendChild(backup);
    logError(error, 'item_deletion');
    toast.error('Delete Failed', 'Unable to delete item. Please try again.');
  }
}
```

---

**Phase 4, Task 4.2 Complete!** Error states, form validation, and error recovery fully implemented across all 13 screens.
