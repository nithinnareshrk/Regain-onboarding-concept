import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const SCREENSHOTS_ROOT = path.join(PROJECT_ROOT, 'screenshots');
const ZIP_OUTPUT = path.join(PROJECT_ROOT, 'screenshots.zip');
const BASE_URL = process.env.CAPTURE_URL || 'http://localhost:5173';
const SETTLE_MS = 800;

const indexRecords = [];
const runCounts = new Map();
const failures = [];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function sleep(page, ms = SETTLE_MS) {
  await page.waitForTimeout(ms);
}

async function waitScreen(page, expectedId, timeout = 12000, settleAfterMs = 560) {
  await page.waitForSelector(`main.phone-frame[data-screen="${expectedId}"]`, {
    state: 'visible',
    timeout,
  });
  // Wait for Framer Motion AnimatePresence mode="wait" (240ms exit + 240ms enter) to finish mounting
  if (settleAfterMs > 0) {
    await page.waitForTimeout(settleAfterMs);
  }
}

async function getCurrentScreen(page) {
  return await page.locator('main.phone-frame').getAttribute('data-screen');
}

function createRunRecorder(runName) {
  const runDir = path.join(SCREENSHOTS_ROOT, runName);
  fs.mkdirSync(runDir, { recursive: true });
  let counter = 0;

  return {
    runName,
    async shot(page, screenSlug, note) {
      counter += 1;
      const filename = `${pad2(counter)}-${screenSlug}.png`;
      const absPath = path.join(runDir, filename);
      const relPath = `${runName}/${filename}`;
      await page.screenshot({ path: absPath, fullPage: false });
      indexRecords.push({
        run: runName,
        file: relPath,
        screen: screenSlug,
        note,
      });
      runCounts.set(runName, (runCounts.get(runName) || 0) + 1);
      return relPath;
    },
  };
}

async function startFreshSession(browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    try {
      window.localStorage.clear();
      window.sessionStorage.clear();
    } catch {
      // ignore
    }
  });
  await page.reload({ waitUntil: 'networkidle' });
  await waitScreen(page, 'splash');

  // Ensure audio is muted
  const muteBtn = page.locator('button[aria-label="Mute audio"]');
  if ((await muteBtn.count()) > 0) {
    await muteBtn.click();
  }
  await sleep(page, SETTLE_MS);

  return { context, page };
}

async function dismissFloatingNoteIfPresent(page) {
  const closeBtn = page.locator('button[aria-label="Dismiss note"]');
  if ((await closeBtn.count()) > 0 && (await closeBtn.isVisible())) {
    await closeBtn.click();
    await sleep(page, 250);
  }
}

async function clickOptionCard(page, labelText) {
  const btn = page
    .locator('button.option-card', {
      has: page.locator('.option-card-label', {
        hasText: new RegExp(`^${escapeRegExp(labelText)}$`),
      }),
    })
    .first();
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  await sleep(page, SETTLE_MS);
}

