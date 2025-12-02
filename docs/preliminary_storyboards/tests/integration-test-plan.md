# Integration Test Plan - Contractor Match App

## Overview

Comprehensive integration testing plan for validating complete user journeys across all 13 screens. This document defines test scenarios, acceptance criteria, and validation steps for end-to-end workflows.

**Testing Goals**:
- ✅ Verify complete user flows work seamlessly across screens
- ✅ Validate state persistence and data passing between screens
- ✅ Test navigation patterns (forward, back, deep linking)
- ✅ Ensure error handling across screen transitions
- ✅ Validate offline functionality in multi-screen flows
- ✅ Test performance across complete journeys

**Test Coverage**: All 13 screens, 8 primary user flows, 45+ test scenarios

---

## Test Flows Overview

### Flow 1: Contractor Discovery Flow (Homeowner)
**Screens**: Splash → Permissions → Camera Capture → Scanning → Parse Review → Contractor Profile → Messaging

**User Story**: As a homeowner, I want to photograph a contractor's truck and instantly see their profile so I can message them about a job.

**Critical Path**: 7 screens, ~30 seconds to completion

---

### Flow 2: Job Posting Flow (Homeowner)
**Screens**: Home Feed → Post Job Wizard → Match Results → Contractor Profile → Messaging

**User Story**: As a homeowner, I want to post a job description and receive matches from qualified contractors.

**Critical Path**: 5 screens, ~2-3 minutes to completion

---

### Flow 3: Lead Discovery Flow (Contractor)
**Screens**: Home Feed → Match Results → Lead Preview → Paywall Checkout → Messaging

**User Story**: As a contractor, I want to browse available jobs, unlock leads, and contact homeowners.

**Critical Path**: 5 screens, ~1-2 minutes to completion

---

### Flow 4: Contractor Browse Flow (Homeowner)
**Screens**: Home Feed → Match Results → Contractor Profile → Messaging

**User Story**: As a homeowner, I want to browse nearby contractors by category and initiate contact.

**Critical Path**: 4 screens, ~1-2 minutes to completion

---

### Flow 5: Direct Messaging Flow
**Screens**: Any screen → Messaging → Contractor Profile (or job details)

**User Story**: As either user type, I want to message the other party and view their profile/job details.

**Critical Path**: 2-3 screens, ~30 seconds

---

### Flow 6: Saved Contractors Flow (Homeowner)
**Screens**: Home Feed → My Captures → Contractor Profile → Messaging

**User Story**: As a homeowner, I want to review previously captured contractors and contact them later.

**Critical Path**: 4 screens, ~1 minute

---

### Flow 7: Permission Request Flow
**Screens**: Splash → Permissions → (any screen after)

**User Story**: As a new user, I grant permissions and proceed to the app.

**Critical Path**: 2-3 screens, ~20 seconds

---

### Flow 8: Subscription Flow (Contractor)
**Screens**: Any screen → Paywall Checkout → (return to previous screen)

**User Story**: As a contractor, I want to purchase leads or subscribe for unlimited access.

**Critical Path**: 2 screens, ~1-2 minutes

---

## Detailed Test Scenarios

## Flow 1: Contractor Discovery Flow

### Scenario 1.1: Happy Path - Successful Capture and Profile View
**Priority**: P0 (Critical)
**Screens**: Splash → Permissions → Camera Capture → Scanning → Parse Review → Contractor Profile → Messaging

**Test Steps**:
1. **Splash Screen**
   - Load app for first time
   - Verify splash screen displays with logo and tagline
   - Tap "Get Started" button
   - **Expected**: Transition to Permissions screen with fade animation

2. **Permissions Screen**
   - Verify camera permission card displays
   - Verify location permission card displays
   - Tap "Allow" on camera permission
   - **Expected**: Browser shows camera permission prompt
   - Grant camera permission in browser
   - **Expected**: Camera permission card shows checkmark
   - Tap "Allow" on location permission
   - **Expected**: Browser shows location permission prompt
   - Grant location permission in browser
   - **Expected**: Location permission card shows checkmark
   - Verify "Continue" button becomes enabled
   - Tap "Continue" button
   - **Expected**: Transition to Camera Capture screen with slide-up animation

3. **Camera Capture Screen**
   - Verify camera preview displays (live video feed)
   - Verify viewfinder overlay displays with guides
   - Verify "Hold steady..." tip displays
   - Point camera at test contractor truck image
   - **Expected**: Auto-capture indicator appears when sharp
   - Wait for auto-capture to fire
   - **Expected**: Shutter animation plays
   - **Expected**: Transition to Scanning screen with pulse animation

4. **Scanning Screen**
   - Verify progress steps display: OCR → Enrich → Match
   - Verify "OCR" step is active (highlighted)
   - **Expected**: After 1-2 seconds, "OCR" completes (checkmark)
   - **Expected**: "Enrich" step becomes active
   - **Expected**: After 1-2 seconds, "Enrich" completes
   - **Expected**: "Match" step becomes active
   - **Expected**: After 1-2 seconds, "Match" completes
   - **Expected**: Transition to Parse Review screen with fade animation

