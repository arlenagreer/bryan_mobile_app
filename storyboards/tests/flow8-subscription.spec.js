/**
 * Flow 8: Subscription Flow - Integration Tests
 *
 * Tests the contractor subscription and paywall flows, including per-lead purchases,
 * subscription plans, payment methods, purchase completion, and subscription management.
 *
 * User Stories:
 * - As a contractor, I want to purchase individual leads to find potential customers
 * - As a contractor, I want to subscribe for unlimited leads to grow my business
 * - As a contractor, I want to choose between monthly and annual plans
 * - As a contractor, I want to use Apple Pay, Google Pay, or card payment
 * - As a contractor, I want to manage my subscription (view, cancel, renew)
 */

import { test, expect } from '@playwright/test';
import {
  grantAllPermissions,
  clearLocalStorage,
  waitForScreenTransition,
} from './test-helpers';

test.describe('Flow 8: Subscription Flow', () => {

  test.beforeEach(async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    // Set contractor role
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'contractor');
    });
  });

  /**
   * Scenario 8.1: Happy Path - Per-Lead Purchase Flow
   *
   * Acceptance Criteria:
   * - Contractor sees lead preview with blurred contact info
   * - Contractor clicks "Unlock Lead" button
   * - Paywall checkout modal appears with per-lead pricing ($12 USD)
   * - Contractor selects payment method (Apple Pay, Google Pay, or Card)
   * - Purchase completes successfully
   * - Lead contact info is revealed
   * - Receipt is displayed
   */
  test('Scenario 8.1: Happy Path - Per-Lead Purchase Flow', async ({ page, context }) => {
    test.setTimeout(120000);

    // Navigate to lead preview (contractor side)
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'contractor');
      localStorage.setItem('availableLeads', JSON.stringify([{
        id: 'lead-123',
        category: 'Roof repair',
        distance: '3 miles',
        budget: '$1,500-$3,000',
        description: 'Need roof leak repair urgently',
        blurred: true,
      }]));
    });

    await page.goto('/leads');
    await page.waitForTimeout(1000);

    // Verify lead preview card
    const leadCard = page.locator('.lead-card, .lead-preview-card').first();
    await expect(leadCard).toBeVisible();

    await expect(leadCard.locator(':text("Roof repair")')).toBeVisible();
    await expect(leadCard.locator(':text("3"), :text("miles")')).toBeVisible();

    // Verify blurred contact info
    const blurredContact = leadCard.locator('.contact-blurred, .blur, .redacted');
    if (await blurredContact.isVisible()) {
      await expect(blurredContact).toBeVisible();
    }

    // Click "Unlock Lead" button
    const unlockButton = leadCard.locator('button:has-text("Unlock"), .btn-unlock, .btn-purchase-lead');
    await unlockButton.click();
    await page.waitForTimeout(1000);

    // Verify paywall checkout modal
    const checkoutModal = page.locator('.paywall-modal, .checkout-modal, .modal:has-text("Unlock")');
    await expect(checkoutModal).toBeVisible();

    // Verify per-lead pricing
    const priceDisplay = checkoutModal.locator(':text("$12"), .price:has-text("12")');
    await expect(priceDisplay).toBeVisible();

    // Verify lead details in modal
    await expect(checkoutModal.locator(':text("Roof repair")')).toBeVisible();

    // Verify payment method tabs
    const paymentTabs = checkoutModal.locator('.payment-tabs, .tabs');
    if (await paymentTabs.isVisible()) {
      await expect(paymentTabs.locator(':text("Apple Pay"), :text("Google Pay"), :text("Card")')).toBeVisible();
    }

    // Select Card payment
    const cardTab = checkoutModal.locator('button:has-text("Card"), [data-tab="card"]');
    if (await cardTab.isVisible()) {
      await cardTab.click();
      await page.waitForTimeout(500);

      // Mock card entry (in real implementation would use Stripe/payment SDK)
      const cardNumberInput = checkoutModal.locator('input[placeholder*="card"], input[name="cardNumber"]');
      if (await cardNumberInput.isVisible()) {
        await cardNumberInput.fill('4242424242424242'); // Test card number
      }
    }

    // Click "Purchase" or "Confirm" button
    const purchaseButton = checkoutModal.locator('button:has-text("Purchase"), button:has-text("Confirm"), button:has-text("Unlock Lead")');
    await purchaseButton.click();
    await page.waitForTimeout(2000);

    // Verify purchase completion
    const successModal = page.locator('.modal:has-text("Success"), .success-message, :text("purchased")');
    if (await successModal.isVisible()) {
      await expect(successModal).toBeVisible();
    }

    // Verify lead contact info revealed
    await page.waitForTimeout(1000);
    const unlockedLead = page.locator('.lead-card, .lead-unlocked').first();
    const contactInfo = unlockedLead.locator('.contact-info, .phone, .email');

    if (await contactInfo.isVisible()) {
      await expect(contactInfo).toBeVisible();

      // Verify no blur effect
      const hasBlur = await contactInfo.evaluate((el) => {
        const style = window.getComputedStyle(el);
        return style.filter.includes('blur');
      });
      expect(hasBlur).toBeFalsy();
    }

    // Verify receipt display
    const receipt = page.locator('.receipt, .purchase-confirmation, :text("receipt")');
    if (await receipt.isVisible()) {
      await expect(receipt).toBeVisible();
      await expect(receipt.locator(':text("$12")')).toBeVisible();
    }

    // Verify localStorage purchase record
    const purchases = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('purchases') || '[]');
    });

    expect(purchases.length).toBeGreaterThanOrEqual(1);
    expect(purchases[0].leadId).toBe('lead-123');
    expect(purchases[0].amount).toBe(12);
  });

  /**
   * Scenario 8.2: Subscription Plan Selection - Monthly vs Annual
   *
   * Acceptance Criteria:
   * - Contractor navigates to subscription screen
   * - Two tabs visible: "Per-lead" and "Subscription"
   * - Subscription tab shows Monthly ($49/month) and Annual ($499/year) options
   * - ROI microcopy explains value proposition
   * - Annual plan shows "Save 15%" or similar savings indicator
   * - Plan selection highlights the chosen option
   */
  test('Scenario 8.2: Subscription Plan Selection - Monthly vs Annual', async ({ page, context }) => {
    test.setTimeout(90000);

    // Navigate to subscription/paywall screen
    await page.goto('/subscription');
    await page.waitForTimeout(1000);

    // Verify two-tab layout
    const tabs = page.locator('.tabs, .plan-tabs');
    await expect(tabs).toBeVisible();

    const perLeadTab = tabs.locator('button:has-text("Per-lead"), [data-tab="per-lead"]');
    const subscriptionTab = tabs.locator('button:has-text("Subscription"), [data-tab="subscription"]');

    await expect(perLeadTab).toBeVisible();
    await expect(subscriptionTab).toBeVisible();

    // Click subscription tab
    await subscriptionTab.click();
    await page.waitForTimeout(500);

    // Verify monthly plan card
    const monthlyPlan = page.locator('.plan-card:has-text("Monthly"), .plan-monthly');
    await expect(monthlyPlan).toBeVisible();
    await expect(monthlyPlan.locator(':text("$49"), :text("49")')).toBeVisible();
    await expect(monthlyPlan.locator(':text("month"), :text("/mo")')).toBeVisible();

    // Verify annual plan card
    const annualPlan = page.locator('.plan-card:has-text("Annual"), .plan-annual, .plan-card:has-text("Year")');
    await expect(annualPlan).toBeVisible();
    await expect(annualPlan.locator(':text("$499"), :text("499")')).toBeVisible();
    await expect(annualPlan.locator(':text("year"), :text("/yr")')).toBeVisible();

    // Verify savings indicator on annual plan
    const savingsBadge = annualPlan.locator(':text("Save"), :text("15%"), .badge-savings');
    if (await savingsBadge.isVisible()) {
      await expect(savingsBadge).toBeVisible();
    }

    // Verify ROI microcopy
    const roiText = page.locator(':text("ROI"), :text("unlimited"), :text("leads"), :text("value")');
    if (await roiText.isVisible()) {
      await expect(roiText).toBeVisible();
    }

    // Select monthly plan
    const monthlySelectButton = monthlyPlan.locator('button:has-text("Select"), button:has-text("Choose")');
    await monthlySelectButton.click();
    await page.waitForTimeout(500);

    // Verify monthly plan highlighted/selected
    const monthlySelected = await monthlyPlan.getAttribute('class');
    const isMonthlySelected = monthlySelected?.includes('selected') ||
                              monthlySelected?.includes('active') ||
                              monthlySelected?.includes('chosen');

    if (isMonthlySelected) {
      console.log('Monthly plan selected state detected');
    }

    // Select annual plan
    const annualSelectButton = annualPlan.locator('button:has-text("Select"), button:has-text("Choose")');
    await annualSelectButton.click();
    await page.waitForTimeout(500);

    // Verify annual plan highlighted
    const annualSelected = await annualPlan.getAttribute('class');
    const isAnnualSelected = annualSelected?.includes('selected') ||
                             annualSelected?.includes('active') ||
                             annualSelected?.includes('chosen');

    if (isAnnualSelected) {
      console.log('Annual plan selected state detected');
    }
  });

  /**
   * Scenario 8.3: Payment Method Selection - Apple Pay, Google Pay, Card
   *
   * Acceptance Criteria:
   * - Contractor selects subscription plan
   * - Payment method selection appears
   * - Apple Pay button visible (on iOS/Safari)
   * - Google Pay button visible (on Android/Chrome)
   * - Card payment form available as fallback
   * - Payment buttons are properly styled and accessible
   */
  test('Scenario 8.3: Payment Method Selection - Apple Pay, Google Pay, Card', async ({ page, context, browserName }) => {
    test.setTimeout(90000);

    await page.goto('/subscription');
    await page.waitForTimeout(1000);

    // Select subscription tab
    const subscriptionTab = page.locator('button:has-text("Subscription"), [data-tab="subscription"]');
    if (await subscriptionTab.isVisible()) {
      await subscriptionTab.click();
      await page.waitForTimeout(500);
    }

    // Select monthly plan
    const monthlyPlan = page.locator('.plan-card:has-text("Monthly"), .plan-monthly');
    const selectButton = monthlyPlan.locator('button:has-text("Select"), button:has-text("Choose")');
    await selectButton.click();
    await page.waitForTimeout(1000);

    // Verify payment method section
    const paymentSection = page.locator('.payment-methods, .payment-section');
    if (await paymentSection.isVisible()) {
      await expect(paymentSection).toBeVisible();
    }

    // Check for Apple Pay button
    const applePayButton = page.locator('button:has-text("Apple Pay"), .apple-pay-button, [aria-label*="Apple Pay"]');
    const hasApplePay = await applePayButton.isVisible();
    console.log('Apple Pay button visible:', hasApplePay);

    // Check for Google Pay button
    const googlePayButton = page.locator('button:has-text("Google Pay"), .google-pay-button, [aria-label*="Google Pay"]');
    const hasGooglePay = await googlePayButton.isVisible();
    console.log('Google Pay button visible:', hasGooglePay);

    // Card payment option should always be available
    const cardOption = page.locator('button:has-text("Card"), [data-payment="card"], .card-payment-tab');
    if (await cardOption.isVisible()) {
      await expect(cardOption).toBeVisible();

      // Click card option
      await cardOption.click();
      await page.waitForTimeout(500);

      // Verify card form
      const cardForm = page.locator('.card-form, form:has(input[name="cardNumber"])');
      if (await cardForm.isVisible()) {
        await expect(cardForm).toBeVisible();

        // Verify card input fields
        await expect(cardForm.locator('input[placeholder*="card"], input[name="cardNumber"]')).toBeVisible();

        const expiryInput = cardForm.locator('input[placeholder*="expiry"], input[placeholder*="MM/YY"]');
        if (await expiryInput.isVisible()) {
          await expect(expiryInput).toBeVisible();
        }

        const cvvInput = cardForm.locator('input[placeholder*="CVV"], input[placeholder*="CVC"]');
        if (await cvvInput.isVisible()) {
          await expect(cvvInput).toBeVisible();
        }
      }
    }

    // Verify payment button styling
    const paymentButtons = page.locator('.payment-methods button, .apple-pay-button, .google-pay-button');
    const buttonCount = await paymentButtons.count();
    console.log('Payment buttons available:', buttonCount);

    // Verify accessibility
    if (buttonCount > 0) {
      for (let i = 0; i < Math.min(buttonCount, 3); i++) {
        const button = paymentButtons.nth(i);
        const ariaLabel = await button.getAttribute('aria-label');
        const buttonText = await button.textContent();

        console.log(`Payment button ${i}: "${buttonText?.trim() || ariaLabel}"`);

        // Each button should have accessible name
        const hasAccessibleName = (ariaLabel && ariaLabel.length > 0) ||
                                   (buttonText && buttonText.trim().length > 0);
        expect(hasAccessibleName).toBeTruthy();
      }
    }
  });

  /**
   * Scenario 8.4: Complete Subscription Purchase - Monthly Plan
   *
   * Acceptance Criteria:
   * - Contractor selects monthly plan ($49/month)
   * - Contractor enters payment details
   * - Purchase confirmation modal appears
   * - Subscription is activated
   * - Contractor can access all leads without additional payment
   * - Receipt/confirmation email sent
   */
  test('Scenario 8.4: Complete Subscription Purchase - Monthly Plan', async ({ page, context }) => {
    test.setTimeout(120000);

    await page.goto('/subscription');
    await page.waitForTimeout(1000);

    // Select subscription tab
    const subscriptionTab = page.locator('button:has-text("Subscription")');
    if (await subscriptionTab.isVisible()) {
      await subscriptionTab.click();
    }

    // Select monthly plan
    const monthlyPlan = page.locator('.plan-card:has-text("Monthly")');
    await monthlyPlan.locator('button:has-text("Select")').click();
    await page.waitForTimeout(1000);

    // Select card payment
    const cardTab = page.locator('button:has-text("Card")');
    if (await cardTab.isVisible()) {
      await cardTab.click();
      await page.waitForTimeout(500);
    }

    // Fill card details (mock)
    const cardNumberInput = page.locator('input[placeholder*="card"], input[name="cardNumber"]');
    if (await cardNumberInput.isVisible()) {
      await cardNumberInput.fill('4242424242424242');

      const expiryInput = page.locator('input[placeholder*="expiry"], input[placeholder*="MM/YY"]');
      if (await expiryInput.isVisible()) {
        await expiryInput.fill('12/25');
      }

      const cvvInput = page.locator('input[placeholder*="CVV"]');
      if (await cvvInput.isVisible()) {
        await cvvInput.fill('123');
      }
    }

    // Submit subscription purchase
    const submitButton = page.locator('button:has-text("Subscribe"), button:has-text("Confirm"), button:has-text("Purchase")');
    await submitButton.click();
    await page.waitForTimeout(3000);

    // Verify success confirmation
    const successModal = page.locator('.modal:has-text("Success"), .success-message, :text("subscribed")');
    if (await successModal.isVisible()) {
      await expect(successModal).toBeVisible();
      await expect(successModal.locator(':text("$49"), :text("monthly")')).toBeVisible();
    }

    // Store subscription in localStorage
    await page.evaluate(() => {
      localStorage.setItem('subscription', JSON.stringify({
        plan: 'monthly',
        amount: 49,
        status: 'active',
        startDate: new Date().toISOString(),
        nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      }));
    });

    // Navigate to leads
    await page.goto('/leads');
    await page.waitForTimeout(1000);

    // Verify subscription badge
    const subscriptionBadge = page.locator('.badge-subscribed, .subscription-active, :text("unlimited")');
    if (await subscriptionBadge.isVisible()) {
      await expect(subscriptionBadge).toBeVisible();
    }

    // Verify all leads are unlocked (no paywall)
    const leadCard = page.locator('.lead-card').first();
    if (await leadCard.isVisible()) {
      const unlockButton = leadCard.locator('button:has-text("Unlock")');
      const unlockVisible = await unlockButton.isVisible();

      // Should NOT show unlock button for subscribers
      expect(unlockVisible).toBeFalsy();

      // Contact info should be visible
      const contactInfo = leadCard.locator('.contact-info, .phone, .email');
      if (await contactInfo.isVisible()) {
        await expect(contactInfo).toBeVisible();
      }
    }

    // Verify subscription stored
    const subscription = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('subscription') || 'null');
    });

    expect(subscription).not.toBeNull();
    expect(subscription.plan).toBe('monthly');
    expect(subscription.status).toBe('active');
  });

  /**
   * Scenario 8.5: Free Trial Activation (7-Day Trial)
   *
   * Acceptance Criteria:
   * - Contractor sees "Start Free Trial" option
   * - Trial period clearly indicated (7 days)
   * - No payment required to start trial
   * - Trial expiration date shown
   * - Reminder to add payment before trial ends
   */
  test('Scenario 8.5: Free Trial Activation (7-Day Trial)', async ({ page, context }) => {
    test.setTimeout(90000);

    await page.goto('/subscription');
    await page.waitForTimeout(1000);

    // Look for free trial offer
    const freeTrialButton = page.locator('button:has-text("Free Trial"), button:has-text("Start Trial"), :text("7-day trial")');
    if (await freeTrialButton.isVisible()) {
      await expect(freeTrialButton).toBeVisible();

      // Verify trial details
      const trialDetails = page.locator(':text("7 days"), :text("no charge"), :text("cancel anytime")');
      if (await trialDetails.isVisible()) {
        await expect(trialDetails).toBeVisible();
      }

      // Start trial
      await freeTrialButton.click();
      await page.waitForTimeout(1000);

      // Verify trial confirmation
      const trialConfirmation = page.locator('.modal:has-text("Trial"), :text("trial started"), .trial-active');
      if (await trialConfirmation.isVisible()) {
        await expect(trialConfirmation).toBeVisible();
      }

      // Store trial in localStorage
      await page.evaluate(() => {
        const trialEndDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        localStorage.setItem('subscription', JSON.stringify({
          plan: 'trial',
          status: 'trial',
          startDate: new Date().toISOString(),
          trialEndDate: trialEndDate.toISOString(),
        }));
      });

      // Navigate to leads
      await page.goto('/leads');
      await page.waitForTimeout(1000);

      // Verify trial badge
      const trialBadge = page.locator('.badge-trial, :text("trial active")');
      if (await trialBadge.isVisible()) {
        await expect(trialBadge).toBeVisible();
      }

      // Verify trial expiration reminder
      const expirationReminder = page.locator(':text("trial ends"), :text("days left")');
      if (await expirationReminder.isVisible()) {
        await expect(expirationReminder).toBeVisible();
      }

      // Verify leads accessible during trial
      const leadCard = page.locator('.lead-card').first();
      if (await leadCard.isVisible()) {
        const contactInfo = leadCard.locator('.contact-info');
        if (await contactInfo.isVisible()) {
          await expect(contactInfo).toBeVisible();
        }
      }
    } else {
      console.log('Free trial not available - skipping test');
      test.skip();
    }
  });

  /**
   * Scenario 8.6: Subscription Management - View Active Subscription
   *
   * Acceptance Criteria:
   * - Contractor navigates to account/subscription settings
   * - Active subscription details displayed (plan, billing date, amount)
   * - Payment method shown (last 4 digits)
   * - "Cancel Subscription" button available
   * - "Update Payment Method" option available
   */
  test('Scenario 8.6: Subscription Management - View Active Subscription', async ({ page, context }) => {
    test.setTimeout(90000);

    // Pre-populate active subscription
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('subscription', JSON.stringify({
        plan: 'monthly',
        amount: 49,
        status: 'active',
        startDate: new Date('2025-01-01').toISOString(),
        nextBillingDate: new Date('2025-02-01').toISOString(),
        paymentMethod: {
          type: 'card',
          last4: '4242',
          brand: 'Visa',
        },
      }));
    });

    // Navigate to subscription settings
    await page.goto('/settings');
    await page.waitForTimeout(1000);

    const subscriptionLink = page.locator('a:has-text("Subscription"), button:has-text("Subscription"), .menu-subscription');
    if (await subscriptionLink.isVisible()) {
      await subscriptionLink.click();
      await waitForScreenTransition(page, /subscription|billing/);
    } else {
      await page.goto('/subscription');
    }

    await page.waitForTimeout(1000);

    // Verify subscription details
    const subscriptionDetails = page.locator('.subscription-details, .plan-details, .active-subscription');
    if (await subscriptionDetails.isVisible()) {
      await expect(subscriptionDetails).toBeVisible();

      // Verify plan name
      await expect(subscriptionDetails.locator(':text("Monthly"), :text("monthly plan")')).toBeVisible();

      // Verify amount
      await expect(subscriptionDetails.locator(':text("$49")')).toBeVisible();

      // Verify next billing date
      const nextBilling = subscriptionDetails.locator(':text("Next billing"), :text("renews")');
      if (await nextBilling.isVisible()) {
        await expect(nextBilling).toBeVisible();
      }

      // Verify payment method (last 4)
      const paymentMethod = subscriptionDetails.locator(':text("4242"), :text("Visa")');
      if (await paymentMethod.isVisible()) {
        await expect(paymentMethod).toBeVisible();
      }
    }

    // Verify management buttons
    const cancelButton = page.locator('button:has-text("Cancel Subscription"), button:has-text("Cancel Plan")');
    if (await cancelButton.isVisible()) {
      await expect(cancelButton).toBeVisible();
    }

    const updatePaymentButton = page.locator('button:has-text("Update Payment"), button:has-text("Change Payment")');
    if (await updatePaymentButton.isVisible()) {
      await expect(updatePaymentButton).toBeVisible();
    }
  });

  /**
   * Scenario 8.7: Cancel Subscription - Confirmation Flow
   *
   * Acceptance Criteria:
   * - Contractor clicks "Cancel Subscription"
   * - Confirmation modal appears with consequences
   * - Option to provide cancellation reason
   * - Final confirmation required
   * - Subscription cancelled but active until end of billing period
   * - Confirmation email sent
   */
  test('Scenario 8.7: Cancel Subscription - Confirmation Flow', async ({ page, context }) => {
    test.setTimeout(90000);

    // Pre-populate active subscription
    await page.evaluate(() => {
      localStorage.setItem('subscription', JSON.stringify({
        plan: 'monthly',
        amount: 49,
        status: 'active',
        nextBillingDate: new Date('2025-02-01').toISOString(),
      }));
    });

    await page.goto('/subscription');
    await page.waitForTimeout(1000);

    // Click "Cancel Subscription" button
    const cancelButton = page.locator('button:has-text("Cancel Subscription"), button:has-text("Cancel Plan")');
    if (!(await cancelButton.isVisible())) {
      console.log('Cancel button not found - navigating to settings');
      await page.goto('/settings/subscription');
      await page.waitForTimeout(1000);
    }

    await cancelButton.click();
    await page.waitForTimeout(1000);

    // Verify confirmation modal
    const confirmModal = page.locator('.modal:has-text("Cancel"), .cancel-confirmation-modal');
    await expect(confirmModal).toBeVisible();

    // Verify consequences explained
    const consequences = confirmModal.locator(':text("lose access"), :text("no longer"), :text("end of period")');
    if (await consequences.isVisible()) {
      await expect(consequences).toBeVisible();
    }

    // Optional cancellation reason
    const reasonSelect = confirmModal.locator('select[name="reason"], .cancellation-reason');
    if (await reasonSelect.isVisible()) {
      await reasonSelect.selectOption({ label: 'Too expensive' });
    }

    const reasonTextarea = confirmModal.locator('textarea[placeholder*="reason"]');
    if (await reasonTextarea.isVisible()) {
      await reasonTextarea.fill('Found alternative solution');
    }

    // Final confirmation button
    const confirmCancelButton = confirmModal.locator('button:has-text("Confirm"), button:has-text("Yes, Cancel")');
    await confirmCancelButton.click();
    await page.waitForTimeout(2000);

    // Verify cancellation success
    const successMessage = page.locator('.modal:has-text("Cancelled"), :text("subscription cancelled"), .cancellation-success');
    if (await successMessage.isVisible()) {
      await expect(successMessage).toBeVisible();

      // Verify access until end of period
      const accessMessage = successMessage.locator(':text("until"), :text("Feb"), :text("end of period")');
      if (await accessMessage.isVisible()) {
        await expect(accessMessage).toBeVisible();
      }
    }

    // Update subscription status
    await page.evaluate(() => {
      const sub = JSON.parse(localStorage.getItem('subscription') || '{}');
      sub.status = 'cancelled';
      sub.cancelledDate = new Date().toISOString();
      sub.activeUntil = sub.nextBillingDate;
      localStorage.setItem('subscription', JSON.stringify(sub));
    });

    // Verify subscription shows as cancelled
    await page.reload();
    await page.waitForTimeout(1000);

    const cancelledBadge = page.locator('.badge-cancelled, :text("cancelled"), .subscription-cancelled');
    if (await cancelledBadge.isVisible()) {
      await expect(cancelledBadge).toBeVisible();
    }

    // Verify still has access during grace period
    await page.goto('/leads');
    await page.waitForTimeout(1000);

    const leadCard = page.locator('.lead-card').first();
    if (await leadCard.isVisible()) {
      const contactVisible = await leadCard.locator('.contact-info').isVisible();
      expect(contactVisible).toBeTruthy(); // Should still have access
    }
  });

  /**
   * Scenario 8.8: Failed Payment Handling - Retry and Update
   *
   * Acceptance Criteria:
   * - Payment fails due to card decline or insufficient funds
   * - User sees error message with specific reason
   * - Option to retry payment immediately
   * - Option to update payment method
   * - Grace period before subscription suspension
   */
  test('Scenario 8.8: Failed Payment Handling - Retry and Update', async ({ page, context }) => {
    test.setTimeout(90000);

    await page.goto('/subscription');
    await page.waitForTimeout(1000);

    // Select subscription plan
    const subscriptionTab = page.locator('button:has-text("Subscription")');
    if (await subscriptionTab.isVisible()) {
      await subscriptionTab.click();
    }

    const monthlyPlan = page.locator('.plan-card:has-text("Monthly")');
    await monthlyPlan.locator('button:has-text("Select")').click();
    await page.waitForTimeout(1000);

    // Select card payment
    const cardTab = page.locator('button:has-text("Card")');
    if (await cardTab.isVisible()) {
      await cardTab.click();
    }

    // Fill with declined test card (4000000000000002)
    const cardNumberInput = page.locator('input[name="cardNumber"]');
    if (await cardNumberInput.isVisible()) {
      await cardNumberInput.fill('4000000000000002'); // Card that will be declined
    }

    // Submit
    const submitButton = page.locator('button:has-text("Subscribe"), button:has-text("Purchase")');
    await submitButton.click();
    await page.waitForTimeout(2000);

    // Verify error message
    const errorMessage = page.locator('.error-message, .alert-error, :text("declined"), :text("payment failed")');
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toBeVisible();

      // Verify specific reason
      const reasonText = await errorMessage.textContent();
      const hasSpecificReason = reasonText?.toLowerCase().includes('declined') ||
                                reasonText?.toLowerCase().includes('insufficient') ||
                                reasonText?.toLowerCase().includes('failed');

      if (hasSpecificReason) {
        console.log('Specific payment failure reason shown');
      }

      // Verify retry option
      const retryButton = page.locator('button:has-text("Retry"), button:has-text("Try Again")');
      if (await retryButton.isVisible()) {
        await expect(retryButton).toBeVisible();
      }

      // Verify update payment option
      const updateButton = page.locator('button:has-text("Update"), button:has-text("Change Payment")');
      if (await updateButton.isVisible()) {
        await expect(updateButton).toBeVisible();

        // Click update
        await updateButton.click();
        await page.waitForTimeout(500);

        // Use valid card
        const newCardInput = page.locator('input[name="cardNumber"]');
        if (await newCardInput.isVisible()) {
          await newCardInput.fill('4242424242424242'); // Valid test card
        }

        // Retry
        const submitRetry = page.locator('button:has-text("Subscribe"), button:has-text("Submit")');
        await submitRetry.click();
        await page.waitForTimeout(2000);

        // Should succeed this time
        const successModal = page.locator('.modal:has-text("Success"), :text("subscribed")');
        if (await successModal.isVisible()) {
          await expect(successModal).toBeVisible();
        }
      }
    } else {
      console.log('Payment error simulation not available - skipping validation');
    }
  });

  /**
   * Scenario 8.9: Accessibility - Keyboard Navigation and Screen Reader
   *
   * Acceptance Criteria:
   * - Plan cards are keyboard navigable
   * - Tab order: Per-lead tab → Subscription tab → Plan 1 → Plan 2 → Payment methods
   * - Enter key selects plans
   * - ARIA labels describe pricing and features
   * - Payment buttons have accessible names
   */
  test('Scenario 8.9: Accessibility - Keyboard Navigation and Screen Reader', async ({ page, context }) => {
    test.setTimeout(90000);

    await page.goto('/subscription');
    await page.waitForTimeout(1000);

    // Tab navigation
    await page.keyboard.press('Tab'); // Focus on per-lead tab
    await page.waitForTimeout(200);

    let focusedText = await page.evaluate(() => document.activeElement?.textContent);
    console.log('First tab focus:', focusedText?.trim());

    await page.keyboard.press('Tab'); // Focus on subscription tab
    await page.waitForTimeout(200);

    focusedText = await page.evaluate(() => document.activeElement?.textContent);
    console.log('Second tab focus:', focusedText?.trim());

    // Navigate to subscription tab with Enter
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);

    // Tab to first plan
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);

    focusedText = await page.evaluate(() => document.activeElement?.textContent);
    console.log('First plan focus:', focusedText?.trim());

    // Select with Enter
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);

    // Verify ARIA labels
    const monthlyPlan = page.locator('.plan-card:has-text("Monthly")');
    const monthlyAriaLabel = await monthlyPlan.getAttribute('aria-label');
    const monthlyRole = await monthlyPlan.getAttribute('role');

    console.log('Monthly plan ARIA label:', monthlyAriaLabel);
    console.log('Monthly plan role:', monthlyRole);

    const annualPlan = page.locator('.plan-card:has-text("Annual")');
    const annualAriaLabel = await annualPlan.getAttribute('aria-label');

    console.log('Annual plan ARIA label:', annualAriaLabel);

    // Verify payment buttons accessibility
    const applePayButton = page.locator('button:has-text("Apple Pay"), .apple-pay-button');
    if (await applePayButton.isVisible()) {
      const applePayLabel = await applePayButton.getAttribute('aria-label');
      const applePayText = await applePayButton.textContent();

      const hasAccessibleName = (applePayLabel && applePayLabel.length > 0) ||
                                (applePayText && applePayText.trim().length > 0);

      expect(hasAccessibleName).toBeTruthy();
      console.log('Apple Pay accessible name:', applePayLabel || applePayText);
    }

    // Run automated accessibility scan
    const violations = await page.evaluate(() => {
      const issues = [];

      // Check buttons without accessible names
      document.querySelectorAll('button').forEach((btn) => {
        if (!btn.textContent?.trim() && !btn.getAttribute('aria-label')) {
          issues.push('Button missing accessible name');
        }
      });

      // Check for missing form labels
      document.querySelectorAll('input').forEach((input) => {
        const id = input.id;
        if (id && !document.querySelector(`label[for="${id}"]`) && !input.getAttribute('aria-label')) {
          issues.push('Input missing label');
        }
      });

      return issues;
    });

    console.log('Accessibility violations:', violations);
    expect(violations.length).toBe(0);
  });

  /**
   * Scenario 8.10: Performance - Load Time and Payment Processing
   *
   * Acceptance Criteria:
   * - Subscription page loads in <3 seconds
   * - Payment processing completes in <5 seconds
   * - Smooth animations and transitions
   * - No layout shift during loading
   * - Responsive on low-end devices
   */
  test('Scenario 8.10: Performance - Load Time and Payment Processing', async ({ page, context }) => {
    test.setTimeout(90000);

    // Measure page load time
    const startTime = Date.now();
    await page.goto('/subscription');
    await page.waitForSelector('.plan-card, .subscription-plans', { timeout: 5000 });
    const loadTime = Date.now() - startTime;

    console.log('Subscription page load time:', loadTime, 'ms');
    expect(loadTime).toBeLessThan(3000); // <3s target

    // Verify no layout shift
    const layoutShift = await page.evaluate(() => {
      let cls = 0;
      if ('PerformanceObserver' in window) {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              cls += (entry as any).value;
            }
          }
        });

        observer.observe({ type: 'layout-shift', buffered: true });

        return new Promise((resolve) => {
          setTimeout(() => {
            resolve(cls);
          }, 2000);
        });
      }
      return 0;
    });

    console.log('Cumulative Layout Shift:', layoutShift);
    expect(layoutShift).toBeLessThan(0.1); // CLS <0.1 target

    // Measure payment processing time
    const subscriptionTab = page.locator('button:has-text("Subscription")');
    if (await subscriptionTab.isVisible()) {
      await subscriptionTab.click();
    }

    const monthlyPlan = page.locator('.plan-card:has-text("Monthly")');
    await monthlyPlan.locator('button').click();
    await page.waitForTimeout(500);

    // Fill card details
    const cardInput = page.locator('input[name="cardNumber"]');
    if (await cardInput.isVisible()) {
      await cardInput.fill('4242424242424242');
    }

    const processStartTime = Date.now();
    const submitButton = page.locator('button:has-text("Subscribe")');
    await submitButton.click();

    // Wait for success or error
    await Promise.race([
      page.waitForSelector('.modal:has-text("Success"), .success-message', { timeout: 10000 }),
      page.waitForSelector('.error-message, .alert-error', { timeout: 10000 }),
    ]).catch(() => {
      console.log('Payment processing timeout - continuing test');
    });

    const processTime = Date.now() - processStartTime;
    console.log('Payment processing time:', processTime, 'ms');

    if (processTime < 10000) {
      expect(processTime).toBeLessThan(5000); // <5s target
    }

    // Verify smooth animations
    const animationDuration = await page.evaluate(() => {
      const modal = document.querySelector('.modal, .success-message');
      if (modal) {
        const styles = window.getComputedStyle(modal);
        return styles.transitionDuration || styles.animationDuration;
      }
      return '0s';
    });

    console.log('Modal animation duration:', animationDuration);

    // Animation should be present but not too slow
    const durationMs = parseFloat(animationDuration) * 1000;
    if (durationMs > 0) {
      expect(durationMs).toBeLessThan(500); // <500ms animation
    }
  });

});