async function clickContinue(page) {
  const btn = page.locator('.screen-footer button.btn-primary').first();
  await btn.click();
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Executes a complete start-to-finish playthrough capturing entry + interactive states on every screen.
 */
async function executeFullRun(browser, cfg) {
  const rec = createRunRecorder(cfg.runName);
  const { context, page } = await startFreshSession(browser);

  try {
    // 1. SPLASH
    await rec.shot(page, 'splash-entry', 'Splash screen on fresh load with radar visual and audio muted');
    await dismissFloatingNoteIfPresent(page);
    const radarChip = page.locator('button.radar-chip-btn').first();
    await radarChip.click();
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'splash-radar-blocked', 'Splash radar after tapping Reels icon to preview blocking');
    await page.locator('button.btn-primary', { hasText: 'Get Started' }).click();

    // 2. REGA TEASER
    await waitScreen(page, 'rega-teaser');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'rega-teaser-entry', 'Intro screen with centered Rega (open-talk) inside rotating dotted ring');
    await page.locator('button.rega-tap-target').click();
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'rega-teaser-tapped', 'Intro screen after tapping Rega (bounces and swaps to smile)');
    await clickContinue(page);

    // 3. REASON
    await waitScreen(page, 'reason');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'reason-entry', 'Reason screen entry before selection (Rega listening)');
    await clickOptionCard(page, cfg.reason);
    await rec.shot(page, 'reason-selected', `Selected "${cfg.reason}" with Rega reaction bubble`);
    await clickContinue(page);

    // 4. PIVOT
    await waitScreen(page, 'pivot');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'pivot-entry', 'Exam preparation pivot screen before selection');
    await clickOptionCard(page, cfg.examPreparing);
    await rec.shot(page, 'pivot-selected', `Selected "${cfg.examPreparing}" on exam preparation pivot`);
    await clickContinue(page);

    if (cfg.examPreparing === 'Yes') {
      // 5. EXAM
      await waitScreen(page, 'exam');
      await sleep(page, SETTLE_MS);
      await rec.shot(page, 'exam-entry', 'Exam selection screen entry (7 radio options, no search bar)');
      await clickOptionCard(page, cfg.examLabel);
      await rec.shot(page, 'exam-selected', `Selected "${cfg.examLabel}" with Rega reaction bubble`);
      await clickContinue(page);

      // 6. EXAM STATS (for class10, class11, class12, neet, jee, upsc — skipped for Other)
      if (cfg.hasStats) {
        await waitScreen(page, 'exam-stats', 12000, 420); // Capture initial concerned state before 1.6s closing reveal
        await rec.shot(
          page,
          'exam-stats-entry',
          `${cfg.examLabel} stats screen initial state (warm-red cohort dots, Rega concerned)`
        );
        await sleep(page, 1550); // Closing line reveals at 1.6s + spring settle
        await rec.shot(
          page,
          'exam-stats-closing',
          `${cfg.examLabel} stats screen with closing line "Your hours are the part you can protect." and Rega smile`
        );
        await clickContinue(page);
      }

      // 7. STUDY APPS (for neet, jee, upsc, other — BEFORE distractions)
      if (cfg.isNonSchool) {
        await waitScreen(page, 'study-apps');
        await sleep(page, SETTLE_MS);
        await rec.shot(page, 'study-apps-entry', 'Study apps multi-select screen entry');
        for (const appLabel of cfg.studyApps) {
          await clickOptionCard(page, appLabel);
          if (appLabel === 'YouTube lectures') {
            await rec.shot(
              page,
              'study-apps-youtube-pro-line',
              'Selected "YouTube lectures" showing say-once Pro reaction line (no pill, no popup)'
            );
          }
        }
        if (
          cfg.studyApps.length > 1 ||
          !cfg.studyApps.includes('YouTube lectures')
        ) {
          await rec.shot(
            page,
            'study-apps-selected',
            `Selected study apps (${cfg.studyApps.join(', ')}) with Rega reaction`
          );
        }
        await clickContinue(page);
      }
    }

    // DISTRACTIONS
    await waitScreen(page, 'distractions');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'distractions-entry', 'Distractions multi-select screen entry');
    // Click non-YouTube distractions first so if YouTube videos triggers the Pro line, it stays visible last
    const orderedDistractions = [
      ...cfg.distractions.filter((d) => d !== 'YouTube videos'),
      ...cfg.distractions.filter((d) => d === 'YouTube videos'),
    ];
    for (const dLabel of orderedDistractions) {
      await clickOptionCard(page, dLabel);
    }
    const expectDistractionsPro =
      cfg.isNonSchool &&
      cfg.studyApps?.includes('YouTube lectures') &&
      cfg.distractions.includes('YouTube videos');
    await rec.shot(
      page,
      expectDistractionsPro ? 'distractions-selected-pro' : 'distractions-selected',
      expectDistractionsPro
        ? 'Distractions selected including "YouTube videos" with Pro pill and say-once Pro reaction line'
        : `Distractions selected (${cfg.distractions.join(', ')})`
    );
    await clickContinue(page);

    // SCREEN TIME
    await waitScreen(page, 'screen-time');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'screen-time-entry', 'Screen time single-select screen entry');
    await clickOptionCard(page, cfg.screenTime);
    await rec.shot(
      page,
      'screen-time-selected',
      `Selected "${cfg.screenTime}" with Rega reaction bubble`
    );
    await clickContinue(page);

    // PEAK TIME
    await waitScreen(page, 'peak-time');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'peak-time-entry', 'Peak phone time multi-select screen entry');
    for (const pLabel of cfg.peak) {
      await clickOptionCard(page, pLabel);
    }
    await rec.shot(page, 'peak-time-selected', `Selected peak times (${cfg.peak.join(', ')})`);
    await clickContinue(page);

    // FEAR 1
    await waitScreen(page, 'fear-1');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'fear-1-entry', 'Fear 1 dotted 12-month calendar counting up');
    const calSurface = page.locator('button.calendar-hold-surface');
    const calBox = await calSurface.boundingBox();
    if (calBox) {
      await page.mouse.move(calBox.x + calBox.width / 2, calBox.y + calBox.height / 2);
      await page.mouse.down();
      await sleep(page, 450);
      await rec.shot(page, 'fear-1-holding', 'Fear 1 pressing and holding calendar to fast-forward');
      await sleep(page, 600);
      await page.mouse.up();
    }
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'fear-1-filled', 'Fear 1 calendar filled showing annual study time estimate');
    await clickContinue(page);

    // FEAR 2 (skipped for Under 3 hours)
    if (cfg.screenTime !== 'Under 3 hours') {
      await waitScreen(page, 'fear-2');
      await sleep(page, SETTLE_MS);
      await rec.shot(page, 'fear-2-entry', 'Fear 2 floating distraction bubbles pulling study dots away');
      await page.locator('.fear2-magnet-stage').click({ position: { x: 155, y: 105 } });
      await sleep(page, SETTLE_MS);
      await rec.shot(page, 'fear-2-cleared', 'Fear 2 after clicking container — floating bubbles fly away and disappear');
      await clickContinue(page);
    }

    // FEAR 3
    await waitScreen(page, 'fear-3');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'fear-3-entry', 'Fear 3 focus line broken by 3 active notification pings');
    const pingBtns = page.locator('button.ping-interrupt-btn');
    const pingCount = await pingBtns.count();
    for (let i = 0; i < pingCount; i++) {
      await pingBtns.nth(i).click();
      await sleep(page, 220);
    }
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'fear-3-silenced', 'Fear 3 after muting all 3 pings — steady green focus line restored');
    await clickContinue(page);

    // COMFORT
    await waitScreen(page, 'comfort');
    await sleep(page, 1100);
    await rec.shot(page, 'comfort-entry', 'Comfort screen with 5M+ student focus map lit up');
    await page.locator('button.crowd-beacon-btn').first().click();
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'comfort-cluster-toggled', 'Comfort screen after toggling a student cluster beacon');
    await clickContinue(page);

    // REGA PITCH
    await waitScreen(page, 'rega-pitch');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'rega-pitch-entry', 'Rega Pitch hero screen (deep-green backdrop, open-talk pose)');
    await page.locator('button.rega-tap-target').click();
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'rega-pitch-highfive', 'Rega Pitch after high-five tap (cheering pose)');
    await clickContinue(page);

    // HOW REGA HELPS
    await waitScreen(page, 'how-rega-helps');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'how-rega-helps-card1', 'How Rega Helps carousel Card 1 of 3 (Continue disabled)');
    await page.locator('button[aria-label="Next card"]').click();
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'how-rega-helps-card2', 'How Rega Helps carousel Card 2 of 3');
    await page.locator('button[aria-label="Next card"]').click();
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'how-rega-helps-card3', 'How Rega Helps carousel Card 3 of 3 (Continue enabled)');
    await clickContinue(page);

    // LOCK APPS
    await waitScreen(page, 'lock-apps');
    await sleep(page, SETTLE_MS);
    await rec.shot(
      page,
      'lock-apps-entry',
      expectDistractionsPro
        ? 'Lock Apps entry — YouTube shown as Allowed with "Pro: lectures only", study apps excluded'
        : 'Lock Apps entry before locking distraction tiles'
    );
    const lockTiles = page.locator('button.lock-app-tile');
    const tileCount = await lockTiles.count();
    for (let i = 0; i < tileCount; i++) {
      const tile = lockTiles.nth(i);
      const cls = (await tile.getAttribute('class')) || '';
      if (!cls.includes('lock-app-tile--locked') && !cls.includes('lock-app-tile--allowed')) {
        await tile.click();
        await sleep(page, 350);
      }
    }
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'lock-apps-locked', 'Lock Apps after locking required distractions (Continue enabled)');
    await clickContinue(page);

    // RELIEF
    await waitScreen(page, 'relief');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'relief-entry', 'Relief screen before activation ("Protect your year." with 1.3x shield)');
    const holdBtn = page.locator('button.shield-hold-btn-120');
    const holdBox = await holdBtn.boundingBox();
    if (!holdBox) throw new Error('Shield hold button boundingBox unavailable');
    await page.mouse.move(holdBox.x + holdBox.width / 2, holdBox.y + holdBox.height / 2);
    await page.mouse.down();
    await sleep(page, 500);
    await rec.shot(page, 'relief-holding', 'Relief screen mid-hold (~50% clockwise ring fill)');
    await sleep(page, 680);
    await page.mouse.up();
    await sleep(page, 1500); // Wait for bottom-to-top green wave to complete
    await rec.shot(page, 'relief-protected', 'Relief screen activated ("Your year, protected." with green shield)');
    await clickContinue(page);

    // GOAL
    await waitScreen(page, 'goal');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'goal-entry', 'Daily study goal dial entry (nothing preselected)');
    await page.locator('button.goal-stop-btn', { hasText: `${cfg.goal} hr` }).click();
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'goal-selected', `Selected ${cfg.goal} hr daily study goal with Rega reaction`);
    await clickContinue(page);

    // SCHEDULE
    await waitScreen(page, 'schedule');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'schedule-entry', 'Schedule screen entry (Morning enabled, post-home slots blurred)');
    await page
      .locator('button.home-by-chip', {
        hasText: new RegExp(`^${escapeRegExp(cfg.homeBy)}$`),
      })
      .click();
    await sleep(page, SETTLE_MS);
    await rec.shot(
      page,
      'schedule-suggested',
      `Schedule recomputed for "${cfg.homeBy}" with suggested slot selected`
    );
    await clickContinue(page);

    // YOUR MONTH
    await waitScreen(page, 'your-month');
    await sleep(page, 1200);
    await rec.shot(page, 'your-month-entry', `Your Month 30-day focus grid (${cfg.goal * 30} hours/month)`);
    await page.locator('button.milestone-pill').nth(1).click();
    await sleep(page, 1150);
    await rec.shot(page, 'your-month-14d', 'Your Month inspecting 14-day milestone pill');
    await clickContinue(page);

    // GIFT
    await waitScreen(page, 'gift');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'gift-entry', 'Gift screen entry before unwrapping');
    await page.locator('button.gift-box-btn').click();
    await sleep(page, 950);
    await rec.shot(page, 'gift-opened', 'Gift unwrapped revealing Day 1 Streak & Starter Badge card');
    await clickContinue(page);

    // PERMISSIONS
    await waitScreen(page, 'permissions');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'permissions-entry', 'Permissions screen entry (3 rows unallowed, Continue disabled)');
    const permBtns = page.locator('button.perm-btn');
    const permCount = await permBtns.count();
    for (let i = 0; i < permCount; i++) {
      await permBtns.nth(i).click();
      await sleep(page, 260);
    }
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'permissions-allowed', 'Permissions screen with all 3 permissions allowed');
    await clickContinue(page);

    // DEMO
    await waitScreen(page, 'demo');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'demo-entry', 'Demo simulated home screen with generic "Reels app" tile');
    await page.locator('.screen-footer button.btn-primary', { hasText: 'Open Reels app' }).click();
    await sleep(page, SETTLE_MS);
    await rec.shot(
      page,
      'demo-blocked',
      'Blocked overlay ("Reels app is blocked during focus") with celebrating Rega'
    );
    await page.locator('.block-overlay button.btn-primary', { hasText: 'Stay in Focus' }).click();

    // FOCUS TIMER
    await waitScreen(page, 'focus-timer');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'focus-timer-running', 'Focus Timer counting down from 02:00 on aurora backdrop');
    await page.locator('button.btn-pause-glass').click();
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'focus-timer-paused', 'Focus Timer paused state');
    await page.locator('button.btn-pause-glass').click();

    // Auto-advance to FIRST WIN
    await waitScreen(page, 'first-win', 15000);
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'first-win-entry', 'First Win celebration screen with Day 1 Badge');
    await page.locator('button.day1-win-badge').click();
    await sleep(page, 500);
    await rec.shot(page, 'first-win-celebrate', 'First Win confetti burst on tapping Day 1 Badge');
    await clickContinue(page);

    // PRO OFFER
    await waitScreen(page, 'pro-offer');
    await sleep(page, SETTLE_MS);
    await rec.shot(
      page,
      'pro-offer-entry',
      cfg.isNonSchool
        ? 'Pro Offer (₹1 trial) with lecture-safe first benefit line for non-school exams'
        : 'Pro Offer (₹1 trial) honest UPI paywall screen'
    );
    await page.locator('button', { hasText: 'Try for ₹1' }).first().click();
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'pro-offer-toast', 'Pro Offer showing "Demo only, no payment" toast');
  } finally {
    await context.close();
  }
}