5. **Parse Review Screen**
   - Verify detected fields display:
     - Company name field with value and confidence chip
     - Phone number field with value and confidence chip
     - URL field with value and confidence chip
     - Email field with value and confidence chip (if detected)
     - License number field with value and confidence chip (if detected)
     - Services field with value and confidence chip
   - Verify low-confidence fields (<0.7) are highlighted in yellow
   - Verify edit icons display next to each field
   - Verify "Save" button displays at bottom
   - Tap "Save" button
   - **Expected**: Transition to Contractor Profile screen with slide animation

6. **Contractor Profile Screen**
   - Verify header displays with:
     - Logo/avatar image
     - Business name (from Parse Review)
     - "Verified" badge (if license detected)
     - "Nearby" badge (if within 5 miles)
   - Verify service chips display (e.g., "Roofing", "HVAC")
   - Verify mini map displays with 3-mile radius
   - Verify action buttons display:
     - "Call" button with phone icon
     - "Website" button with link icon
     - "Report" button
   - Verify "Message" floating action button displays
   - Tap "Message" floating action button
   - **Expected**: Transition to Messaging screen with slide animation

7. **Messaging Screen**
   - Verify chat header displays contractor name
   - Verify message input field displays
   - Verify quick-reply chips display:
     - "When can you start?"
     - "Can you share photos?"
   - Type "Hi, interested in getting a quote for roof repair"
   - Tap send button
   - **Expected**: Message appears in chat thread
   - **Expected**: Timestamp displays below message
   - **Expected**: Message status shows as "Sent"

**State Validation**:
- Camera permission granted status persists across app reload
- Location permission granted status persists across app reload
- Captured contractor data saved to "My Captures" list
- Message thread accessible from Home Feed messaging section
- Contractor profile accessible from "My Captures"

**Performance Validation**:
- Splash → Permissions transition: < 300ms
- Permissions → Camera Capture transition: < 500ms
- Auto-capture detection: < 2 seconds after image in focus
- Camera Capture → Scanning transition: < 200ms
- OCR processing: < 3 seconds total
- Scanning → Parse Review transition: < 300ms
- Parse Review → Profile transition: < 300ms
- Profile → Messaging transition: < 300ms
- **Total flow time**: < 30 seconds (excluding user think time)

**Accessibility Validation**:
- All buttons have descriptive ARIA labels
- Screen reader announces screen name on navigation
- Focus moves to primary action on each screen
- Tab order follows logical flow (top to bottom, left to right)
- All interactive elements have minimum 44x44px touch targets

**Offline Behavior**:
- If offline during capture, show "Offline - Please connect to analyze image"
- If offline during scanning, queue image for processing when online
- If offline on profile/messaging, show cached data with offline indicator

---

### Scenario 1.2: Edge Case - Low Confidence OCR Results
**Priority**: P1 (High)
**Screens**: Camera Capture → Scanning → Parse Review

**Test Steps**:
1. Capture image with poor lighting or blur
2. **Expected**: Scanning completes but shows warning indicator
3. **Expected**: Parse Review displays fields with low confidence (<0.5)
4. **Expected**: Low-confidence fields highlighted in red
5. **Expected**: "Review and correct highlighted fields" message displays
6. Edit incorrect fields manually
7. Tap "Save"
8. **Expected**: Profile screen shows edited values

**Acceptance Criteria**:
- ✅ Low-confidence threshold detection works (< 0.7 yellow, < 0.5 red)
- ✅ User can manually correct all fields
- ✅ Edited values save and display correctly
- ✅ Confidence chips reflect "User Edited" status

---

### Scenario 1.3: Error Case - OCR Failure
**Priority**: P1 (High)
**Screens**: Camera Capture → Scanning (error state)

**Test Steps**:
1. Capture completely unreadable image (no text)
2. **Expected**: Scanning screen shows OCR step
3. **Expected**: After timeout (~5s), error state displays
4. **Expected**: Error message: "Couldn't read text from image. Please try again."
5. **Expected**: "Retry" button and "Manual Entry" button display
6. Tap "Retry" button
7. **Expected**: Return to Camera Capture screen

**Acceptance Criteria**:
- ✅ OCR timeout at 5 seconds
- ✅ Clear error messaging
- ✅ Retry option returns to camera
- ✅ Manual entry option allows form input

---

### Scenario 1.4: Navigation - Back Button Behavior
**Priority**: P0 (Critical)
**Screens**: All screens in Flow 1

**Test Steps**:
1. Complete flow up to Parse Review screen
2. Tap browser/device back button
3. **Expected**: Return to Scanning screen (with cached results)
4. Tap back button again
5. **Expected**: Return to Camera Capture screen
6. Tap back button again
7. **Expected**: Return to Permissions screen
8. Tap back button again
9. **Expected**: Return to Splash screen
10. At Parse Review, tap "Save" to proceed to Profile
11. From Profile, tap back button
12. **Expected**: Return to Parse Review (data preserved)

**Acceptance Criteria**:
- ✅ Back button navigates to previous screen in all cases
- ✅ Form data preserved when navigating back
- ✅ Camera state resets when returning to Camera Capture
- ✅ No data loss during back navigation

---

## Flow 2: Job Posting Flow

