(() => {
  'use strict';

  const DEFAULT_CONFIG = {
    affiliateUrl: 'https://5dfpartners.idevaffiliate.com/144-41.html',
    becomeAffiliateUrl: 'https://5dfpartners.idevaffiliate.com/144-39.html',
    giftHubUrl: 'https://5dollarfriday.com/12-gifts-of-christmas-all-days/',
    eventStartIso: '2026-12-25T05:00:00Z', // Dec 25, 2026 00:00 EST
    eventDays: 12,
    doubleOptIn: false,
  };

  let appConfig = { ...DEFAULT_CONFIG };

  const ICON_SVGS = [
    '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="10" width="18" height="11" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M2 6.5h20v3.5H2zM12 6.5V21" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 6.5C10.5 3.6 7.4 3.2 7 4.9c-.3 1.4 2.4 1.6 5 1.6Zm0 0c1.5-2.9 4.6-3.3 5-1.6.3 1.4-2.4 1.6-5 1.6Z" stroke="currentColor" stroke-width="1.5"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l1.9 5.3L19.2 10l-5.3 1.9L12 17.2l-1.9-5.3L4.8 10l5.3-1.7L12 3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3L6.5 11H10l-4.5 7H18.5L14 11h3.5L12 3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 18v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 16.5c-1.5 1.3-2 4.5-2 4.5s3.2-.5 4.5-2c.8-.9.8-2.1 0-2.9-.8-.8-2-.8-2.5.4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 15l-3-3c2-4.2 5.4-7.5 10.5-9-.5 5.1-3.8 8.5-7.5 12Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="15" cy="9" r="1.4" fill="currentColor"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M13 2L4.5 13H11l-1 9 9.5-11H13l0-9Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="2.6" stroke="currentColor" stroke-width="1.5"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.5l2.6 5.6 6.2.8-4.5 4.3 1.2 6.1L12 16.3l-5.5 3 1.2-6.1-4.5-4.3 6.2-.8L12 2.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M6.5 4.5h11l3.5 5L12 20 3 9.5l3.5-5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 9.5h18M9.5 4.5L8 9.5 12 20l4-10.5-1.5-5" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12.5 2.5c.8 4-2.5 5.6-2.5 9 0 1.4 1 2.5 2.5 2.5s2.5-1.1 2.5-2.5c2 1.8 3 4 3 6A6 6 0 1 1 6 17.5c0-4 3.2-6.6 4.2-10 .6-1.9 1.1-3.5 2.3-5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 6H4.5a2 2 0 0 0 0 4H7M17 6h2.5a2 2 0 0 1 0 4H17M12 14v4M8.5 20h7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none"><path d="M3 8.5l4.5 3.5L12 5.5l4.5 6.5L21 8.5l-1.8 10H4.8L3 8.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 21h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  ];

  const GIFT_DAYS = [
    { day: 1, dateLabel: 'Dec 25', value: '$50–$240+ Value', glyph: ICON_SVGS[0] },
    { day: 2, dateLabel: 'Dec 26', value: '$50–$240+ Value', glyph: ICON_SVGS[1] },
    { day: 3, dateLabel: 'Dec 27', value: '$50–$240+ Value', glyph: ICON_SVGS[2] },
    { day: 4, dateLabel: 'Dec 28', value: '$50–$240+ Value', glyph: ICON_SVGS[3] },
    { day: 5, dateLabel: 'Dec 29', value: '$50–$240+ Value', glyph: ICON_SVGS[4] },
    { day: 6, dateLabel: 'Dec 30', value: '$50–$240+ Value', glyph: ICON_SVGS[5] },
    { day: 7, dateLabel: 'Dec 31', value: '$50–$240+ Value', glyph: ICON_SVGS[6] },
    { day: 8, dateLabel: 'Jan 1', value: '$50–$240+ Value', glyph: ICON_SVGS[7] },
    { day: 9, dateLabel: 'Jan 2', value: '$50–$240+ Value', glyph: ICON_SVGS[8] },
    { day: 10, dateLabel: 'Jan 3', value: '$50–$240+ Value', glyph: ICON_SVGS[9] },
    { day: 11, dateLabel: 'Jan 4', value: '$50–$240+ Value', glyph: ICON_SVGS[10] },
    { day: 12, dateLabel: 'Jan 5', value: '$50–$240+ Value', glyph: ICON_SVGS[11] },
  ];

  // Parse URL tracking parameters
  const params = new URLSearchParams(window.location.search);
  const tracking = {
    utmSource: params.get('utm_source') || '',
    utmMedium: params.get('utm_medium') || '',
    utmCampaign: params.get('utm_campaign') || '',
    ref: params.get('ref') || params.get('aid') || params.get('sponsor') || '',
  };

  // Pre-fill email if passed via ?email=
  const prefillEmail = params.get('email');
  if (prefillEmail) {
    const emailInput = document.getElementById('email');
    if (emailInput) emailInput.value = prefillEmail;
  }

  function applyConfigLinks() {
    document.querySelectorAll('[data-link="affiliate"]').forEach((el) => {
      el.setAttribute('href', appConfig.affiliateUrl);
    });
    document.querySelectorAll('[data-link="become-affiliate"]').forEach((el) => {
      el.setAttribute('href', appConfig.becomeAffiliateUrl);
    });
    document.querySelectorAll('[data-link="gift-hub"]').forEach((el) => {
      el.setAttribute('href', appConfig.giftHubUrl);
    });
  }

  async function loadServerConfig() {
    try {
      const res = await fetch('/api/config', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      appConfig = { ...appConfig, ...data };
      applyConfigLinks();
      renderCountdown();
      renderAdventGrid();
    } catch {
      // Fallback to defaults silently
    }
  }

  function getEventTimeline() {
    const startMs = Date.parse(appConfig.eventStartIso);
    const dayMs = 24 * 60 * 60 * 1000;
    const endMs = startMs + appConfig.eventDays * dayMs;
    const nowMs = Date.now();

    if (nowMs < startMs) {
      return { phase: 'before', currentDay: 0, targetMs: startMs, remainingMs: startMs - nowMs };
    }
    if (nowMs < endMs) {
      const dayIndex = Math.floor((nowMs - startMs) / dayMs) + 1;
      const nextUnwrapMs = startMs + dayIndex * dayMs;
      return {
        phase: 'live',
        currentDay: dayIndex,
        targetMs: nextUnwrapMs,
        remainingMs: Math.max(0, nextUnwrapMs - nowMs),
      };
    }
    return { phase: 'ended', currentDay: appConfig.eventDays + 1, targetMs: endMs, remainingMs: 0 };
  }

  function pad(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function renderCountdown() {
    const timeline = getEventTimeline();
    const labelEl = document.getElementById('countdownLabel');
    const phaseEl = document.getElementById('countdownPhase');
    const navStatusText = document.getElementById('navStatusText');
    const dEl = document.getElementById('cdDays');
    const hEl = document.getElementById('cdHours');
    const mEl = document.getElementById('cdMins');
    const sEl = document.getElementById('cdSecs');

    if (timeline.phase === 'before') {
      labelEl.textContent = 'Countdown to Day 1 Unwrap (Dec 25)';
      phaseEl.textContent = 'Starting Soon';
      navStatusText.textContent = 'Starts Dec 25';
    } else if (timeline.phase === 'live') {
      labelEl.textContent = `Day ${timeline.currentDay} of ${appConfig.eventDays} Live — Window Closes In`;
      phaseEl.textContent = 'Live Now';
      navStatusText.textContent = `Day ${timeline.currentDay} Live`;
    } else {
      labelEl.textContent = '12 Gifts Event Has Concluded';
      phaseEl.textContent = 'Replay / Archive';
      navStatusText.textContent = 'Event Hub';
    }

    const totalSec = Math.floor(timeline.remainingMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    dEl.textContent = pad(days);
    hEl.textContent = pad(hours);
    mEl.textContent = pad(mins);
    sEl.textContent = pad(secs);
  }

  function scrollToOptin() {
    const claim = document.getElementById('claim');
    const card = claim?.querySelector('.optin-card');
    if (claim) {
      claim.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (card) {
      card.classList.remove('pulse-highlight');
      void card.offsetWidth;
      card.classList.add('pulse-highlight');
      setTimeout(() => card.classList.remove('pulse-highlight'), 1800);
    }
    const emailInput = document.getElementById('email');
    if (emailInput && document.getElementById('optinFormView')?.hidden === false) {
      setTimeout(() => emailInput.focus({ preventScroll: true }), 450);
    }
  }

  function renderAdventGrid() {
    const grid = document.getElementById('adventGrid');
    if (!grid) return;
    const timeline = getEventTimeline();

    grid.innerHTML = '';
    for (const item of GIFT_DAYS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-card glass-panel';
      btn.setAttribute('data-tilt-card', '');

      let stateClass = '';
      let statusLabel = 'Locked';
      let actionText = 'Remind me →';

      if (timeline.phase === 'before') {
        if (item.day === 1) {
          stateClass = 'is-next';
          statusLabel = 'Next Up';
          actionText = 'Set Day 1 Alert →';
        }
      } else if (timeline.phase === 'live') {
        if (item.day === timeline.currentDay) {
          stateClass = 'is-live';
          statusLabel = 'Live Today';
          actionText = 'Unwrap Now →';
        } else if (item.day < timeline.currentDay) {
          stateClass = 'is-expired';
          statusLabel = 'Closed';
          actionText = '24h window ended';
        } else if (item.day === timeline.currentDay + 1) {
          stateClass = 'is-next';
          statusLabel = 'Tomorrow';
          actionText = 'Get alert →';
        }
      } else {
        stateClass = 'is-expired';
        statusLabel = 'Unwrapped';
        actionText = 'View Hub →';
      }

      if (stateClass) btn.classList.add(stateClass);

      btn.innerHTML = `
        <div class="day-top">
          <span class="day-number">DAY ${String(item.day).padStart(2, '0')}</span>
          <span class="day-status">${statusLabel}</span>
        </div>
        <div class="day-center">
          <span class="day-gift-glyph" aria-hidden="true">${item.glyph}</span>
          <div>
            <div class="day-date">${item.dateLabel}</div>
            <div class="day-value">${item.value}</div>
          </div>
        </div>
        <div class="day-footer">
          <span>${actionText}</span>
          <span>${stateClass === 'is-expired' ? '' : 'FREE'}</span>
        </div>
      `;

      btn.addEventListener('click', () => {
        if (stateClass === 'is-live' || timeline.phase === 'ended') {
          window.open(appConfig.affiliateUrl, '_blank', 'noopener,noreferrer');
        } else {
          scrollToOptin();
        }
      });

      grid.appendChild(btn);
    }

    bindTiltCards();
  }

  // 3D pointer tilt (scrolltide.co)
  function bindTiltCards() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    document.querySelectorAll('[data-tilt-card]').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateZ(4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0)';
      });
    });
  }

  // Brevo Opt-In Form Submission
  function setupForm() {
    const form = document.getElementById('optinForm');
    const submitBtn = document.getElementById('submitBtn');
    const submitLabel = document.getElementById('submitBtnLabel');
    const errorEl = document.getElementById('formError');
    const formView = document.getElementById('optinFormView');
    const successView = document.getElementById('optinSuccessView');
    const successTitle = document.getElementById('successTitle');
    const successDesc = document.getElementById('successDesc');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorEl.hidden = true;

      const email = form.email.value.trim();
      const firstName = form.firstName.value.trim();
      const website = form.website.value;

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        errorEl.textContent = 'Please enter a valid email address.';
        errorEl.hidden = false;
        form.email.focus();
        return;
      }

      submitBtn.disabled = true;
      submitLabel.textContent = 'Saving your spot…';

      try {
        const res = await fetch('/api/optin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            firstName,
            website,
            source: '12-gifts-of-christmas-lander',
            ...tracking,
          }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.ok) {
          errorEl.textContent =
            data.error || 'Something went wrong while subscribing. Please try again.';
          errorEl.hidden = false;
          submitBtn.disabled = false;
          submitLabel.textContent = 'Unlock My 12 Free Gifts';
          return;
        }

        if (data.redirectUrl) {
          appConfig.affiliateUrl = data.redirectUrl;
          applyConfigLinks();
        }

        if (data.mode === 'double_optin') {
          successTitle.textContent = 'Check Your Inbox to Confirm!';
          successDesc.textContent =
            'We just sent a confirmation link to your email. Click it to lock in your daily 12 Gifts alerts — or head to the official event page right now.';
        } else if (data.mode === 'already_subscribed') {
          successTitle.textContent = 'Welcome Back — You’re All Set!';
          successDesc.textContent =
            'Your email is already on the 12 Gifts reminder list. Jump right in to bookmark the page and unwrap each daily gift!';
        }

        formView.hidden = true;
        successView.hidden = false;
      } catch {
        errorEl.textContent = 'Network error. Please check your connection and try again.';
        errorEl.hidden = false;
        submitBtn.disabled = false;
        submitLabel.textContent = 'Unlock My 12 Free Gifts';
      }
    });
  }

  // Privacy Modal
  function setupModal() {
    const modal = document.getElementById('privacyModal');
    const openBtn = document.getElementById('openPrivacyBtn');
    const closeBtn = document.getElementById('closePrivacyBtn');
    if (!modal || !openBtn || !closeBtn) return;

    const close = () => {
      modal.hidden = true;
      modal.setAttribute('aria-hidden', 'true');
    };

    openBtn.addEventListener('click', () => {
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
    });

    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) close();
    });
  }

  // Subtle Snowfall Canvas
  function initSnow() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('snowCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = Math.min(58, Math.floor(width / 24));
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2 + 0.7,
      speedY: Math.random() * 0.55 + 0.2,
      speedX: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.42 + 0.14,
    }));

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.speedX;
        if (f.y > height + 4) {
          f.y = -4;
          f.x = Math.random() * width;
        }
        if (f.x < -4) f.x = width + 4;
        if (f.x > width + 4) f.x = -4;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.82, f.alpha + 0.25)})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    tick();
  }

  // Boot
  applyConfigLinks();
  renderCountdown();
  renderAdventGrid();
  setupForm();
  setupModal();
  initSnow();
  loadServerConfig();

  setInterval(renderCountdown, 1000);
})();