/**
 * Helper to quickly navigate to a target screen during variant runs.
 */
async function fastNavigateTo(page, targetScreen, opts = {}) {
  await dismissFloatingNoteIfPresent(page);
  await page.locator('button.btn-primary', { hasText: 'Get Started' }).click();
  await waitScreen(page, 'rega-teaser');
  if (targetScreen === 'rega-teaser') return;

  await clickContinue(page);
  await waitScreen(page, 'reason');
  if (targetScreen === 'reason') return;

  await clickOptionCard(page, opts.reason || 'I get distracted too easily');
  await clickContinue(page);
  await waitScreen(page, 'pivot');
  if (targetScreen === 'pivot') return;

  const prep = opts.examPreparing || 'Yes';
  await clickOptionCard(page, prep);
  await clickContinue(page);

  if (prep === 'Yes') {
    await waitScreen(page, 'exam');
    if (targetScreen === 'exam') return;

    const examLabel = opts.examLabel || 'Class 10';
    await clickOptionCard(page, examLabel);
    await clickContinue(page);

    if (examLabel !== 'Other') {
      await waitScreen(page, 'exam-stats');
      if (targetScreen === 'exam-stats') return;
      await clickContinue(page);
    }

    const nonSchool = ['NEET', 'IIT JEE', 'UPSC', 'Other'].includes(examLabel);
    if (nonSchool) {
      await waitScreen(page, 'study-apps');
      if (targetScreen === 'study-apps') return;
      for (const app of opts.studyApps || ['YouTube lectures']) {
        await clickOptionCard(page, app);
      }
      await clickContinue(page);
    }
  }

  await waitScreen(page, 'distractions');
  if (targetScreen === 'distractions') return;
  for (const d of opts.distractions || ['Shorts and reels']) {
    await clickOptionCard(page, d);
  }
  await clickContinue(page);

  await waitScreen(page, 'screen-time');
  if (targetScreen === 'screen-time') return;
  await clickOptionCard(page, opts.screenTime || '3 to 6 hours');
  await clickContinue(page);

  await waitScreen(page, 'peak-time');
  if (targetScreen === 'peak-time') return;
  for (const p of opts.peak || ['Evenings']) {
    await clickOptionCard(page, p);
  }
  await clickContinue(page);

  await waitScreen(page, 'fear-1');
  if (targetScreen === 'fear-1') return;
  await clickContinue(page);

  if ((opts.screenTime || '3 to 6 hours') !== 'Under 3 hours') {
    await waitScreen(page, 'fear-2');
    if (targetScreen === 'fear-2') return;
    await clickContinue(page);
  }

  await waitScreen(page, 'fear-3');
  if (targetScreen === 'fear-3') return;
  await clickContinue(page);

  await waitScreen(page, 'comfort');
  if (targetScreen === 'comfort') return;
  await clickContinue(page);

  await waitScreen(page, 'rega-pitch');
  if (targetScreen === 'rega-pitch') return;
  await clickContinue(page);

  await waitScreen(page, 'how-rega-helps');
  if (targetScreen === 'how-rega-helps') return;
  await page.locator('button[aria-label="Next card"]').click();
  await sleep(page, 260);
  await page.locator('button[aria-label="Next card"]').click();
  await sleep(page, 260);
  await clickContinue(page);

  await waitScreen(page, 'lock-apps');
  if (targetScreen === 'lock-apps') return;
  const lockTiles = page.locator('button.lock-app-tile');
  const count = await lockTiles.count();
  for (let i = 0; i < count; i++) {
    const cls = (await lockTiles.nth(i).getAttribute('class')) || '';
    if (!cls.includes('lock-app-tile--locked') && !cls.includes('lock-app-tile--allowed')) {
      await lockTiles.nth(i).click();
      await sleep(page, 200);
    }
  }
  await clickContinue(page);

  await waitScreen(page, 'relief');
  if (targetScreen === 'relief') return;
  const holdBtn = page.locator('button.shield-hold-btn-120');
  const box = await holdBtn.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await sleep(page, 1120);
  await page.mouse.up();
  await sleep(page, 350);
  await clickContinue(page);

  await waitScreen(page, 'goal');
  if (targetScreen === 'goal') return;
  await page.locator('button.goal-stop-btn', { hasText: `${opts.goal || 4} hr` }).click();
  await sleep(page, 300);
  await clickContinue(page);

  await waitScreen(page, 'schedule');
  if (targetScreen === 'schedule') return;
  await page
    .locator('button.home-by-chip', {
      hasText: new RegExp(`^${escapeRegExp(opts.homeBy || '4 PM')}$`),
    })
    .click();
  await sleep(page, 300);
  await clickContinue(page);

  await waitScreen(page, 'your-month');
  if (targetScreen === 'your-month') return;
  await clickContinue(page);

  await waitScreen(page, 'gift');
  if (targetScreen === 'gift') return;
  await page.locator('button.gift-box-btn').click();
  await sleep(page, 500);
  await clickContinue(page);

  await waitScreen(page, 'permissions');
  if (targetScreen === 'permissions') return;
  await page.locator('button.perm-not-now-btn').click();
  await sleep(page, 250);
  await clickContinue(page);

  await waitScreen(page, 'demo');
  if (targetScreen === 'demo') return;
  await page.locator('.screen-footer button.btn-primary', { hasText: 'Open Reels app' }).click();
  await sleep(page, 350);
  await page.locator('.block-overlay button.btn-primary', { hasText: 'Stay in Focus' }).click();

  await waitScreen(page, 'focus-timer');
  if (targetScreen === 'focus-timer') return;
  await waitScreen(page, 'first-win', 15000);
  if (targetScreen === 'first-win') return;
  await clickContinue(page);

  await waitScreen(page, 'pro-offer');
}