### Scenario 2.1: Happy Path - Complete Job Post and Match
**Priority**: P0 (Critical)
**Screens**: Home Feed → Post Job Wizard → Match Results → Contractor Profile → Messaging

**Test Steps**:
1. **Home Feed**
   - Verify "Post a Job" CTA card displays at top
   - Tap "Post a Job" card
   - **Expected**: Transition to Post Job Wizard with slide-left animation

2. **Post Job Wizard - Step 1: Category**
   - Verify stepper displays: Category → Describe → Photos → Budget → Timing & Location
   - Verify "Category" step is active (step 1 of 5)
   - Verify category tiles display:
     - Roofing (with icon)
     - Plumbing (with icon)
     - Electrical (with icon)
     - HVAC (with icon)
     - Landscaping (with icon)
     - General Handyman (with icon)
   - Tap "Roofing" category tile
   - **Expected**: Tile shows selected state (checkmark, highlighted)
   - **Expected**: "Next" button becomes enabled
   - Tap "Next" button
   - **Expected**: Transition to Step 2 (Describe) with slide animation

3. **Post Job Wizard - Step 2: Describe**
   - Verify stepper shows "Describe" as active (step 2 of 5)
   - Verify textarea displays with placeholder "Describe your project..."
   - Type: "Need roof repair for leak above master bedroom. Water stain visible on ceiling."
   - **Expected**: Character count updates (e.g., "78 characters")
   - **Expected**: "Next" button becomes enabled
   - Tap "Next" button
   - **Expected**: Transition to Step 3 (Photos) with slide animation

4. **Post Job Wizard - Step 3: Photos**
   - Verify stepper shows "Photos" as active (step 3 of 5)
   - Verify "Add Photos" button displays
   - Verify "Skip" button displays
   - Tap "Add Photos" button
   - **Expected**: File picker opens (or camera on mobile)
   - Select 2 photos of water stain
   - **Expected**: Photo thumbnails display in grid
   - **Expected**: Each photo has "Remove" (X) button
   - **Expected**: "Next" button becomes enabled
   - Tap "Next" button
   - **Expected**: Transition to Step 4 (Budget) with slide animation

5. **Post Job Wizard - Step 4: Budget**
   - Verify stepper shows "Budget" as active (step 4 of 5)
   - Verify budget slider displays with range $50 - $10,000
   - Verify current value displays (default: $500)
   - Drag slider to $1,500
   - **Expected**: Value updates to "$1,500"
   - **Expected**: "Next" button becomes enabled
   - Tap "Next" button
   - **Expected**: Transition to Step 5 (Timing & Location) with slide animation

6. **Post Job Wizard - Step 5: Timing & Location**
   - Verify stepper shows "Timing & Location" as active (step 5 of 5)
   - Verify timeframe picker displays with options:
     - "ASAP"
     - "Within 1 week"
     - "Within 1 month"
     - "Flexible"
   - Select "Within 1 week"
   - **Expected**: Option shows selected state
   - Verify location field displays with current location
   - **Expected**: Location autocompleted from permission grant
   - Verify "Submit Job" button displays (enabled)
   - Tap "Submit Job" button
   - **Expected**: Loading state displays (spinner + "Finding matches...")
   - **Expected**: After 2-3 seconds, transition to Match Results with fade animation

7. **Match Results Screen**
   - Verify screen title: "8 Contractors Match Your Job"
   - Verify contractor cards display in list:
     - Contractor name
     - Confidence % (e.g., "95% Match")
     - Distance in miles (e.g., "2.3 mi")
     - Verification badge (if verified)
     - Service tags (e.g., "Roofing", "Emergency Service")
     - "Message" button
     - "Shortlist" toggle
   - Verify cards sorted by confidence (highest first)
   - Tap first contractor card
   - **Expected**: Transition to Contractor Profile with slide animation

8. **Contractor Profile Screen**
   - Verify profile displays with all details
   - Verify "Message About This Job" CTA displays at top
   - Tap "Message About This Job" button
   - **Expected**: Transition to Messaging with pre-filled context

9. **Messaging Screen**
   - Verify chat header shows contractor name + job reference
   - Verify message input pre-filled: "Hi, I'm interested in getting a quote for my roof repair job."
   - Verify job details card displays above input:
     - "Roof repair for leak above master bedroom"
     - "Budget: $1,500"
     - "Timeframe: Within 1 week"
   - Tap send button
   - **Expected**: Message sent with job context

**State Validation**:
- Job post saved to "My Jobs" section in Home Feed
- Match results accessible from "My Jobs" → tap job → view matches
- Shortlisted contractors saved to "Shortlist" section
- Message thread includes job reference for context

**Performance Validation**:
- Each wizard step transition: < 200ms
- Photo upload processing: < 1 second per photo
- Job submission to match results: < 3 seconds
- Match Results → Profile transition: < 300ms
- **Total flow time**: < 3 minutes (excluding user input time)

---

### Scenario 2.2: Edge Case - Missing Required Fields
**Priority**: P1 (High)
**Screens**: Post Job Wizard (validation)

