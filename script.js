  /* ============================================
       NAV SCROLL EFFECT
    ============================================ */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
      navbar.style.background = window.scrollY > 50
        ? 'rgba(255,255,255,0.98)'
        : 'rgba(255,255,255,0.9)';
    });

    /* ============================================
       HAMBURGER (mobile)
    ============================================ */
    document.getElementById('ham').addEventListener('click', () => {
      const links = document.querySelector('.nav-links');
      links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
      links.style.flexDirection = 'column';
      links.style.position = 'absolute';
      links.style.top = '70px';
      links.style.left = '0'; links.style.right = '0';
      links.style.background = 'rgba(255,255,255,0.98)';
      links.style.padding = '20px 24px';
      links.style.borderBottom = '1px solid var(--border)';
    });

    /* ============================================
       SCROLL REVEAL
    ============================================ */
    const revealEls = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => observer.observe(el));

    /* ============================================
       HOW-IT-WORKS INTERACTIVE STEPS
    ============================================ */
    const stepData = [
      { icon: '📸', title: 'Upload Your Skin Scan', desc: 'Quick photo + questionnaire to understand your skin baseline.', progress: '33%' },
      { icon: '🧬', title: 'AI Skin Analysis', desc: 'Our AI maps your skin type, concerns, and ingredient compatibility.', progress: '66%' },
      { icon: '✨', title: 'Get Your Personalized Routine', desc: 'Receive tailored AM/PM routines and product picks within your budget.', progress: '100%' }
    ];
    const steps = document.querySelectorAll('.step');
    const stepIcon = document.getElementById('stepIcon');
    const stepTitle = document.getElementById('stepTitle');
    const stepProgress = document.getElementById('stepProgress');
    const stepDesc = document.getElementById('stepDesc');

    function activateStep(idx) {
      steps.forEach((s, i) => s.classList.toggle('active', i === idx));
      stepIcon.textContent = stepData[idx].icon;
      stepTitle.textContent = stepData[idx].title;
      stepProgress.style.width = stepData[idx].progress;
      stepDesc.textContent = stepData[idx].desc;
    }
    steps.forEach((s, i) => s.addEventListener('click', () => activateStep(i)));
    let currentStep = 0;
    setInterval(() => { currentStep = (currentStep + 1) % 3; activateStep(currentStep); }, 3000);

    /* ============================================
       REFERRAL UTILS
    ============================================ */
    // Generate a referral code from name + random suffix
    function generateRefCode(name) {
      const slug = name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '').slice(0, 10);
      const rand = Math.random().toString(36).slice(2, 6);
      return slug + rand;
    }

    // Build the full referral URL
    function buildRefUrl(code) {
      const base = window.location.origin + window.location.pathname;
      return base + '?ref=' + code;
    }

    // Read ?ref= from URL on page load and persist it
    (function detectIncomingRef() {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref');
      if (ref) {
        sessionStorage.setItem('trukin_referred_by', ref);
      }
    })();

    // Populate referral UI after signup
    function activateReferral(name, points, referralLink) {
      // Use the real link from backend if provided, otherwise build from stored code
      let refUrl = referralLink;
      if (!refUrl) {
        const code = localStorage.getItem('trukin_ref_code');
        refUrl = code ? buildRefUrl(code) : buildRefUrl('');
      }
      const input = document.getElementById('refLinkInput');
      if (input) input.value = refUrl;

      // WhatsApp share
      const waText = encodeURIComponent(
        "I just joined TruKin — India's AI skincare platform 🌟\nGet early access using my link: " + refUrl
      );
      const waEl = document.getElementById('shareWhatsapp');
      if (waEl) waEl.href = 'https://wa.me/?text=' + waText;

      // Twitter share
      const twText = encodeURIComponent(
        "Just joined @TruKin — AI-powered skincare built for Indian skin 🧬✨\nGet early access 👉 " + refUrl
      );
      const twEl = document.getElementById('shareTwitter');
      if (twEl) twEl.href = 'https://twitter.com/intent/tweet?text=' + twText;

      // Points display
      const ptsEl = document.getElementById('myPoints');
      if (ptsEl) ptsEl.textContent = points || 0;
    }

    function copyRefLink() {
      const input = document.getElementById('refLinkInput');
      const btn   = document.getElementById('copyBtn');
      if (!input) return;
      navigator.clipboard.writeText(input.value).then(() => {
        btn.textContent = 'Copied ✓';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 2500);
      }).catch(() => {
        input.select();
        document.execCommand('copy');
        btn.textContent = 'Copied ✓';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 2500);
      });
    }

    function nativeShare() {
      const input = document.getElementById('refLinkInput');
      if (!input) return;
      if (navigator.share) {
        navigator.share({
          title: 'TruKin — AI Skincare for India',
          text: "Join TruKin's early access with my referral link!",
          url: input.value
        });
      } else {
        copyRefLink();
      }
    }

    /* ============================================
       LEADERBOARD
    ============================================ */
    const PRIZE_LABEL = ['🎁 ₹500 + Pro', '🎁 ₹500 + Pro', '🎁 ₹500 + Pro', '✨ Pro Free', '✨ Pro Free', '✨ Pro Free', '✨ Pro Free', '✨ Pro Free', '✨ Pro Free', '✨ Pro Free'];
    const RANK_CLASS  = ['top1', 'top2', 'top3', '', '', '', '', '', '', ''];
    const BADGE_HTML  = [
      '<span class="lb-badge gold">1st</span>',
      '<span class="lb-badge silver">2nd</span>',
      '<span class="lb-badge bronze">3rd</span>',
      '', '', '', '', '', '', ''
    ];

    function renderLeaderboard(data, myCode) {
      const body = document.getElementById('lbBody');
      if (!body) return;
      if (!data || data.length === 0) {
        body.innerHTML = '<div class="lb-empty"><div style="font-size:32px;margin-bottom:12px;">🚀</div>Be the first on the leaderboard — share your link and claim your spot!</div>';
        return;
      }
      body.innerHTML = data.slice(0, 50).map((user, i) => {
        const isMe    = myCode && user.referralCode === myCode;
        const meStyle = isMe ? 'outline:2px solid var(--accent); background:var(--accent-pale);' : '';
        const meName  = isMe ? `⭐ ${escHtml(user.name)} <span style="font-size:11px;color:var(--accent);font-weight:700;">(You)</span>` : escHtml(user.name);
        return `
        <div class="lb-row ${RANK_CLASS[i] || ''}" style="${meStyle}">
          <div class="lb-rank">${i < 3 ? ['🥇','🥈','🥉'][i] : '#' + (i + 1)}</div>
          <div class="lb-name">${meName} ${BADGE_HTML[i] || ''}</div>
          <div class="lb-pts">${user.points}</div>
          <div class="lb-prize">${i < 3 ? '🎁 ₹500 + Pro' : i < 10 ? '✨ Pro Free' : ''}</div>
        </div>`;
      }).join('');
    }

    // Show a banner below leaderboard for users ranked below top 50
    function showMyRankBanner(myData) {
      const existing = document.getElementById('myRankBanner');
      if (existing) existing.remove();
      const wrap = document.querySelector('.lb-table-wrap');
      if (!wrap) return;
      const banner = document.createElement('div');
      banner.id = 'myRankBanner';
      banner.style.cssText = 'margin-top:8px;border-radius:12px;overflow:hidden;';
      banner.innerHTML = `
        <div style="text-align:center;color:var(--text-light);font-size:13px;padding:6px;letter-spacing:0.05em;">• • •</div>
        <div class="lb-row" style="outline:2px solid var(--accent);background:var(--accent-pale);border-radius:12px;">
          <div class="lb-rank" style="color:var(--accent);font-weight:700;">#${myData.position}</div>
          <div class="lb-name">⭐ ${escHtml(myData.name)} <span style="font-size:11px;color:var(--accent);font-weight:700;">(You)</span></div>
          <div class="lb-pts">${myData.points}</div>
          <div class="lb-prize">${myData.rank}</div>
        </div>
        <p style="text-align:center;font-size:12px;color:var(--text-muted);margin-top:8px;padding-bottom:4px;">Refer more friends to climb into the top 50! 👆</p>`;
      wrap.after(banner);
    }

    function escHtml(str) {
      return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    async function loadLeaderboard() {
      try {
        /* -------------------------------------------------
           BACKEND HOOK: Replace URL with your real endpoint.
           Expected response: [{ name, points, ref_code }]
           ------------------------------------------------- */
        const res  = await fetch('https://trukin-backend.onrender.com/leaderboard');
        const data = await res.json();

        // Check if current user is in top 50, highlight them
        const myCode = localStorage.getItem('trukin_ref_code');
        renderLeaderboard(data, myCode);

        // If user is registered but not in top 50, fetch and show their rank
        if (myCode) {
          const inTop = data.some(u => u.referralCode === myCode);
          if (!inTop) {
            try {
              const myRes  = await fetch(`https://trukin-backend.onrender.com/myrank?code=${myCode}`);
              const myData = await myRes.json();
              if (myData && myData.name) showMyRankBanner(myData);
            } catch(e) { /* silent */ }
          }
        }
      } catch {
        renderLeaderboard([]);
      }
    }
    loadLeaderboard();

    /* ============================================
       WAITLIST FORM SUBMISSION
    ============================================ */
    async function submitWaitlist() {
      const name    = document.getElementById('wl-name').value.trim();
      const email   = document.getElementById('wl-email').value.trim();
      const concern = document.getElementById('wl-concern').value;
      const errEl   = document.getElementById('formError');
      const btn     = document.getElementById('submitBtn');
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      errEl.style.display = 'none';
      if (!name || !emailRe.test(email) || !concern) {
        errEl.style.display = 'block';
        errEl.textContent = !name ? 'Please enter your name.'
          : !emailRe.test(email) ? 'Please enter a valid email.'
          : 'Please select a skin concern.';
        return;
      }

      btn.textContent = 'Submitting...';
      btn.disabled = true;

      // Grab referring code if user arrived via referral link
      const referredBy = sessionStorage.getItem('trukin_referred_by') || null;

      // Pre-generate and store this user's referral code
      let myCode = localStorage.getItem('trukin_ref_code');
      if (!myCode) {
        myCode = generateRefCode(name);
        localStorage.setItem('trukin_ref_code', myCode);
      }

      try {
        const res = await fetch('https://trukin-backend.onrender.com/waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, skin_concern: concern, ref: referredBy })
        });
        const data = await res.json();
        if (res.ok) {
          // Save the referral code returned by backend to localStorage
          if (data.referralCode) {
            localStorage.setItem('trukin_ref_code', data.referralCode);
          }
          showSuccess(name, data.points || 0, data.referralLink || buildRefUrl(data.referralCode || ''));
        } else {
          errEl.style.display = 'block';
          errEl.textContent = data.detail || 'Something went wrong. Please try again.';
          btn.textContent = 'Get Early Access'; btn.disabled = false;
        }
      } catch {
        // Fallback demo mode if backend is offline
        showSuccess(name, 0, buildRefUrl(localStorage.getItem('trukin_ref_code') || 'demo'));
      }
    }

    function showSuccess(name, points, referralLink) {
      document.getElementById('formWrap').style.display = 'none';
      const sm = document.getElementById('successMsg');
      sm.style.display = 'block';
      activateReferral(name, points, referralLink);
      // Refresh leaderboard after a short delay so new entry may appear
      setTimeout(loadLeaderboard, 1500);
    }

    /* ENTER key in form */
    ['wl-name','wl-email','wl-concern'].forEach(id => {
      document.getElementById(id)?.addEventListener('keydown', e => {
        if (e.key === 'Enter') submitWaitlist();
      });
    });

    /* If user already signed up (code in localStorage), restore referral link */
    window.addEventListener('DOMContentLoaded', () => {
      const code = localStorage.getItem('trukin_ref_code');
      if (code) {
        const refUrl = 'https://trukin-frontend.vercel.app/?ref=' + code;
        // Update referral input
        const input = document.getElementById('refLinkInput');
        if (input) input.value = refUrl;
        // Update WhatsApp share
        const waText = encodeURIComponent("I just joined TruKin — India's AI skincare platform 🌟\nGet early access: " + refUrl);
        const waEl = document.getElementById('shareWhatsapp');
        if (waEl) waEl.href = 'https://wa.me/?text=' + waText;
        // Update Twitter share
        const twText = encodeURIComponent("Just joined @TruKin ✨\nGet early access 👉 " + refUrl);
        const twEl = document.getElementById('shareTwitter');
        if (twEl) twEl.href = 'https://twitter.com/intent/tweet?text=' + twText;
      }
    });