// ---------------- VARIANT RUNS ----------------

async function runVariantReasons(browser) {
  const rec = createRunRecorder('reasons');
  const { context, page } = await startFreshSession(browser);
  try {
    await fastNavigateTo(page, 'reason');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'reason-entry', 'Reason screen entry before choosing');

    const reasons = [
      'I get distracted too easily',
      'I want to study more',
      'Someone suggested it',
      'Just exploring',
    ];
    for (const r of reasons) {
      await clickOptionCard(page, r);
      await rec.shot(page, `reason-${slugify(r)}`, `Reason "${r}" selected with Rega reaction`);
    }
  } finally {
    await context.close();
  }
}

async function runVariantExamReactions(browser) {
  const rec = createRunRecorder('exam-reactions');
  const { context, page } = await startFreshSession(browser);
  try {
    await fastNavigateTo(page, 'exam');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'exam-entry', 'Exam screen entry before choosing');

    const exams = [
      'Class 10',
      'Class 11',
      'Class 12',
      'NEET',
      'IIT JEE',
      'UPSC',
      'Other',
    ];
    for (const ex of exams) {
      await clickOptionCard(page, ex);
      await rec.shot(page, `exam-${slugify(ex)}`, `Exam "${ex}" selected with Rega reaction`);
    }
  } finally {
    await context.close();
  }
}