**Test Steps**:
1. Start Post Job Wizard
2. On Category step, do NOT select a category
3. Tap "Next" button
4. **Expected**: Error message displays: "Please select a category"
5. **Expected**: "Next" button remains disabled
6. Select a category
7. On Describe step, leave textarea empty
8. Tap "Next" button
9. **Expected**: Error message: "Please describe your project (minimum 20 characters)"

**Acceptance Criteria**:
- ✅ All required fields validated before proceeding
- ✅ Clear error messages for each field
- ✅ "Next" button disabled until validation passes
- ✅ Minimum character count enforced (20 chars for description)

---

### Scenario 2.3: Error Case - No Matches Found
**Priority**: P1 (High)
**Screens**: Post Job Wizard → Match Results (empty state)

**Test Steps**:
1. Complete job posting with very specific/rare criteria
2. Submit job
3. **Expected**: Loading state displays
4. **Expected**: After matching algorithm runs, empty state displays:
   - "No matches found for your job"
   - "We'll notify you when contractors join your area"
   - "Expand Search" button (increases radius)
   - "Edit Job" button
5. Tap "Expand Search" button
6. **Expected**: Re-run matching with larger radius (10 miles → 25 miles)

**Acceptance Criteria**:
- ✅ Empty state messaging is helpful and actionable
- ✅ "Expand Search" option available
- ✅ "Edit Job" returns to wizard with data preserved
- ✅ User receives notification when new matches available

---

## Flow 3: Lead Discovery Flow (Contractor)

### Scenario 3.1: Happy Path - Unlock Lead and Message Homeowner
**Priority**: P0 (Critical)
**Screens**: Home Feed → Match Results → Lead Preview → Paywall Checkout → Messaging

**Test Steps**:
1. **Home Feed (Contractor View)**
   - Verify "Nearby Jobs" section displays
   - Verify job cards show:
     - Job category icon
     - Blurred job title (e.g., "Roof ••••••")
     - Distance range (e.g., "3-5 miles")
     - Posted time (e.g., "2 hours ago")
     - Budget range (blurred: "$•,•••")
   - Tap first job card
   - **Expected**: Transition to Lead Preview screen

2. **Lead Preview Screen**
   - Verify preview card displays:
     - Category badge (e.g., "Roofing")
     - Partial job description (first 100 characters visible, rest blurred)
     - "3-5 miles away" distance indicator
     - Posted time
     - Blurred contact information
     - Anonymized map with circle (no exact location)
   - Verify pricing card displays:
     - "Unlock this lead for $12"
     - "Or subscribe for unlimited access - $49/month"
   - Verify action buttons:
     - "Unlock Lead" (primary button, $12 price tag)
     - "Pass" (secondary button)
     - "Subscribe" (tertiary button)
   - Tap "Unlock Lead" button
   - **Expected**: Transition to Paywall Checkout screen

3. **Paywall Checkout Screen**
   - Verify two tabs display:
     - "Per-lead" (active)
     - "Subscription"
   - Verify "Per-lead" tab shows:
     - "Unlock This Lead - $12"
     - Job summary (category, distance)
     - "No commitment, pay once"
     - Payment buttons: Apple Pay, Google Pay, Card
   - Tap "Apple Pay" button
   - **Expected**: Apple Pay sheet displays
   - Complete payment (test mode: auto-approve)
   - **Expected**: Success confirmation displays
   - **Expected**: "View Lead" button displays
   - Tap "View Lead" button
   - **Expected**: Transition to Messaging screen with unlocked job context

4. **Messaging Screen (with Job Context)**
   - Verify chat header shows homeowner name
   - Verify job details card displays (now fully visible):
     - Full job description: "Need roof repair for leak above master bedroom..."
     - Photos (2 images of water stain)
     - Budget: $1,500
     - Timeframe: Within 1 week
     - Exact location (address or map)
   - Verify homeowner contact info displays:
     - Phone number (tap to call)
     - Email (tap to email)
   - Verify quick-reply chips:
     - "I can help with this"
     - "When works best for an estimate?"
   - Tap "I can help with this" chip
   - **Expected**: Message pre-filled with text
   - Tap send button
   - **Expected**: Message sent to homeowner

**State Validation**:
- Unlocked lead saved to "My Leads" section
- Payment receipt accessible from profile/settings
- Message thread accessible from "My Leads" → Messages
- Job marked as "Contacted" in lead history

**Performance Validation**:
- Lead Preview load time: < 500ms
- Paywall Checkout load time: < 300ms
- Payment processing: < 2 seconds
- Lead unlock and data reveal: < 1 second
- **Total flow time**: < 2 minutes

---

### Scenario 3.2: Alternative Path - Subscribe Instead of Per-Lead
**Priority**: P0 (Critical)
**Screens**: Lead Preview → Paywall Checkout (Subscription tab)

**Test Steps**:
1. From Lead Preview, tap "Subscribe" button
2. **Expected**: Checkout screen opens with "Subscription" tab active
3. Verify subscription tab shows:
   - "Unlimited Access - $49/month"
   - "Unlock unlimited leads"
   - "No per-lead fees"
   - "Cancel anytime"
   - "First month free for new subscribers" (promotional)
   - Payment buttons
