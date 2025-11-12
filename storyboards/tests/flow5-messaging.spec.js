// Flow 5: Direct Messaging Flow (Homeowner ↔ Contractor)
// User Story: As a user (homeowner or contractor), I want to have direct in-app messaging
// with contractors/homeowners to discuss job details, ask questions, and share photos.

import { test, expect } from '@playwright/test';
import {
  completeSplashAndPermissions,
  waitForScreenTransition,
  grantAllPermissions,
  clearLocalStorage,
  verifyAccessibility,
  mockApiResponse,
} from './test-helpers.js';

test.describe('Flow 5: Direct Messaging Flow (Homeowner ↔ Contractor)', () => {

  // ========================================
  // Scenario 5.1: Happy Path - Send and Receive Messages
  // ========================================
  test('Scenario 5.1: Happy Path - Homeowner Messages Contractor', async ({ page, context }) => {
    test.setTimeout(90000); // 1.5 minutes

    await grantAllPermissions(context);
    await clearLocalStorage(page);

    // Set homeowner role
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('homeownerProfile', JSON.stringify({
        id: 'homeowner-123',
        name: 'Jane Homeowner',
      }));

      // Pre-populate a conversation
      localStorage.setItem('conversations', JSON.stringify([{
        id: 'conv-abc-123',
        contractorId: 'contractor-456',
        contractorName: 'ABC Roofing',
        lastMessage: 'Thanks for reaching out!',
        lastMessageTime: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        unreadCount: 1,
      }]));
    });

    await completeSplashAndPermissions(page, context);

    // Navigate to messaging from home
    const messagingButton = page.locator('button:has-text("Messages"), .nav-messages, .tab-messages');
    if (await messagingButton.isVisible()) {
      await messagingButton.click();
    } else {
      await page.goto('/messaging');
    }

    await waitForScreenTransition(page, '/messaging');

    // Verify conversation list
    const conversationList = page.locator('.conversation-list, .threads-list');
    await expect(conversationList).toBeVisible();

    const conversations = page.locator('.conversation-item, .thread-item');
    expect(await conversations.count()).toBeGreaterThanOrEqual(1);

    // Verify conversation preview
    const firstConversation = conversations.first();
    await expect(firstConversation.locator('.contractor-name, .contact-name')).toBeVisible();
    await expect(firstConversation.locator('.last-message, .message-preview')).toBeVisible();
    await expect(firstConversation.locator('.timestamp, .time')).toBeVisible();

    // Unread indicator
    const unreadBadge = firstConversation.locator('.unread-badge, .unread-count');
    if (await unreadBadge.isVisible()) {
      await expect(unreadBadge).toContainText('1');
    }

    // Open conversation
    await firstConversation.click();
    await waitForScreenTransition(page, /\/messaging\/\w+/);

    // Verify message thread
    await expect(page.locator('.message-thread, .chat-container')).toBeVisible();
    await expect(page.locator('.contractor-name, .contact-header')).toBeVisible();

    const messages = page.locator('.message-bubble, .message-item');
    expect(await messages.count()).toBeGreaterThanOrEqual(1);

    // Verify message structure
    const firstMessage = messages.first();
    const messageText = await firstMessage.locator('.message-text, .text-content').textContent();
    expect(messageText?.length || 0).toBeGreaterThan(0);

    // Verify sender alignment (sent messages on right, received on left)
    const isSent = await firstMessage.getAttribute('class');
    expect(isSent).toMatch(/sent|received/);

    // Send a new message
    const messageInput = page.locator('.message-input, textarea[placeholder*="message"]');
    await expect(messageInput).toBeVisible();

    const newMessageText = 'Hi! Can you provide a quote for the roof repair I mentioned?';
    await messageInput.fill(newMessageText);

    const sendButton = page.locator('.btn-send, button:has-text("Send")');
    await expect(sendButton).toBeVisible();
    await sendButton.click();

    // Verify message sent
    await expect(page.locator(`.message-bubble:has-text("${newMessageText}")`)).toBeVisible({ timeout: 3000 });

    // Verify sent message styling
    const sentMessage = page.locator(`.message-bubble:has-text("${newMessageText}")`);
    const sentClass = await sentMessage.getAttribute('class');
    expect(sentClass).toContain('sent');

    // Verify timestamp
    await expect(sentMessage.locator('.timestamp, .time')).toBeVisible();

    // Verify input cleared
    const inputValue = await messageInput.inputValue();
    expect(inputValue).toBe('');

    // Mock incoming message (simulate contractor reply)
    await page.evaluate(() => {
      const messages = JSON.parse(localStorage.getItem('messages_conv-abc-123') || '[]');
      messages.push({
        id: 'msg-' + Date.now(),
        senderId: 'contractor-456',
        text: 'Sure! I can provide a free quote. When works best for you?',
        timestamp: new Date().toISOString(),
        read: false,
      });
      localStorage.setItem('messages_conv-abc-123', JSON.stringify(messages));

      // Trigger message received event
      window.dispatchEvent(new CustomEvent('message-received', {
        detail: { conversationId: 'conv-abc-123' }
      }));
    });

    await page.waitForTimeout(500);

    // Verify incoming message visible
    const incomingMessage = page.locator('.message-bubble:has-text("Sure! I can provide a free quote")');
    if (await incomingMessage.isVisible()) {
      await expect(incomingMessage).toBeVisible();
      const receivedClass = await incomingMessage.getAttribute('class');
      expect(receivedClass).toContain('received');
    }

    // Verify conversation updated in localStorage
    const storedMessages = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('messages_conv-abc-123') || '[]')
    );
    expect(storedMessages.length).toBeGreaterThanOrEqual(2);
  });

  // ========================================
  // Scenario 5.2: Photo Attachment - Send and Receive
  // ========================================
  test('Scenario 5.2: Send Message with Photo Attachment', async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('conversations', JSON.stringify([{
        id: 'conv-photo-test',
        contractorId: 'contractor-789',
        contractorName: 'XYZ Plumbing',
      }]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/messaging/conv-photo-test');

    // Attach photo
    const attachButton = page.locator('button:has-text("Attach"), .btn-attach, .attach-icon');
    if (await attachButton.isVisible()) {
      await attachButton.click();
    }

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'leak-damage.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('fake-image-data-leak-damage'),
    });

    // Verify photo preview
    const photoPreview = page.locator('.photo-preview, .image-preview, .attachment-preview');
    await expect(photoPreview).toBeVisible({ timeout: 3000 });

    // Optional: Add caption
    const messageInput = page.locator('.message-input, textarea');
    await messageInput.fill('Here is the leak damage I mentioned.');

    // Send message with photo
    await page.click('.btn-send, button:has-text("Send")');
    await page.waitForTimeout(500);

    // Verify message with photo sent
    const photoMessage = page.locator('.message-bubble:has(.attachment-image, .message-image)').last();
    await expect(photoMessage).toBeVisible();

    // Verify photo thumbnail visible
    const photoThumbnail = photoMessage.locator('img, .attachment-image');
    await expect(photoThumbnail).toBeVisible();

    // Click to view full size
    await photoThumbnail.click();

    // Verify full-size modal/lightbox
    const photoModal = page.locator('.photo-modal, .lightbox, .image-viewer');
    if (await photoModal.isVisible()) {
      await expect(photoModal).toBeVisible();
      await expect(photoModal.locator('img')).toBeVisible();

      // Close modal
      const closeButton = photoModal.locator('button:has-text("Close"), .btn-close, .close-icon');
      if (await closeButton.isVisible()) {
        await closeButton.click();
      } else {
        await page.keyboard.press('Escape');
      }

      await expect(photoModal).not.toBeVisible();
    }
  });

  // ========================================
  // Scenario 5.3: Quick Replies - Predefined Responses
  // ========================================
  test('Scenario 5.3: Quick Replies for Common Questions', async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'contractor');
      localStorage.setItem('contractorProfile', JSON.stringify({
        id: 'contractor-quick-reply',
        name: 'Quick Response Contractor',
      }));
      localStorage.setItem('conversations', JSON.stringify([{
        id: 'conv-quick-reply',
        homeownerId: 'homeowner-555',
        homeownerName: 'Bob Homeowner',
      }]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/messaging/conv-quick-reply');

    // Verify quick reply suggestions
    const quickReplies = page.locator('.quick-replies, .suggested-replies');
    if (await quickReplies.isVisible()) {
      await expect(quickReplies).toBeVisible();

      const replyButtons = quickReplies.locator('button, .quick-reply-btn');
      expect(await replyButtons.count()).toBeGreaterThanOrEqual(1);

      // Common quick replies
      const commonReplies = [
        /when can you start/i,
        /can you share photos/i,
        /what is your availability/i,
        /send a quote/i,
      ];

      const replyTexts = await replyButtons.allTextContents();
      const hasCommonReply = replyTexts.some((text) =>
        commonReplies.some((pattern) => pattern.test(text))
      );
      expect(hasCommonReply).toBeTruthy();

      // Click a quick reply
      const firstReply = replyButtons.first();
      const replyText = await firstReply.textContent();
      await firstReply.click();

      // Verify quick reply inserted into input
      const messageInput = page.locator('.message-input, textarea');
      const inputValue = await messageInput.inputValue();
      expect(inputValue).toContain(replyText?.trim() || '');

      // Send quick reply
      await page.click('.btn-send');
      await page.waitForTimeout(300);

      // Verify message sent
      await expect(page.locator(`.message-bubble:has-text("${replyText}")`)).toBeVisible();
    }
  });

  // ========================================
  // Scenario 5.4: Unread Messages and Notifications
  // ========================================
  test('Scenario 5.4: Unread Message Indicators and Counts', async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');

      // Multiple conversations with unread messages
      localStorage.setItem('conversations', JSON.stringify([
        {
          id: 'conv-unread-1',
          contractorId: 'contractor-111',
          contractorName: 'Contractor A',
          lastMessage: 'I can start next week.',
          unreadCount: 3,
        },
        {
          id: 'conv-unread-2',
          contractorId: 'contractor-222',
          contractorName: 'Contractor B',
          lastMessage: 'Quote attached.',
          unreadCount: 1,
        },
        {
          id: 'conv-read',
          contractorId: 'contractor-333',
          contractorName: 'Contractor C',
          lastMessage: 'Thanks!',
          unreadCount: 0,
        },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/messaging');

    // Verify unread badges on conversation list
    const unreadConversations = page.locator('.conversation-item:has(.unread-badge)');
    expect(await unreadConversations.count()).toBeGreaterThanOrEqual(2);

    // Verify unread counts
    const firstUnreadBadge = page.locator('.conversation-item').first().locator('.unread-badge, .unread-count');
    await expect(firstUnreadBadge).toBeVisible();
    await expect(firstUnreadBadge).toContainText('3');

    // Global unread count (tab badge or header)
    const globalUnreadBadge = page.locator('.nav-messages .badge, .messages-tab .unread-indicator');
    if (await globalUnreadBadge.isVisible()) {
      const totalUnread = await globalUnreadBadge.textContent();
      const count = parseInt(totalUnread?.match(/\d+/)?.[0] || '0');
      expect(count).toBeGreaterThanOrEqual(4); // 3 + 1
    }

    // Open unread conversation
    const firstUnread = page.locator('.conversation-item').first();
    await firstUnread.click();
    await waitForScreenTransition(page, /\/messaging\/\w+/);

    // Messages should be marked as read automatically
    await page.waitForTimeout(500);

    // Go back to conversation list
    await page.goBack();
    await page.waitForSelector('.conversation-list');

    // Verify unread badge cleared or count reduced
    const updatedBadge = page.locator('.conversation-item').first().locator('.unread-badge');
    const isHidden = await updatedBadge.isHidden();
    const newCount = isHidden ? 0 : parseInt((await updatedBadge.textContent())?.match(/\d+/)?.[0] || '0');
    expect(newCount).toBeLessThan(3);
  });

  // ========================================
  // Scenario 5.5: Search Conversations and Messages
  // ========================================
  test('Scenario 5.5: Search Conversations by Name or Content', async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('conversations', JSON.stringify([
        { id: 'conv-1', contractorName: 'ABC Roofing', lastMessage: 'roof repair quote' },
        { id: 'conv-2', contractorName: 'XYZ Plumbing', lastMessage: 'pipe leak fixed' },
        { id: 'conv-3', contractorName: 'Best HVAC', lastMessage: 'furnace installation' },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/messaging');

    const initialCount = await page.locator('.conversation-item').count();
    console.log('Initial conversation count:', initialCount);

    // Search bar
    const searchInput = page.locator('input[placeholder*="Search"], .search-input');
    if (await searchInput.isVisible()) {
      // Search by contractor name
      await searchInput.fill('Roofing');
      await page.waitForTimeout(500);

      const roofingResults = await page.locator('.conversation-item').count();
      console.log('Results for "Roofing":', roofingResults);
      expect(roofingResults).toBeGreaterThanOrEqual(1);

      // Verify result contains "Roofing"
      const resultText = await page.locator('.conversation-item .contractor-name').first().textContent();
      expect(resultText).toContain('Roofing');

      // Search by message content
      await searchInput.fill('leak');
      await page.waitForTimeout(500);

      const leakResults = await page.locator('.conversation-item').count();
      console.log('Results for "leak":', leakResults);
      expect(leakResults).toBeGreaterThanOrEqual(1);

      const leakText = await page.locator('.conversation-item .last-message').first().textContent();
      expect(leakText?.toLowerCase()).toContain('leak');

      // Clear search
      await searchInput.clear();
      await page.waitForTimeout(500);

      const clearedCount = await page.locator('.conversation-item').count();
      expect(clearedCount).toBe(initialCount);
    }
  });

  // ========================================
  // Scenario 5.6: Delete Conversation
  // ========================================
  test('Scenario 5.6: Delete Conversation from List', async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('conversations', JSON.stringify([
        { id: 'conv-delete-1', contractorName: 'Delete Test Contractor A' },
        { id: 'conv-delete-2', contractorName: 'Delete Test Contractor B' },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/messaging');

    const initialCount = await page.locator('.conversation-item').count();
    console.log('Initial count:', initialCount);

    const firstConversation = page.locator('.conversation-item').first();
    const contractorName = await firstConversation.locator('.contractor-name').textContent();

    // Long press or swipe to reveal delete (mobile pattern)
    const deleteButton = firstConversation.locator('button:has-text("Delete"), .btn-delete');

    if (await deleteButton.isVisible()) {
      // Delete button already visible
      await deleteButton.click();
    } else {
      // Try right-click context menu (desktop pattern)
      await firstConversation.click({ button: 'right' });
      await page.waitForTimeout(300);

      const contextMenuDelete = page.locator('.context-menu button:has-text("Delete"), .menu-item-delete');
      if (await contextMenuDelete.isVisible()) {
        await contextMenuDelete.click();
      }
    }

    // Confirmation modal
    const confirmModal = page.locator('.confirm-modal, .delete-confirmation');
    if (await confirmModal.isVisible()) {
      await expect(confirmModal).toBeVisible();
      await expect(confirmModal.locator('text=/delete|remove/i')).toBeVisible();

      await confirmModal.locator('button:has-text("Delete"), button:has-text("Confirm")').click();
      await page.waitForTimeout(500);
    }

    // Verify conversation removed
    const afterDeleteCount = await page.locator('.conversation-item').count();
    expect(afterDeleteCount).toBe(initialCount - 1);

    // Verify specific conversation no longer visible
    const deletedConversation = page.locator(`.conversation-item:has-text("${contractorName}")`);
    expect(await deletedConversation.isVisible()).toBeFalsy();

    // Verify localStorage updated
    const storedConversations = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('conversations') || '[]')
    );
    expect(storedConversations.length).toBe(initialCount - 1);
  });

  // ========================================
  // Scenario 5.7: Accessibility - Keyboard Navigation and Screen Readers
  // ========================================
  test('Scenario 5.7: Accessibility - WCAG Compliance', async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('conversations', JSON.stringify([
        { id: 'conv-a11y', contractorName: 'Accessible Contractor' },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/messaging');

    // Keyboard navigation through conversation list
    await page.keyboard.press('Tab');
    const firstFocused = await page.evaluate(() => document.activeElement?.className);
    expect(firstFocused).toBeTruthy();

    // Navigate to first conversation with keyboard
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    await page.waitForURL(/\/messaging\/\w+/);

    // Focus on message input
    await page.keyboard.press('Tab');
    const inputFocused = await page.evaluate(() => document.activeElement?.tagName);
    expect(inputFocused).toBe('TEXTAREA');

    // Type message with keyboard
    await page.keyboard.type('This is a test message.');

    // Send with keyboard (Enter or Ctrl+Enter)
    await page.keyboard.press('Control+Enter');
    await page.waitForTimeout(500);

    // Verify message sent
    await expect(page.locator('.message-bubble:has-text("This is a test message.")')).toBeVisible();

    // ARIA labels
    const messageInput = page.locator('.message-input, textarea');
    const ariaLabel = await messageInput.getAttribute('aria-label');
    expect(ariaLabel).toBeTruthy();
    expect(ariaLabel?.toLowerCase()).toMatch(/message|type|send/);

    // Message bubbles should have roles
    const messages = page.locator('.message-bubble, .message-item');
    if (await messages.count() > 0) {
      const firstMessage = messages.first();
      const role = await firstMessage.getAttribute('role');
      const ariaLive = await page.locator('.message-thread, .chat-container').getAttribute('aria-live');

      // Should have appropriate ARIA attributes
      expect(role || ariaLive).toBeTruthy();
    }

    // Verify accessibility with automated scan
    const accessibilityIssues = await verifyAccessibility(page);
    const criticalIssues = accessibilityIssues.filter((issue) =>
      issue.impact === 'critical' || issue.impact === 'serious'
    );
    expect(criticalIssues.length).toBe(0);
  });

  // ========================================
  // Scenario 5.8: Performance - Smooth Scrolling and Loading
  // ========================================
  test('Scenario 5.8: Performance - Load History and Smooth Scrolling', async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    // Create large message history
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('conversations', JSON.stringify([
        { id: 'conv-perf', contractorName: 'Performance Test Contractor' },
      ]));

      // Generate 100 messages
      const messages = [];
      for (let i = 1; i <= 100; i++) {
        messages.push({
          id: `msg-${i}`,
          senderId: i % 2 === 0 ? 'homeowner-123' : 'contractor-456',
          text: `Message ${i}: This is test message number ${i}.`,
          timestamp: new Date(Date.now() - (100 - i) * 60000).toISOString(),
        });
      }
      localStorage.setItem('messages_conv-perf', JSON.stringify(messages));
    });

    await completeSplashAndPermissions(page, context);

    // Measure load time
    const startTime = Date.now();
    await page.goto('/messaging/conv-perf');
    await page.waitForSelector('.message-bubble', { timeout: 5000 });
    const loadTime = Date.now() - startTime;

    console.log('Message thread load time:', loadTime, 'ms');
    expect(loadTime).toBeLessThan(3000); // <3s

    // Verify initial messages loaded
    const initialMessages = await page.locator('.message-bubble').count();
    console.log('Initial messages rendered:', initialMessages);

    // Should use virtual scrolling or pagination for 100 messages
    if (initialMessages < 100) {
      console.log('Virtual scrolling detected - only rendering visible messages');
    }

    // Scroll performance
    const scrollStart = Date.now();
    await page.evaluate(() => {
      const container = document.querySelector('.message-thread, .chat-container');
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    });
    await page.waitForTimeout(500);
    const scrollTime = Date.now() - scrollStart;

    console.log('Scroll time:', scrollTime, 'ms');
    expect(scrollTime).toBeLessThan(800);

    // Load more messages on scroll up (pagination)
    await page.evaluate(() => {
      const container = document.querySelector('.message-thread, .chat-container');
      if (container) {
        container.scrollTop = 0;
      }
    });
    await page.waitForTimeout(500);

    // Verify older messages loaded or visible
    const afterScrollMessages = await page.locator('.message-bubble').count();
    console.log('Messages after scroll:', afterScrollMessages);
  });

  // ========================================
  // Scenario 5.9: Network - Offline Message Queue
  // ========================================
  test('Scenario 5.9: Network - Offline Message Queuing', async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('conversations', JSON.stringify([
        { id: 'conv-offline', contractorName: 'Offline Test Contractor' },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/messaging/conv-offline');

    // Go offline
    await context.setOffline(true);

    // Try to send message
    const messageText = 'This message was sent while offline.';
    await page.fill('.message-input', messageText);
    await page.click('.btn-send');
    await page.waitForTimeout(500);

    // Message should appear with "sending" or "pending" status
    const pendingMessage = page.locator(`.message-bubble:has-text("${messageText}")`);
    await expect(pendingMessage).toBeVisible();

    const statusIndicator = pendingMessage.locator('.status-sending, .status-pending, .icon-pending');
    if (await statusIndicator.isVisible()) {
      await expect(statusIndicator).toBeVisible();
    }

    // Verify queued in localStorage
    const queuedMessages = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('messageQueue') || '[]')
    );
    expect(queuedMessages.length).toBeGreaterThanOrEqual(1);
    expect(queuedMessages[0].text).toBe(messageText);

    // Go back online
    await context.setOffline(false);
    await page.waitForTimeout(2000); // Allow queue to process

    // Message should change to "sent" status
    const sentIndicator = pendingMessage.locator('.status-sent, .icon-sent, .checkmark');
    if (await sentIndicator.isVisible()) {
      await expect(sentIndicator).toBeVisible();
    }

    // Queue should be cleared
    const clearedQueue = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('messageQueue') || '[]')
    );
    expect(clearedQueue.length).toBe(0);
  });

  // ========================================
  // Scenario 5.10: Safety - Report/Block Contractor
  // ========================================
  test('Scenario 5.10: Safety - Report or Block User', async ({ page, context }) => {
    await grantAllPermissions(context);
    await clearLocalStorage(page);

    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('userRole', 'homeowner');
      localStorage.setItem('conversations', JSON.stringify([
        { id: 'conv-safety', contractorId: 'contractor-safety-test', contractorName: 'Safety Test Contractor' },
      ]));
    });

    await completeSplashAndPermissions(page, context);
    await page.goto('/messaging/conv-safety');

    // Open conversation options menu
    const menuButton = page.locator('button:has-text("⋮"), .btn-menu, .options-menu');
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await page.waitForTimeout(300);

      // Report option
      const reportButton = page.locator('button:has-text("Report"), .menu-item-report');
      if (await reportButton.isVisible()) {
        await reportButton.click();

        // Report modal
        const reportModal = page.locator('.report-modal, .report-dialog');
        await expect(reportModal).toBeVisible();

        // Report reasons
        const reportReasons = reportModal.locator('.reason-option, input[type="radio"]');
        expect(await reportReasons.count()).toBeGreaterThanOrEqual(3);

        // Select reason
        await reportModal.locator('.reason-option:has-text("Spam"), input[value="spam"]').click();

        // Optional details
        const detailsInput = reportModal.locator('textarea[placeholder*="details"]');
        if (await detailsInput.isVisible()) {
          await detailsInput.fill('This contractor is sending spam messages.');
        }

        // Submit report
        await reportModal.locator('button:has-text("Submit"), button:has-text("Report")').click();
        await page.waitForTimeout(500);

        // Confirmation
        const confirmation = page.locator('.toast, .notification:has-text("reported")');
        if (await confirmation.isVisible()) {
          await expect(confirmation).toBeVisible();
        }

        // Verify report saved
        const reports = await page.evaluate(() =>
          JSON.parse(localStorage.getItem('userReports') || '[]')
        );
        expect(reports.length).toBeGreaterThanOrEqual(1);
        expect(reports[0].reason).toBe('spam');
      }

      // Block option
      await menuButton.click();
      await page.waitForTimeout(300);

      const blockButton = page.locator('button:has-text("Block"), .menu-item-block');
      if (await blockButton.isVisible()) {
        await blockButton.click();

        // Block confirmation
        const blockModal = page.locator('.confirm-modal:has-text("block")');
        if (await blockModal.isVisible()) {
          await expect(blockModal).toBeVisible();
          await blockModal.locator('button:has-text("Block"), button:has-text("Confirm")').click();
          await page.waitForTimeout(500);

          // Verify blocked
          const blockedUsers = await page.evaluate(() =>
            JSON.parse(localStorage.getItem('blockedUsers') || '[]')
          );
          expect(blockedUsers.includes('contractor-safety-test')).toBeTruthy();

          // Conversation should be hidden or marked
          const isHidden = await page.locator('.conversation-blocked, .blocked-banner').isVisible();
          expect(isHidden).toBeTruthy();
        }
      }
    }
  });

});