async function runVariantScreenTime(browser) {
  const rec = createRunRecorder('screen-time');
  const bands = [
    'Under 3 hours',
    '3 to 6 hours',
    '6 to 9 hours',
    '9 to 12 hours',
    '12+ hours',
  ];

  for (const band of bands) {
    const slug = slugify(band);
    const { context, page } = await startFreshSession(browser);
    try {
      await fastNavigateTo(page, 'screen-time');
      await sleep(page, SETTLE_MS);
      await clickOptionCard(page, band);
      await rec.shot(
        page,
        `screen-time-${slug}-reaction`,
        `Screen time "${band}" selected with Rega reaction`
      );
      await clickContinue(page);

      await waitScreen(page, 'peak-time');
      await clickOptionCard(page, 'Evenings');
      await clickContinue(page);

      await waitScreen(page, 'fear-1');
      // Wait for count-up animation (3.6s) to finish so final month figure is crisp
      await sleep(page, 3800);
      await rec.shot(
        page,
        `screen-time-${slug}-fear1`,
        `Fear 1 annual study-time calendar for "${band}"`
      );

      if (band !== 'Under 3 hours') {
        await clickContinue(page);
        await waitScreen(page, 'fear-2');
        await sleep(page, SETTLE_MS);
        await rec.shot(
          page,
          `screen-time-${slug}-fear2`,
          `Fear 2 floating distractions screen shown for "${band}"`
        );
      }
    } finally {
      await context.close();
    }
  }
}