4. Complete subscription payment
5. **Expected**: Success confirmation with subscription details
6. **Expected**: Return to Lead Preview
7. **Expected**: "Unlock" button now shows "View Lead" (free with subscription)
8. Tap "View Lead" button
9. **Expected**: Lead unlocks without additional charge

**Acceptance Criteria**:
- ✅ Subscription unlocks all current and future leads
- ✅ No per-lead charges for subscribers
- ✅ Subscription status persists across app reload
- ✅ Subscription details accessible in profile/settings

---

### Scenario 3.3: Error Case - Payment Failure
**Priority**: P1 (High)
**Screens**: Paywall Checkout (error state)

**Test Steps**:
1. Attempt payment with invalid/declined card
2. **Expected**: Payment sheet shows decline error
3. **Expected**: Return to Checkout screen with error message:
   - "Payment declined. Please try another payment method."
4. Verify error styling (red border, error icon)
5. Tap "Try Again" button
6. **Expected**: Payment sheet re-opens

**Acceptance Criteria**:
- ✅ Payment errors handled gracefully
- ✅ Clear error messaging
- ✅ User can retry without losing progress
- ✅ Receipt generated only on successful payment

---

## Flow 4: Contractor Browse Flow

### Scenario 4.1: Happy Path - Browse and Message Contractor
**Priority**: P0 (Critical)
**Screens**: Home Feed → Match Results → Contractor Profile → Messaging

**Test Steps**:
1. **Home Feed**
   - Verify "Nearby Contractors" section displays
   - Verify category filter chips display:
     - "All" (default active)
     - "Roofing"
     - "Plumbing"
     - "Electrical"
     - "HVAC"
     - "Landscaping"
   - Tap "Roofing" filter chip
   - **Expected**: Chip shows active state
   - **Expected**: Contractor list filters to show only roofing contractors
   - Tap "View All Roofing Contractors" link
   - **Expected**: Transition to Match Results screen

2. **Match Results Screen (Browse Mode)**
   - Verify screen title: "42 Roofing Contractors Nearby"
   - Verify contractor cards display with:
     - Contractor logo/photo
     - Business name
     - Star rating (e.g., "4.8 ★★★★★")
     - Number of reviews (e.g., "127 reviews")
     - Distance (e.g., "1.2 mi")
     - Service tags
     - "Verified" badge
   - Verify sort dropdown displays with options:
     - "Closest" (default)
     - "Highest Rated"
     - "Most Reviews"
   - Tap first contractor card
   - **Expected**: Transition to Contractor Profile

3. **Contractor Profile Screen**
   - (Same validations as Flow 1, Scenario 1.1, Step 6)
   - Tap "Message" floating action button
   - **Expected**: Transition to Messaging screen