async function runVariantPeakTime(browser) {
  const rec = createRunRecorder('peak-time');
  const peakOptions = [
    'Right after waking up',
    'After school or classes',
    'Evenings',
    'Late at night',
  ];

  // Capture each of the 4 peak options individually selected
  const { context, page } = await startFreshSession(browser);
  try {
    await fastNavigateTo(page, 'peak-time');
    await sleep(page, SETTLE_MS);
    let prev = null;
    for (const opt of peakOptions) {
      if (prev) {
        await clickOptionCard(page, prev); // uncheck previous so each shot highlights one option cleanly
      }
      await clickOptionCard(page, opt);
      await rec.shot(page, `peak-${slugify(opt)}`, `Peak time option "${opt}" selected`);
      prev = opt;
    }
  } finally {
    await context.close();
  }

  // Resulting suggested schedule for waking-only
  {
    const { context: ctxW, page: pageW } = await startFreshSession(browser);
    try {
      await fastNavigateTo(pageW, 'schedule', {
        peak: ['Right after waking up'],
      });
      await sleep(pageW, SETTLE_MS);
      await pageW.locator('button.home-by-chip', { hasText: /^4 PM$/ }).click();
      await sleep(pageW, SETTLE_MS);
      await rec.shot(
        pageW,
        'schedule-from-waking-only',
        'Schedule with waking-only peak (4 PM home-by) — Morning 6 to 8 AM suggested'
      );
    } finally {
      await ctxW.close();
    }
  }

  // Resulting suggested schedule for lateNight-only
  {
    const { context: ctxL, page: pageL } = await startFreshSession(browser);
    try {
      await fastNavigateTo(pageL, 'schedule', {
        peak: ['Late at night'],
      });
      await sleep(pageL, SETTLE_MS);
      await pageL.locator('button.home-by-chip', { hasText: /^4 PM$/ }).click();
      await sleep(pageL, SETTLE_MS);
      await rec.shot(
        pageL,
        'schedule-from-latenight-only',
        'Schedule with lateNight-only peak (4 PM home-by) — last slot 9 to 11 PM suggested'
      );
    } finally {
      await ctxL.close();
    }
  }
}

async function runVariantSchedule(browser) {
  const rec = createRunRecorder('schedule');
  const { context, page } = await startFreshSession(browser);
  try {
    await fastNavigateTo(page, 'schedule', {
      peak: ['After school or classes', 'Evenings'],
    });
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'schedule-entry-blurred', 'Schedule screen before picking home-by time');

    const homeTimes = ['3 PM', '4 PM', '5 PM', '6 PM+'];
    for (const ht of homeTimes) {
      await page
        .locator('button.home-by-chip', {
          hasText: new RegExp(`^${escapeRegExp(ht)}$`),
        })
        .click();
      await sleep(page, SETTLE_MS);
      await rec.shot(
        page,
        `schedule-home-by-${slugify(ht)}`,
        `Schedule for home-by "${ht}" showing recomputed 2-hour slots and suggested first slot`
      );
    }
  } finally {
    await context.close();
  }
}

async function runVariantGoal(browser) {
  const rec = createRunRecorder('goal');
  const { context, page } = await startFreshSession(browser);
  try {
    await fastNavigateTo(page, 'goal');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'goal-entry', 'Goal screen entry before choosing');

    for (const hrs of [2, 4, 6, 8]) {
      await page.locator('button.goal-stop-btn', { hasText: `${hrs} hr` }).click();
      await sleep(page, SETTLE_MS);
      await rec.shot(
        page,
        `goal-${hrs}hr`,
        `Daily study goal ${hrs} hr selected with Rega reaction bubble`
      );
    }
  } finally {
    await context.close();
  }
}

async function runVariantPermissions(browser) {
  const rec = createRunRecorder('permissions');
  const { context, page } = await startFreshSession(browser);
  try {
    await fastNavigateTo(page, 'permissions');
    await sleep(page, SETTLE_MS);
    await rec.shot(page, 'permissions-entry', 'Permissions screen entry (Continue disabled)');

    // 1. Tap "Not now" -> fallback line + Continue enabled
    await page.locator('button.perm-not-now-btn').click();
    await sleep(page, SETTLE_MS);
    await rec.shot(
      page,
      'permissions-not-now-fallback',
      'Permissions after tapping "Not now" — shows Settings fallback line and enables Continue'
    );

    // 2. Allow all 3 permissions
    const permBtns = page.locator('button.perm-btn');
    const count = await permBtns.count();
    for (let i = 0; i < count; i++) {
      await permBtns.nth(i).click();
      await sleep(page, 260);
    }
    await sleep(page, SETTLE_MS);
    await rec.shot(
      page,
      'permissions-all-allowed',
      'Permissions with all 3 rows toggled to Allowed and Rega cheering'
    );
  } finally {
    await context.close();
  }
}

async function runVariantPaywall(browser) {
  const rec = createRunRecorder('paywall');

  // 1. Non-self-study offer (Class 10 school path)
  {
    const { context, page } = await startFreshSession(browser);
    try {
      await fastNavigateTo(page, 'pro-offer', {
        examPreparing: 'Yes',
        examLabel: 'Class 10',
      });
      await sleep(page, SETTLE_MS);
      await rec.shot(
        page,
        'paywall-non-self-study',
        'Paywall offer for school exam path (Class 10) with standard focus benefits'
      );
    } finally {
      await context.close();
    }
  }

  // 2. Self-study / non-school offer (NEET path with Pro lecture benefit line)
  {
    const { context, page } = await startFreshSession(browser);
    try {
      await fastNavigateTo(page, 'pro-offer', {
        examPreparing: 'Yes',
        examLabel: 'NEET',
        studyApps: ['YouTube lectures', 'PDFs and Drive'],
        distractions: ['Shorts and reels', 'YouTube videos'],
      });
      await sleep(page, SETTLE_MS);
      await rec.shot(
        page,
        'paywall-self-study-pro-lectures',
        'Paywall offer for non-school self-study path (NEET) leading with lecture-safe Pro benefit line'
      );
    } finally {
      await context.close();
    }
  }
}

function loadExistingIndexRecords(excludeRunsSet) {
  const indexPath = path.join(SCREENSHOTS_ROOT, 'INDEX.md');
  if (!fs.existsSync(indexPath)) return;
  const content = fs.readFileSync(indexPath, 'utf8');
  const rowRegex = /^\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*(.+?)\s*\|$/gm;
  let match;
  while ((match = rowRegex.exec(content)) !== null) {
    const [, run, file, screen, note] = match;
    if (!excludeRunsSet.has(run)) {
      indexRecords.push({ run, file, screen, note });
      runCounts.set(run, (runCounts.get(run) || 0) + 1);
    }
  }
}

const CANONICAL_RUN_ORDER = [
  'class10',
  'class11',
  'class12',
  'neet',
  'jee',
  'upsc',
  'other',
  'no-exam',
  'reasons',
  'exam-reactions',
  'screen-time',
  'peak-time',
  'schedule',
  'goal',
  'permissions',
  'paywall',
];

function writeIndexMarkdown() {
  const orderedRuns = [
    ...CANONICAL_RUN_ORDER.filter((r) => runCounts.has(r)),
    ...Array.from(runCounts.keys()).filter((r) => !CANONICAL_RUN_ORDER.includes(r)),
  ];

  const orderedRecords = [...indexRecords].sort((a, b) => {
    const ia = orderedRuns.indexOf(a.run);
    const ib = orderedRuns.indexOf(b.run);
    if (ia !== ib) return ia - ib;
    return a.file.localeCompare(b.file);
  });

  const lines = [
    '# Regain Onboarding Prototype — Screenshot Index',
    '',
    `Total screenshots captured: **${orderedRecords.length}** across **${orderedRuns.length}** runs (\`390×844\` @ \`2x\`).`,
    '',
    '## Summary by Run',
    '',
    '| Run | Files Captured |',
    '| --- | ---: |',
  ];

  for (const run of orderedRuns) {
    lines.push(`| \`${run}\` | ${runCounts.get(run) || 0} |`);
  }

  lines.push(
    '',
    '## All Captured Files',
    '',
    '| Run | File | Screen | Note |',
    '| --- | --- | --- | --- |'
  );

  for (const rec of orderedRecords) {
    lines.push(
      `| \`${rec.run}\` | \`${rec.file}\` | \`${rec.screen}\` | ${rec.note} |`
    );
  }

  lines.push('');
  fs.writeFileSync(path.join(SCREENSHOTS_ROOT, 'INDEX.md'), lines.join('\n'), 'utf8');
}

function buildZipArchive() {
  if (fs.existsSync(ZIP_OUTPUT)) {
    fs.unlinkSync(ZIP_OUTPUT);
  }

  if (process.platform === 'win32') {
    try {
      execFileSync(
        'powershell.exe',
        [
          '-NoProfile',
          '-Command',
          `$ProgressPreference = 'SilentlyContinue'; Compress-Archive -Path "${SCREENSHOTS_ROOT}\\*" -DestinationPath "${ZIP_OUTPUT}" -Force`,
        ],
        { stdio: 'inherit' }
      );
      return;
    } catch (err) {
      throw new Error(`Failed to create screenshots.zip: ${err.message}`);
    }
  } else {
    execFileSync('zip', ['-r', '-q', ZIP_OUTPUT, '.'], {
      cwd: SCREENSHOTS_ROOT,
      stdio: 'inherit',
    });
  }
}

async function runStep(label, fn) {
  process.stdout.write(`▶ Running ${label} ... `);
  const t0 = Date.now();
  try {
    await fn();
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`done (${runCounts.get(label) || 0} shots, ${secs}s)`);
  } catch (err) {
    console.log('FAILED');
    console.error(`  ✗ ${label}: ${err.message}`);
    failures.push({ run: label, reason: err.message });
  }
}