4. **Messaging Screen**
   - (Similar to Flow 1, Scenario 1.1, Step 7)
   - Verify no job context (since user didn't post a job)
   - Type message: "Hi, do you offer free estimates for roof inspections?"
   - Tap send
   - **Expected**: Message sent

**State Validation**:
- Filter selection persists when returning to Match Results
- Browsed contractor saved to "Recently Viewed" section
- Message thread accessible from Home Feed messaging

---

## Flow 5: Direct Messaging Flow

### Scenario 5.1: Message with Job Context
**Priority**: P0 (Critical)
**Screens**: (Any) → Messaging → Contractor Profile

**Test Steps**:
1. Navigate to Messaging from any screen with job context
2. Verify job details card displays above messages
3. Verify messages reference job ("About: Roof Repair")
4. Tap contractor name in header
5. **Expected**: Transition to Contractor Profile
6. Tap back button
7. **Expected**: Return to Messaging (messages preserved)

---

## Flow 6: Saved Contractors Flow

### Scenario 6.1: View Saved Contractor
**Priority**: P1 (High)
**Screens**: Home Feed → My Captures → Contractor Profile

**Test Steps**:
1. **Home Feed**
   - Scroll to "My Captures" section
   - Verify captured contractors display in horizontal scroll
   - Verify each card shows:
     - Contractor name
     - Date captured (e.g., "Captured 2 days ago")
     - Small logo thumbnail
   - Tap first contractor card
   - **Expected**: Transition to Contractor Profile

2. **Contractor Profile**
   - Verify all contractor data displays (from original capture)
   - Verify "Captured on [date]" badge displays
   - All functionality same as Flow 1

---

## Flow 7: Permission Request Flow

### Scenario 7.1: Grant Permissions on First Launch
**Priority**: P0 (Critical)
**Screens**: Splash → Permissions

**Test Steps**:
- (Covered in Flow 1, Scenario 1.1, Steps 1-2)

---

### Scenario 7.2: Deny Permissions, Then Grant Later
**Priority**: P1 (High)
**Screens**: Permissions (denied state) → Settings → Re-request

**Test Steps**:
1. On Permissions screen, tap "Deny" on camera permission
2. **Expected**: Permission card shows "Denied" state
3. **Expected**: Warning message: "Camera access required for contractor discovery"
4. **Expected**: "Continue" button disabled
5. Tap "Change in Settings" link
6. **Expected**: Browser settings page opens (or instruction overlay)
7. Grant camera permission in browser settings
8. Return to app
9. **Expected**: Permission card updates to "Granted" state
10. **Expected**: "Continue" button becomes enabled

**Acceptance Criteria**:
- ✅ App gracefully handles denied permissions
- ✅ Clear instructions for re-granting in settings
- ✅ Permission status updates reactively

---

## Flow 8: Subscription Flow

### Scenario 8.1: Subscribe from Any Screen
**Priority**: P1 (High)
**Screens**: (Any) → Paywall Checkout → (Previous screen)

**Test Steps**:
- (Covered in Flow 3, Scenario 3.2)

---

## State Persistence Testing

### Test Case: App Reload
**Priority**: P0 (Critical)

**Test Steps**:
1. Complete Flow 1 up to Contractor Profile
2. Reload browser page (Ctrl+R or Cmd+R)
3. **Expected**: App reloads to Home Feed
4. **Expected**: Camera permission still granted
5. **Expected**: Location permission still granted
6. **Expected**: Captured contractor appears in "My Captures"
7. **Expected**: Service worker loads app shell from cache (offline-capable)

**Acceptance Criteria**:
- ✅ Permissions persist (localStorage + browser permissions)
- ✅ Captured data saved (localStorage or IndexedDB)
- ✅ User session maintained
- ✅ App functional offline for cached screens

---

### Test Case: Deep Linking
**Priority**: P1 (High)

**Test Steps**:
1. Open app with deep link: `contractormatch.app/contractor/ABC123`
2. **Expected**: App loads directly to Contractor Profile (ID: ABC123)
3. **Expected**: If not logged in, redirect to Splash → return to profile after login
4. Open link: `contractormatch.app/job/XYZ789`
5. **Expected**: App loads to Match Results for job XYZ789

**Acceptance Criteria**:
- ✅ Deep links resolve to correct screens
- ✅ Authentication state checked before restricted screens
- ✅ Redirect back to deep link target after auth

---

## Performance Testing

### Performance Benchmarks (Per Flow)

| Flow | Screen Count | Target Time | Max Time |
|------|--------------|-------------|----------|
| Flow 1: Contractor Discovery | 7 screens | 25s | 35s |
| Flow 2: Job Posting | 5 screens | 2min | 3min |
| Flow 3: Lead Discovery | 4 screens | 1.5min | 2min |
| Flow 4: Browse Contractors | 4 screens | 1min | 90s |
| Flow 5: Messaging | 2 screens | 20s | 30s |

**Test Method**: Automated Puppeteer/Playwright scripts with timestamps at each transition.

---

## Error Handling & Edge Cases

### Global Error Scenarios

**Scenario: Network Timeout During Transition**
- **Test**: Disconnect network during screen transition
- **Expected**: Loading state continues for 10 seconds, then timeout error
- **Expected**: Error message: "Connection lost. Please check your network."
- **Expected**: "Retry" button to re-attempt transition
- **Expected**: "Go Offline" button to use cached data

**Scenario: Service Worker Update During Flow**
- **Test**: Deploy new service worker while user is mid-flow
- **Expected**: Update notification appears (non-blocking)
- **Expected**: User can continue current flow
- **Expected**: Update applies on next app reload

**Scenario: Session Expiration During Flow**
- **Test**: Let session expire (30-minute timeout) during job posting
- **Expected**: On next action (e.g., "Submit Job"), show re-auth prompt
- **Expected**: After re-auth, return to flow with data preserved

---

## Accessibility Testing (Per Flow)

### WCAG 2.1 AA Compliance Checklist

**For Each Screen in Each Flow**:
- [ ] Screen reader announces screen name on navigation
- [ ] All interactive elements keyboard-accessible (Tab navigation)
- [ ] Focus indicator visible on all focusable elements
- [ ] Tab order follows logical flow (top → bottom, left → right)
- [ ] All buttons have descriptive ARIA labels
- [ ] Form fields have associated labels
- [ ] Error messages announced by screen reader
- [ ] Images have alt text (decorative images: alt="")
- [ ] Color contrast ≥ 4.5:1 for text, ≥ 3:1 for UI elements
- [ ] Touch targets ≥ 44x44px
- [ ] No flashing content (seizure risk)
- [ ] Heading hierarchy logical (h1 → h2 → h3)

**Screen Reader Testing**:
- [ ] VoiceOver (iOS Safari)
- [ ] TalkBack (Android Chrome)
- [ ] NVDA (Windows Firefox)
- [ ] JAWS (Windows Chrome)

---

## Browser/Device Testing Matrix

### Browsers
- [ ] iOS Safari 14+
- [ ] iOS Safari 15+
- [ ] iOS Safari 16+
- [ ] Android Chrome 90+
- [ ] Android Chrome 100+
- [ ] Android Chrome Latest
- [ ] Desktop Chrome Latest
- [ ] Desktop Firefox Latest
- [ ] Desktop Safari Latest
- [ ] Desktop Edge Latest

### Devices
- [ ] iPhone SE (375px width)
- [ ] iPhone 12/13 Pro (390px)
- [ ] iPhone 14 Pro Max (430px)
- [ ] iPad Mini (768px)
- [ ] iPad Pro 11" (834px)
- [ ] iPad Pro 12.9" (1024px)
- [ ] Desktop 1280px
- [ ] Desktop 1920px
- [ ] Desktop 2560px (4K)

### Orientations
- [ ] Portrait (mobile/tablet)
- [ ] Landscape (mobile/tablet)

### Network Conditions
- [ ] WiFi (Fast)
- [ ] 4G LTE
- [ ] 3G
- [ ] Slow 3G
- [ ] Offline

---

## Automated Test Coverage

### Unit Tests (Jest + Testing Library)
- Component rendering
- User interaction handlers
- State management logic
- Utility functions
- Form validation

### Integration Tests (Playwright/Cypress)
- All 8 flows (45+ scenarios)
- Navigation between screens
- State persistence
- Error handling
- Offline functionality

### Visual Regression Tests (Percy/BackstopJS)
- Screenshot comparison for all screens
- Responsive layout validation
- Dark mode (if applicable)

### Performance Tests (Lighthouse CI)
- Core Web Vitals per screen
- Bundle size monitoring
- Performance budgets enforcement

---

## Test Data Requirements

### Mock Data Sets

**Contractors**:
- 50+ contractor profiles with varied data:
  - Different service categories
  - Range of distances (0.5 mi - 25 mi)
  - Various star ratings (3.0 - 5.0)
  - Mix of verified/unverified status
  - Different logo sizes and formats

**Jobs**:
- 30+ job postings:
  - All categories covered
  - Range of budgets ($50 - $10,000)
  - Different timeframes
  - Various description lengths
  - Mix with/without photos

**Images**:
- Test contractor truck photos (varying quality, lighting, angles)
- Test job photos (damage, projects, scenarios)

**Users**:
- Test homeowner account (with saved contractors, job history)
- Test contractor account (with subscription, unlocked leads)
- Fresh account (no data, for onboarding flows)

---

## Success Criteria

**Flow Completion Rates**:
- ✅ Flow 1 (Contractor Discovery): ≥ 95% success rate
- ✅ Flow 2 (Job Posting): ≥ 90% success rate
- ✅ Flow 3 (Lead Discovery): ≥ 95% success rate
- ✅ Flow 4 (Browse): ≥ 98% success rate

**Performance Targets**:
- ✅ All screen transitions: < 300ms
- ✅ API responses: < 1 second
- ✅ Complete flow times meet benchmarks

**Accessibility**:
- ✅ 100% WCAG 2.1 AA compliance
- ✅ Zero critical screen reader issues

**Cross-Browser**:
- ✅ Zero critical bugs on target browsers/devices
- ✅ Visual parity across browsers (±5px acceptable)

**Error Handling**:
- ✅ All error scenarios tested and handled gracefully
- ✅ No data loss during errors or interruptions

---

## Test Execution Plan

### Phase 1: Manual Exploratory (Week 1)
- Execute all scenarios manually on target devices
- Document bugs and edge cases
- Validate acceptance criteria

### Phase 2: Automated Test Implementation (Week 2)
- Write Playwright tests for all flows
- Implement visual regression suite
- Set up Lighthouse CI

### Phase 3: Regression Testing (Week 3)
- Run full test suite on all browsers/devices
- Performance testing across network conditions
- Accessibility audit with screen readers

### Phase 4: Sign-off (Week 3-4)
- Address all P0/P1 bugs
- Validate fixes with regression suite
- Final stakeholder review

---

## Bug Reporting Template

```markdown
**Bug ID**: BUG-001
**Priority**: P0 / P1 / P2 / P3
**Flow**: Flow 1: Contractor Discovery
**Scenario**: Scenario 1.1, Step 4
**Screen**: Scanning
**Browser/Device**: iOS Safari 16, iPhone 14 Pro

**Steps to Reproduce**:
1. Complete camera capture
2. Observe scanning screen
3. Wait for OCR step

**Expected Result**:
OCR completes within 3 seconds

**Actual Result**:
OCR hangs indefinitely, never completes

**Evidence**:
- Screenshot: [attached]
- Video: [attached]
- Console logs: [attached]

**Workaround** (if any):
Refresh page and retry

**Notes**:
Only occurs on iOS Safari, not Chrome
```

---

## Appendix: Test Script Examples

### Example: Flow 1 Automated Test (Playwright)

```javascript
// tests/integration/flow1-contractor-discovery.spec.js
const { test, expect } = require('@playwright/test');

test.describe('Flow 1: Contractor Discovery', () => {
  test('Scenario 1.1: Happy Path - Complete Discovery Flow', async ({ page, context }) => {
    // Grant permissions before test
    await context.grantPermissions(['camera', 'geolocation']);

    // 1. Splash Screen
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Snap. Discover. Connect.');
    await page.click('button:has-text("Get Started")');

    // 2. Permissions Screen
    await expect(page).toHaveURL('/permissions');
    await expect(page.locator('.permission-card').first()).toBeVisible();

    // Camera permission
    await page.click('.permission-card:has-text("Camera") button:has-text("Allow")');
    await expect(page.locator('.permission-card:has-text("Camera") .checkmark')).toBeVisible();

    // Location permission
    await page.click('.permission-card:has-text("Location") button:has-text("Allow")');
    await expect(page.locator('.permission-card:has-text("Location") .checkmark')).toBeVisible();

    await page.click('button:has-text("Continue")');

    // 3. Camera Capture Screen
    await expect(page).toHaveURL('/camera-capture');
    await expect(page.locator('.viewfinder')).toBeVisible();

    // Simulate auto-capture
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('auto-capture', {
        detail: { imageData: 'data:image/png;base64,...' }
      }));
    });

    // 4. Scanning Screen
    await expect(page).toHaveURL('/scanning');
    await expect(page.locator('.progress-steps')).toBeVisible();

    // Wait for all steps to complete
    await page.waitForSelector('.step:has-text("OCR").completed');
    await page.waitForSelector('.step:has-text("Enrich").completed');
    await page.waitForSelector('.step:has-text("Match").completed');

    // 5. Parse Review Screen
    await expect(page).toHaveURL('/parse-review');
    await expect(page.locator('.field-list')).toBeVisible();

    const companyField = page.locator('.field:has-text("Company")');
    await expect(companyField.locator('.confidence-chip')).toBeVisible();

    await page.click('button:has-text("Save")');

    // 6. Contractor Profile Screen
    await expect(page).toHaveURL(/\/contractor\/\w+/);
    await expect(page.locator('.profile-header')).toBeVisible();
    await expect(page.locator('.badge:has-text("Verified")')).toBeVisible();

    await page.click('.btn-message');

    // 7. Messaging Screen
    await expect(page).toHaveURL(/\/messaging\/\w+/);
    await expect(page.locator('.message-input')).toBeVisible();

    await page.fill('.message-input', 'Hi, interested in getting a quote');
    await page.click('.btn-send');

    await expect(page.locator('.message-bubble').last()).toContainText('Hi, interested in getting a quote');

    // Validate state persistence
    await page.reload();
    await expect(page.locator('.message-bubble').last()).toContainText('Hi, interested in getting a quote');
  });

  test('Scenario 1.2: Edge Case - Low Confidence OCR', async ({ page, context }) => {
    await context.grantPermissions(['camera', 'geolocation']);
    await page.goto('/camera-capture');

    // Simulate capture with poor quality image
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('auto-capture', {
        detail: { imageData: 'data:image/png;base64,...', quality: 'low' }
      }));
    });

    await page.waitForURL('/parse-review');

    // Check for low-confidence highlighting
    const lowConfidenceFields = page.locator('.field.low-confidence');
    await expect(lowConfidenceFields).toHaveCount(3); // Expect 3 fields with low confidence

    // Edit a field
    await page.click('.field:has-text("Phone") .edit-icon');
    await page.fill('.field:has-text("Phone") input', '555-123-4567');
    await page.click('.field:has-text("Phone") .save-icon');

    await expect(page.locator('.field:has-text("Phone") .confidence-chip')).toContainText('User Edited');

    await page.click('button:has-text("Save")');
    await expect(page).toHaveURL(/\/contractor\/\w+/);
  });

  test('Scenario 1.3: Error Case - OCR Failure', async ({ page, context }) => {
    await context.grantPermissions(['camera', 'geolocation']);
    await page.goto('/camera-capture');

    // Simulate unreadable image
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('auto-capture', {
        detail: { imageData: 'data:image/png;base64,...', readable: false }
      }));
    });

    await page.waitForURL('/scanning');

    // Wait for error state (5 second timeout)
    await page.waitForSelector('.error-state', { timeout: 6000 });
    await expect(page.locator('.error-message')).toContainText("Couldn't read text from image");

    await expect(page.locator('button:has-text("Retry")')).toBeVisible();
    await expect(page.locator('button:has-text("Manual Entry")')).toBeVisible();

    await page.click('button:has-text("Retry")');
    await expect(page).toHaveURL('/camera-capture');
  });

  test('Scenario 1.4: Navigation - Back Button Behavior', async ({ page, context }) => {
    await context.grantPermissions(['camera', 'geolocation']);

    // Navigate through flow to Parse Review
    await page.goto('/');
    await page.click('button:has-text("Get Started")');
    // ... (abbreviated for brevity)
    await page.waitForURL('/parse-review');

    // Test back navigation
    await page.goBack();
    await expect(page).toHaveURL('/scanning');

    await page.goBack();
    await expect(page).toHaveURL('/camera-capture');

    await page.goBack();
    await expect(page).toHaveURL('/permissions');

    await page.goBack();
    await expect(page).toHaveURL('/');

    // Navigate forward again
    await page.goForward(); // /permissions
    await page.goForward(); // /camera-capture
    await page.goForward(); // /scanning
    await page.goForward(); // /parse-review

    // Verify data preserved
    await expect(page.locator('.field-list')).toBeVisible();
    const companyField = page.locator('.field:has-text("Company")');
    await expect(companyField.locator('input')).toHaveValue('ABC Roofing Co.');
  });
});
```

---

## End of Integration Test Plan

**Next Steps**:
1. Review and approve test plan
2. Set up test environment and data
3. Execute Phase 1: Manual Exploratory Testing
4. Implement automated test suite (Playwright)
5. Run full regression across browsers/devices
6. Document and fix all P0/P1 bugs
7. Final sign-off before production deployment