async function main() {
  // Fast preflight reachability check so unreachable server fails immediately instead of 16x timeouts
  const preflight = await fetch(BASE_URL, { signal: AbortSignal.timeout(3000) });
  if (!preflight.ok) {
    throw new Error(`Dev server at ${BASE_URL} returned HTTP ${preflight.status}`);
  }

  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlySet = onlyArg
    ? new Set(
        onlyArg
          .slice('--only='.length)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    : null;

  if (!onlySet) {
    // Clean previous screenshots output for a deterministic full run
    if (fs.existsSync(SCREENSHOTS_ROOT)) {
      fs.rmSync(SCREENSHOTS_ROOT, { recursive: true, force: true });
    }
    fs.mkdirSync(SCREENSHOTS_ROOT, { recursive: true });
  } else {
    fs.mkdirSync(SCREENSHOTS_ROOT, { recursive: true });
    loadExistingIndexRecords(onlySet);
    for (const runName of onlySet) {
      const dir = path.join(SCREENSHOTS_ROOT, runName);
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
  }

  const shouldRun = (name) => !onlySet || onlySet.has(name);

  const fullRuns = [
    {
      runName: 'class10',
      reason: 'I get distracted too easily',
      examPreparing: 'Yes',
      examLabel: 'Class 10',
      hasStats: true,
      isNonSchool: false,
      distractions: ['Shorts and reels', 'Notifications'],
      screenTime: '3 to 6 hours',
      peak: ['After school or classes', 'Evenings'],
      goal: 4,
      homeBy: '4 PM',
    },
    {
      runName: 'class11',
      reason: 'I get distracted too easily',
      examPreparing: 'Yes',
      examLabel: 'Class 11',
      hasStats: true,
      isNonSchool: false,
      distractions: ['Shorts and reels', 'Notifications'],
      screenTime: '3 to 6 hours',
      peak: ['After school or classes', 'Evenings'],
      goal: 4,
      homeBy: '4 PM',
    },
    {
      runName: 'class12',
      reason: 'I get distracted too easily',
      examPreparing: 'Yes',
      examLabel: 'Class 12',
      hasStats: true,
      isNonSchool: false,
      distractions: ['Shorts and reels', 'Notifications'],
      screenTime: '3 to 6 hours',
      peak: ['After school or classes', 'Evenings'],
      goal: 4,
      homeBy: '4 PM',
    },
    {
      runName: 'neet',
      reason: 'I get distracted too easily',
      examPreparing: 'Yes',
      examLabel: 'NEET',
      hasStats: true,
      isNonSchool: true,
      studyApps: ['YouTube lectures', 'PDFs and Drive'],
      distractions: ['Shorts and reels', 'YouTube videos'],
      screenTime: '3 to 6 hours',
      peak: ['After school or classes', 'Evenings'],
      goal: 6,
      homeBy: '4 PM',
    },
    {
      runName: 'jee',
      reason: 'I get distracted too easily',
      examPreparing: 'Yes',
      examLabel: 'IIT JEE',
      hasStats: true,
      isNonSchool: true,
      studyApps: ['PDFs and Drive'],
      distractions: ['Shorts and reels', 'YouTube videos'],
      screenTime: '3 to 6 hours',
      peak: ['After school or classes', 'Evenings'],
      goal: 6,
      homeBy: '3 PM',
    },
    {
      runName: 'upsc',
      reason: 'I want to study more',
      examPreparing: 'Yes',
      examLabel: 'UPSC',
      hasStats: true,
      isNonSchool: true,
      studyApps: ['YouTube lectures'],
      distractions: ['Notifications', 'YouTube videos'],
      screenTime: '6 to 9 hours',
      peak: ['Evenings'],
      goal: 6,
      homeBy: 'I study at home',
    },
    {
      runName: 'other',
      reason: 'I get distracted too easily',
      examPreparing: 'Yes',
      examLabel: 'Other',
      hasStats: false,
      isNonSchool: true,
      studyApps: ['PDFs and Drive', 'Test-series apps'],
      distractions: ['Shorts and reels', 'Texting'],
      screenTime: '3 to 6 hours',
      peak: ['Evenings'],
      goal: 4,
      homeBy: '4 PM',
    },
    {
      runName: 'no-exam',
      reason: 'I get distracted too easily',
      examPreparing: 'No',
      hasStats: false,
      isNonSchool: false,
      distractions: ['Shorts and reels', 'Notifications'],
      screenTime: '3 to 6 hours',
      peak: ['After school or classes', 'Evenings'],
      goal: 4,
      homeBy: '4 PM',
    },
  ];

  const browser = await chromium.launch({ headless: true });

  try {
    for (const cfg of fullRuns) {
      if (shouldRun(cfg.runName)) {
        await runStep(cfg.runName, () => executeFullRun(browser, cfg));
      }
    }

    if (shouldRun('reasons')) await runStep('reasons', () => runVariantReasons(browser));
    if (shouldRun('exam-reactions'))
      await runStep('exam-reactions', () => runVariantExamReactions(browser));
    if (shouldRun('screen-time'))
      await runStep('screen-time', () => runVariantScreenTime(browser));
    if (shouldRun('peak-time'))
      await runStep('peak-time', () => runVariantPeakTime(browser));
    if (shouldRun('schedule'))
      await runStep('schedule', () => runVariantSchedule(browser));
    if (shouldRun('goal')) await runStep('goal', () => runVariantGoal(browser));
    if (shouldRun('permissions'))
      await runStep('permissions', () => runVariantPermissions(browser));
    if (shouldRun('paywall'))
      await runStep('paywall', () => runVariantPaywall(browser));
  } finally {
    await browser.close();
  }

  writeIndexMarkdown();
  buildZipArchive();

  console.log('\n================ CAPTURE SUMMARY ================');
  let grandTotal = 0;
  const orderedSummaryRuns = [
    ...CANONICAL_RUN_ORDER.filter((r) => runCounts.has(r)),
    ...Array.from(runCounts.keys()).filter((r) => !CANONICAL_RUN_ORDER.includes(r)),
  ];
  for (const run of orderedSummaryRuns) {
    const count = runCounts.get(run) || 0;
    console.log(`  ${run.padEnd(18)} : ${count} files`);
    grandTotal += count;
  }
  console.log('-------------------------------------------------');
  console.log(`  TOTAL CAPTURED     : ${grandTotal} files`);
  console.log(`  INDEX              : ${path.join(SCREENSHOTS_ROOT, 'INDEX.md')}`);
  console.log(`  ARCHIVE            : ${ZIP_OUTPUT}`);
  if (failures.length === 0) {
    console.log('  FAILURES           : 0 (all runs succeeded)');
  } else {
    console.log(`  FAILURES           : ${failures.length}`);
    for (const f of failures) {
      console.log(`    - ${f.run}: ${f.reason}`);
    }
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
