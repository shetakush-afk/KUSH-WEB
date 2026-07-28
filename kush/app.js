// Client Router & State Manager for Kush Sheta Masterclass
(function () {
  let currentUser = JSON.parse(localStorage.getItem('course_user') || 'null');
  let adminToken = sessionStorage.getItem('adminToken') || null;

  let siteSettings = {
    courseTitle: 'Kush Sheta Masterclass',
    courseSubtitle: 'The step-by-step private framework to scale your expertise, automate client workflows, and unlock financial freedom.',
    demoVideoUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    planStdName: 'Standard Tier',
    planVipName: 'VIP Masterclass'
  };

  async function fetchSiteSettings() {
    try {
      const res = await fetch('/api/payment/info');
      if (res.ok) {
        const info = await res.json();
        if (info.courseTitle) {
          siteSettings.courseTitle = info.courseTitle;
          document.title = `${info.courseTitle} | Private Masterclass Platform`;
        }
        if (info.courseSubtitle) {
          siteSettings.courseSubtitle = info.courseSubtitle;
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) metaDesc.setAttribute('content', info.courseSubtitle);
        }
        if (info.demoVideoUrl) siteSettings.demoVideoUrl = info.demoVideoUrl;
        if (info.planStdName) siteSettings.planStdName = info.planStdName;
        if (info.planVipName) siteSettings.planVipName = info.planVipName;
      }
    } catch (e) {}
  }

  function getRoute() {
    const path = window.location.pathname;
    const hash = window.location.hash.replace('#', '');
    return hash || path || '/';
  }

  function navigate(path) {
    window.location.hash = '#' + path;
  }

  // Helper to render either HTML5 <video> (for uploaded files/MP4) or <iframe> (for YouTube)
  function renderVideoMarkup(videoUrl, title = 'Course Video') {
    if (!videoUrl) {
      return `<div style="padding:3rem; text-align:center; color:var(--text-muted);">No video uploaded yet.</div>`;
    }

    const isDirectVideo = videoUrl.startsWith('data:video') ||
                          videoUrl.endsWith('.mp4') ||
                          videoUrl.endsWith('.webm') ||
                          videoUrl.endsWith('.ogg') ||
                          videoUrl.endsWith('.mov') ||
                          videoUrl.endsWith('.m4v');

    if (isDirectVideo) {
      return `
        <video
          src="${videoUrl}"
          controls
          autoplay
          playsinline
          style="width:100%; height:100%; border-radius:14px; object-fit:cover; background:#000;"
        ></video>
      `;
    } else {
      const glue = videoUrl.includes('?') ? '&' : '?';
      return `
        <iframe
          width="100%"
          height="100%"
          src="${videoUrl}${glue}autoplay=1"
          title="${title}"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          style="border-radius:16px;"
        ></iframe>
      `;
    }
  }

  // Record visit on page load
  fetch('/api/analytics/visit', { method: 'POST' }).catch((e) => console.log('Visit track:', e));

  // Render Header Navbar
  function renderNavbar() {
    const navContainer = document.getElementById('navbar-container');
    const currentRoute = getRoute();
    const isAuth = ['/auth', '/payment'].includes(currentRoute);

    navContainer.innerHTML = `
      <nav class="navbar">
        <a href="#/" class="logo">
          <div class="logo-icon">✨</div>
          <span>${siteSettings.courseTitle.toUpperCase()}</span>
        </a>

        <ul class="nav-links">
          <li><a href="#/" class="nav-link ${currentRoute === '/' ? 'active' : ''}">Overview</a></li>
          <li><a href="#/dashboard" class="nav-link ${currentRoute === '/dashboard' ? 'active' : ''}">Course Dashboard</a></li>
          ${
            currentUser
              ? `
            <li style="display:flex; align-items:center; gap:1rem;">
              <div style="display:flex; align-items:center; gap:0.5rem; background:rgba(255,255,255,0.05); padding:0.4rem 0.9rem; border-radius:20px; border:1px solid rgba(255,255,255,0.1);">
                <span style="font-size:0.9rem; font-weight:500;">👤 ${currentUser.username}</span>
                ${
                  currentUser.status === 'approved'
                    ? `<span class="badge badge-approved" style="font-size:0.7rem;">✓ Approved</span>`
                    : `<span class="badge badge-pending" style="font-size:0.7rem;">⏳ Pending</span>`
                }
              </div>
              <button id="logout-btn" class="btn btn-secondary" style="padding:0.4rem 0.9rem; font-size:0.85rem;">Logout</button>
            </li>
          `
              : !isAuth
              ? `
            <li style="display:flex; gap:0.8rem;">
              <a href="#/auth" class="btn btn-secondary">Login</a>
              <a href="#/payment" class="btn btn-primary">Enroll Now</a>
            </li>
          `
              : ''
          }
        </ul>
      </nav>
    `;

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.onclick = () => {
        currentUser = null;
        localStorage.removeItem('course_user');
        navigate('/');
      };
    }
  }

  // 1. Homepage View
  async function renderHomePage() {
    await fetchSiteSettings();
    renderNavbar();

    const viewContainer = document.getElementById('view-container');

    let posterUrl = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop';
    try {
      const res = await fetch('/api/payment/info');
      if (res.ok) {
        const info = await res.json();
        if (info.coursePosterUrl) posterUrl = info.coursePosterUrl;
      }
    } catch (e) {}

    viewContainer.innerHTML = `
      <div style="max-width:1200px; margin:0 auto; padding:2rem 1.5rem 5rem 1.5rem;">
        <section style="text-align:center; margin:3rem 0 4rem 0;">
          <div class="badge badge-admin" style="margin-bottom:1.2rem; padding:0.4rem 1.2rem; font-size:0.85rem;">
            ⚡ EXCLUSIVE PRIVATE MASTERCLASS 2026
          </div>
          <h1 style="font-size:3.5rem; font-weight:800; line-height:1.15; margin-bottom:1.2rem; max-width:900px; margin:0 auto 1.2rem auto;">
            <span class="text-gradient">${siteSettings.courseTitle}</span>
          </h1>
          <p style="font-size:1.2rem; color:var(--text-muted); max-width:750px; margin:0 auto 2.5rem auto; line-height:1.6;">
            ${siteSettings.courseSubtitle}
          </p>

          <div style="display:flex; justify-content:center; gap:1.2rem; flex-wrap:wrap;">
            <a href="#/payment" class="btn btn-primary" style="padding:1rem 2.2rem; font-size:1.1rem;">
              Get Instant Access →
            </a>
            <a href="#preview" class="btn btn-secondary" style="padding:1rem 2rem; font-size:1.05rem;">
              🎥 Watch Demo Video
            </a>
          </div>
        </section>

        <!-- Admin Managed Demo Video & Cover Poster Section -->
        <section id="preview" style="margin-bottom:5rem;">
          <div class="glass-card-glow" style="position:relative; overflow:hidden; padding:0.8rem; aspect-ratio:16/9; max-width:960px; margin:0 auto; background:#040711;">
            <div id="poster-play-container" style="width:100%; height:100%; position:relative; cursor:pointer; background:url('${posterUrl}') center/cover; border-radius:14px; display:flex; align-items:center; justify-content:center;">
              <div style="position:absolute; inset:0; background:rgba(9, 13, 22, 0.6); border-radius:14px;"></div>
              <div style="position:relative; z-index:2; text-align:center;">
                <div style="width:80px; height:80px; border-radius:50%; background:linear-gradient(135deg, var(--primary), var(--accent)); display:flex; align-items:center; justify-content:center; color:white; font-size:2rem; margin:0 auto 1rem auto; box-shadow:0 0 35px rgba(99,102,241,0.8);">
                  ▶
                </div>
                <h3 style="font-size:1.6rem; font-weight:700; color:#fff;">Click to Watch Official Demo Video</h3>
                <p style="color:var(--text-muted); font-size:0.9rem;">Course Breakdown & Overview</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Course Highlights Grid -->
        <section style="margin-bottom:5rem;">
          <div style="text-align:center; margin-bottom:3rem;">
            <h2 style="font-size:2.3rem; font-weight:700; margin-bottom:0.8rem;">
              What You'll Gain inside <span class="text-gradient">${siteSettings.courseTitle}</span>
            </h2>
            <p style="color:var(--text-muted); font-size:1.05rem;">
              Designed exclusively for serious learners ready to execute.
            </p>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:1.8rem;">
            <div class="glass-card" style="padding:2rem;">
              <div style="width:48px; height:48px; border-radius:12px; background:rgba(99,102,241,0.15); color:var(--primary); display:flex; align-items:center; justify-content:center; font-size:1.4rem; margin-bottom:1.2rem;">🏆</div>
              <h3 style="font-size:1.3rem; font-weight:700; margin-bottom:0.6rem;">Private Blueprint</h3>
              <p style="color:var(--text-muted); font-size:0.95rem;">
                Get direct access to exact frameworks, templates, and high-level execution strategy.
              </p>
            </div>

            <div class="glass-card" style="padding:2rem;">
              <div style="width:48px; height:48px; border-radius:12px; background:rgba(168,85,247,0.15); color:var(--accent); display:flex; align-items:center; justify-content:center; font-size:1.4rem; margin-bottom:1.2rem;">👥</div>
              <h3 style="font-size:1.3rem; font-weight:700; margin-bottom:0.6rem;">VIP Community Access</h3>
              <p style="color:var(--text-muted); font-size:0.95rem;">
                Join an elite network of ambitious individuals, weekly Q&A sessions, and peer collaboration.
              </p>
            </div>

            <div class="glass-card" style="padding:2rem;">
              <div style="width:48px; height:48px; border-radius:12px; background:rgba(236,72,153,0.15); color:var(--accent-pink); display:flex; align-items:center; justify-content:center; font-size:1.4rem; margin-bottom:1.2rem;">🔒</div>
              <h3 style="font-size:1.3rem; font-weight:700; margin-bottom:0.6rem;">Manual Verification</h3>
              <p style="color:var(--text-muted); font-size:0.95rem;">
                Every student is manually approved by Kush Sheta to maintain high community quality.
              </p>
            </div>
          </div>
        </section>

        <!-- CTA Box -->
        <section class="glass-card-glow" style="padding:3.5rem 2rem; text-align:center;">
          <h2 style="font-size:2.5rem; font-weight:800; margin-bottom:1rem;">Ready to Elevate Your Knowledge?</h2>
          <p style="color:var(--text-muted); font-size:1.1rem; max-width:600px; margin:0 auto 2rem auto;">
            Submit your UPI payment transaction UTR for instant admin verification and unlock full lifetime access.
          </p>
          <a href="#/payment" class="btn btn-primary" style="padding:1rem 2.5rem; font-size:1.15rem;">
            Proceed to Secure Payment →
          </a>
        </section>
      </div>
    `;

    document.getElementById('poster-play-container').onclick = function () {
      this.parentElement.innerHTML = renderVideoMarkup(siteSettings.demoVideoUrl, siteSettings.courseTitle);
    };
  }

  // 2. Payment Page View (Submitting UTR redirects INSTANTLY to Registration Page)
  async function renderPaymentPage() {
    await fetchSiteSettings();
    renderNavbar();

    const viewContainer = document.getElementById('view-container');

    let upiId = 'kushsheta@upi';
    let qrImageUrl = '';
    let priceStd = '4999';
    let priceStdOrig = '9999';
    let priceVip = '7999';
    let priceVipOrig = '14999';

    try {
      const res = await fetch('/api/payment/info');
      if (res.ok) {
        const info = await res.json();
        if (info.upiId) upiId = info.upiId;
        if (info.qrImageUrl) qrImageUrl = info.qrImageUrl;
        if (info.priceStandard) priceStd = info.priceStandard;
        if (info.priceStandardOrig) priceStdOrig = info.priceStandardOrig;
        if (info.priceVip) priceVip = info.priceVip;
        if (info.priceVipOrig) priceVipOrig = info.priceVipOrig;
      }
    } catch (e) {}

    let selectedPlan = siteSettings.planVipName;

    viewContainer.innerHTML = `
      <div style="max-width:1100px; margin:0 auto; padding:2.5rem 1.5rem 5rem 1.5rem;">
        <div style="text-align:center; margin-bottom:3rem;">
          <h1 style="font-size:2.8rem; font-weight:800; margin-bottom:0.8rem;">
            Enroll in <span class="text-gradient">${siteSettings.courseTitle}</span>
          </h1>
          <p style="color:var(--text-muted); font-size:1.1rem; max-width:650px; margin:0 auto;">
            Scan the official UPI QR code below, make payment, and enter your 12-digit UTR transaction reference number.
          </p>
        </div>

        <div class="grid-2" style="display:grid; grid-template-columns:1fr 1fr; gap:2.5rem; align-items:start;">
          <!-- Plan Selection -->
          <div style="display:flex; flex-direction:column; gap:1.5rem;">
            <h3 style="font-size:1.3rem; font-weight:700;">1. Select Membership Tier</h3>

            <div id="plan-standard" class="glass-card" style="padding:1.6rem; cursor:pointer;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.8rem;">
                <h4 style="font-size:1.2rem; font-weight:700;">${siteSettings.planStdName}</h4>
                <div>
                  <span style="font-size:1.4rem; font-weight:800; color:var(--primary);">₹${Number(priceStd).toLocaleString()}</span>
                  <span style="text-decoration:line-through; color:var(--text-dim); margin-left:0.5rem; font-size:0.9rem;">₹${Number(priceStdOrig).toLocaleString()}</span>
                </div>
              </div>
              <ul style="list-style:none; display:flex; flex-direction:column; gap:0.4rem; color:var(--text-muted); font-size:0.9rem;">
                <li>✓ Core Video Modules</li>
                <li>✓ Downloadable Templates</li>
                <li>✓ Community Forum</li>
              </ul>
            </div>

            <div id="plan-vip" class="glass-card" style="padding:1.6rem; cursor:pointer; border:2px solid var(--primary); background:rgba(99,102,241,0.08);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.8rem;">
                <h4 style="font-size:1.2rem; font-weight:700;">${siteSettings.planVipName}</h4>
                <div>
                  <span style="font-size:1.4rem; font-weight:800; color:var(--primary);">₹${Number(priceVip).toLocaleString()}</span>
                  <span style="text-decoration:line-through; color:var(--text-dim); margin-left:0.5rem; font-size:0.9rem;">₹${Number(priceVipOrig).toLocaleString()}</span>
                </div>
              </div>
              <ul style="list-style:none; display:flex; flex-direction:column; gap:0.4rem; color:var(--text-muted); font-size:0.9rem;">
                <li>✓ All Standard Features</li>
                <li>✓ Weekly Live Calls with Kush Sheta</li>
                <li>✓ Private Direct Support</li>
                <li>✓ Lifetime Course Updates</li>
              </ul>
            </div>

            <div class="glass-card" style="padding:1.5rem; background:rgba(16,185,129,0.06); border:1px solid rgba(16,185,129,0.2);">
              <div style="font-weight:600; font-size:0.95rem; color:#34d399;">🛡️ Instant Register & Dashboard Redirect</div>
              <div style="font-size:0.85rem; color:var(--text-muted); margin-top:0.2rem;">
                Submitting your UTR automatically redirects you to register and view your order on your Dashboard.
              </div>
            </div>
          </div>

          <!-- UPI QR & Form -->
          <div class="glass-card-glow" style="padding:2rem;">
            <h3 style="font-size:1.3rem; font-weight:700; margin-bottom:1.2rem; text-align:center;">2. Pay via UPI & Submit UTR</h3>

            <div style="background:#fff; padding:1.2rem; border-radius:16px; max-width:240px; margin:0 auto 1.5rem auto; text-align:center; box-shadow:0 10px 25px rgba(0,0,0,0.5);">
              ${
                qrImageUrl
                  ? `<img src="${qrImageUrl}" alt="Payment QR Code" style="width:100%; height:auto; border-radius:8px; display:block;" />`
                  : `
                <svg viewBox="0 0 200 200" style="width:100%; height:auto;">
                  <rect width="200" height="200" fill="#ffffff"/>
                  <rect x="15" y="15" width="45" height="45" fill="#000"/>
                  <rect x="23" y="23" width="29" height="29" fill="#fff"/>
                  <rect x="29" y="29" width="17" height="17" fill="#000"/>

                  <rect x="140" y="15" width="45" height="45" fill="#000"/>
                  <rect x="148" y="23" width="29" height="29" fill="#fff"/>
                  <rect x="154" y="29" width="17" height="17" fill="#000"/>

                  <rect x="15" y="140" width="45" height="45" fill="#000"/>
                  <rect x="23" y="148" width="29" height="29" fill="#fff"/>
                  <rect x="29" y="154" width="17" height="17" fill="#000"/>

                  <rect x="70" y="70" width="60" height="60" rx="8" fill="#6366f1"/>
                  <text x="100" y="105" fill="#fff" font-size="22" font-weight="bold" text-anchor="middle">UPI</text>
                </svg>
              `
              }
              <div style="color:#0f172a; font-weight:700; font-size:0.8rem; margin-top:0.5rem;">SCAN WITH ANY UPI APP</div>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-input); padding:0.75rem 1rem; border-radius:var(--radius-sm); margin-bottom:1.5rem; border:var(--border-glass);">
              <div>
                <div style="font-size:0.75rem; color:var(--text-dim);">UPI ID</div>
                <div style="font-weight:600; color:var(--text-main); font-size:0.95rem;">${upiId}</div>
              </div>
              <button id="copy-upi-btn" class="btn btn-secondary" style="padding:0.4rem 0.8rem; font-size:0.8rem;">Copy</button>
            </div>

            <div id="payment-error" class="alert-error" style="display:none;"></div>

            <form id="payment-form">
              <div class="form-group">
                <label class="form-label">Submitted UTR / Transaction Reference No. *</label>
                <input type="text" id="utr-input" class="form-input" placeholder="e.g. 421987541298" required>
                <span style="font-size:0.78rem; color:var(--text-dim); margin-top:0.2rem;">
                  Look for 12-digit Ref No. / UTR in GPay, PhonePe, or Paytm receipt.
                </span>
              </div>

              <button type="submit" class="btn btn-primary" style="width:100%; margin-top:1rem; padding:0.9rem;">
                Submit Payment UTR & Continue to Register →
              </button>
            </form>
          </div>
        </div>
      </div>
    `;

    const stdCard = document.getElementById('plan-standard');
    const vipCard = document.getElementById('plan-vip');

    stdCard.onclick = () => {
      selectedPlan = siteSettings.planStdName;
      stdCard.style.border = '2px solid var(--primary)';
      stdCard.style.background = 'rgba(99,102,241,0.08)';
      vipCard.style.border = '1px solid rgba(255,255,255,0.08)';
      vipCard.style.background = 'var(--bg-card)';
    };

    vipCard.onclick = () => {
      selectedPlan = siteSettings.planVipName;
      vipCard.style.border = '2px solid var(--primary)';
      vipCard.style.background = 'rgba(99,102,241,0.08)';
      stdCard.style.border = '1px solid rgba(255,255,255,0.08)';
      stdCard.style.background = 'var(--bg-card)';
    };

    document.getElementById('copy-upi-btn').onclick = () => {
      navigator.clipboard.writeText(upiId);
      alert(`UPI ID (${upiId}) copied to clipboard!`);
    };

    document.getElementById('payment-form').onsubmit = (e) => {
      e.preventDefault();
      const utrVal = document.getElementById('utr-input').value.trim();
      const errBox = document.getElementById('payment-error');

      if (!utrVal) {
        errBox.style.display = 'flex';
        errBox.innerText = 'Please enter your UTR / Transaction Reference Number.';
        return;
      }

      sessionStorage.setItem('pending_payment', JSON.stringify({
        plan: selectedPlan,
        utr: utrVal
      }));

      navigate('/auth?tab=signup');
    };
  }

  // 3. Auth Page View (Instant Dashboard Redirect after registration)
  async function renderAuthPage() {
    await fetchSiteSettings();
    renderNavbar();

    const viewContainer = document.getElementById('view-container');
    const pendingPayment = JSON.parse(sessionStorage.getItem('pending_payment') || '{}');
    
    const isSignupTab = window.location.search.includes('signup') || window.location.hash.includes('signup') || Boolean(pendingPayment.utr);
    let activeTab = isSignupTab ? 'signup' : 'login';

    function renderForm() {
      viewContainer.innerHTML = `
        <div style="max-width:500px; margin:3rem auto 5rem auto; padding:0 1rem;">
          <div class="glass-card-glow" style="padding:2.5rem 2rem;">

            ${
              pendingPayment.utr
                ? `
              <div class="alert-success" style="margin-bottom:1.5rem; display:flex; flex-direction:column; align-items:flex-start; gap:0.3rem;">
                <div style="font-weight:700; font-size:0.95rem; color:#34d399;">
                  ✅ Payment UTR Reference Received!
                </div>
                <div style="font-size:0.85rem; color:var(--text-muted);">
                  UTR: <strong style="color:#38bdf8; font-family:monospace;">${pendingPayment.utr}</strong> (${pendingPayment.plan || siteSettings.planVipName})
                </div>
                <div style="font-size:0.8rem; color:var(--text-dim); margin-top:0.2rem;">
                  Create your account username & password below to submit your order to Kush Sheta.
                </div>
              </div>
            `
                : ''
            }

            <div style="display:flex; background:var(--bg-input); padding:0.3rem; border-radius:var(--radius-sm); margin-bottom:2rem; border:var(--border-glass);">
              <button id="tab-login" style="flex:1; padding:0.6rem; border:none; border-radius:var(--radius-sm); background:${activeTab === 'login' ? 'var(--primary)' : 'transparent'}; color:${activeTab === 'login' ? '#fff' : 'var(--text-muted)'}; font-weight:600; cursor:pointer;">
                Member Login
              </button>
              <button id="tab-signup" style="flex:1; padding:0.6rem; border:none; border-radius:var(--radius-sm); background:${activeTab === 'signup' ? 'var(--primary)' : 'transparent'}; color:${activeTab === 'signup' ? '#fff' : 'var(--text-muted)'}; font-weight:600; cursor:pointer;">
                Register Account
              </button>
            </div>

            <div id="auth-alert-error" class="alert-error" style="display:none;"></div>
            <div id="auth-alert-success" class="alert-success" style="display:none;"></div>

            ${
              activeTab === 'login'
                ? `
              <form id="login-form">
                <div class="form-group">
                  <label class="form-label">Email or Username</label>
                  <input type="text" id="login-identifier" class="form-input" placeholder="name@example.com" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Password</label>
                  <input type="password" id="login-password" class="form-input" placeholder="••••••••" required>
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%; margin-top:1rem;">Sign In to Track Order Status →</button>
                <div style="text-align:center; margin-top:1.5rem; font-size:0.85rem; color:var(--text-muted);">
                  Don't have an account? <a href="#/payment" style="color:var(--primary); font-weight:600;">Pay & Enroll Here</a>
                </div>
              </form>
            `
                : `
              <form id="signup-form">
                <div class="form-group">
                  <label class="form-label">Desired Username *</label>
                  <input type="text" id="signup-username" class="form-input" placeholder="e.g. rahul_sharma" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Email Address *</label>
                  <input type="email" id="signup-email" class="form-input" placeholder="rahul@example.com" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Create Password *</label>
                  <input type="password" id="signup-password" class="form-input" placeholder="••••••••" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Selected Membership Plan</label>
                  <select id="signup-plan" class="form-input">
                    <option value="${siteSettings.planVipName}" ${pendingPayment.plan === siteSettings.planVipName ? 'selected' : ''}>${siteSettings.planVipName}</option>
                    <option value="${siteSettings.planStdName}" ${pendingPayment.plan === siteSettings.planStdName ? 'selected' : ''}>${siteSettings.planStdName}</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Submitted UPI UTR Reference No. *</label>
                  <input type="text" id="signup-utr" class="form-input" placeholder="12-digit UTR No." value="${pendingPayment.utr || ''}" required>
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%; margin-top:1rem;">Complete Registration & View Order Status →</button>
              </form>
            `
            }
          </div>
        </div>
      `;

      document.getElementById('tab-login').onclick = () => { activeTab = 'login'; renderForm(); };
      document.getElementById('tab-signup').onclick = () => { activeTab = 'signup'; renderForm(); };

      const errBox = document.getElementById('auth-alert-error');
      const succBox = document.getElementById('auth-alert-success');

      if (activeTab === 'login') {
        document.getElementById('login-form').onsubmit = async (e) => {
          e.preventDefault();
          errBox.style.display = 'none';
          const identifier = document.getElementById('login-identifier').value.trim();
          const password = document.getElementById('login-password').value;

          try {
            const res = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ identifier, password })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Login failed.');

            currentUser = data.user;
            localStorage.setItem('course_user', JSON.stringify(currentUser));
            renderNavbar();
            navigate('/dashboard');
          } catch (err) {
            errBox.style.display = 'flex';
            errBox.innerText = err.message;
          }
        };
      } else {
        document.getElementById('signup-form').onsubmit = async (e) => {
          e.preventDefault();
          errBox.style.display = 'none';

          const username = document.getElementById('signup-username').value.trim();
          const email = document.getElementById('signup-email').value.trim();
          const password = document.getElementById('signup-password').value;
          const plan = document.getElementById('signup-plan').value;
          const utr = document.getElementById('signup-utr').value.trim();

          try {
            const res = await fetch('/api/auth/signup', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username, email, password, plan, utr })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Registration failed.');

            currentUser = data.user;
            localStorage.setItem('course_user', JSON.stringify(currentUser));
            sessionStorage.removeItem('pending_payment');

            succBox.style.display = 'flex';
            succBox.innerText = 'Account Created & Payment Logged! Redirecting to your Dashboard...';

            setTimeout(() => {
              renderNavbar();
              navigate('/dashboard');
            }, 1000);
          } catch (err) {
            errBox.style.display = 'flex';
            errBox.innerText = err.message;
          }
        };
      }
    }

    renderForm();
  }

  // 4. Dashboard View
  async function renderDashboardPage() {
    await fetchSiteSettings();
    renderNavbar();

    const viewContainer = document.getElementById('view-container');

    if (!currentUser) {
      viewContainer.innerHTML = `
        <div style="max-width:500px; margin:4rem auto; text-align:center; padding:0 1rem;">
          <div class="glass-card-glow" style="padding:3rem 2rem;">
            <div style="font-size:3rem; margin-bottom:1rem;">🔒</div>
            <h2 style="font-size:2rem; font-weight:800; margin-bottom:0.8rem;">Member Access Required</h2>
            <p style="color:var(--text-muted); margin-bottom:2rem;">
              Please log in with your registered account credentials to view your ordered course.
            </p>
            <a href="#/auth" class="btn btn-primary" style="padding:0.8rem 2rem;">Go to Member Login</a>
          </div>
        </div>
      `;
      return;
    }

    // Pending Approval State
    if (currentUser.status !== 'approved') {
      viewContainer.innerHTML = `
        <div style="max-width:680px; margin:3rem auto 5rem auto; padding:0 1.2rem;">
          <div class="glass-card-glow" style="padding:3rem 2.2rem; text-align:center;">
            <div style="width:70px; height:70px; border-radius:50%; background:rgba(245,158,11,0.15); color:#fbbf24; display:flex; align-items:center; justify-content:center; font-size:2.2rem; margin:0 auto 1.5rem auto; border:1px solid rgba(245,158,11,0.4);">
              ⏳
            </div>

            <div style="margin-bottom:0.8rem;">
              <span class="badge badge-pending" style="font-size:0.88rem; padding:0.4rem 1.2rem;">
                STATUS: PAYMENT PENDING APPROVAL
              </span>
            </div>

            <h2 style="font-size:2.2rem; font-weight:800; margin-bottom:0.8rem;">
              Order Verification in Progress
            </h2>
            <p style="color:var(--text-muted); font-size:1.05rem; margin-bottom:2rem;">
              Welcome <strong style="color:#fff;">${currentUser.username}</strong>! Your course order has been received and is awaiting manual approval by Kush Sheta.
            </p>

            <div style="background:var(--bg-input); border:1px solid rgba(245,158,11,0.3); border-radius:var(--radius-md); padding:1.8rem; text-align:left; margin-bottom:2rem; display:flex; flex-direction:column; gap:0.9rem;">
              <h3 style="font-size:1.15rem; font-weight:700; color:var(--text-main); border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:0.6rem;">
                📦 Your Ordered Course Summary
              </h3>

              <div style="display:flex; justify-content:space-between; font-size:0.92rem;">
                <span style="color:var(--text-dim);">Ordered Course:</span>
                <span style="font-weight:700; color:var(--primary);">${siteSettings.courseTitle} (${currentUser.plan})</span>
              </div>

              <div style="display:flex; justify-content:space-between; font-size:0.92rem;">
                <span style="color:var(--text-dim);">Account Email:</span>
                <span style="font-weight:600;">${currentUser.email}</span>
              </div>

              <div style="display:flex; justify-content:space-between; font-size:0.92rem;">
                <span style="color:var(--text-dim);">Submitted UTR Ref No:</span>
                <span style="font-weight:700; color:#38bdf8; font-family:monospace;">${currentUser.utr}</span>
              </div>

              <div style="display:flex; justify-content:space-between; font-size:0.92rem;">
                <span style="color:var(--text-dim);">Approval Status:</span>
                <span class="badge badge-pending">⏳ PENDING APPROVAL BY KUSH SHETA</span>
              </div>
            </div>

            <p style="font-size:0.88rem; color:var(--text-muted); margin-bottom:1.5rem;">
              Kush Sheta is currently verifying your submitted UTR reference number. Once approved, clicking the button below will instantly unlock your full video course.
            </p>

            <button id="check-status-btn" class="btn btn-secondary" style="padding:0.8rem 1.8rem;">
              🔄 Check Approval Status
            </button>
          </div>
        </div>
      `;

      document.getElementById('check-status-btn').onclick = async () => {
        const btn = document.getElementById('check-status-btn');
        btn.innerText = 'Checking...';
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: currentUser.email, password: currentUser.password || 'password123' })
          });
          if (res.ok) {
            const data = await res.json();
            currentUser = data.user;
            localStorage.setItem('course_user', JSON.stringify(currentUser));
            renderNavbar();
            renderDashboardPage();
          }
        } catch (e) {
          console.error('Status check error:', e);
        } finally {
          btn.innerText = '🔄 Check Approval Status';
        }
      };
      return;
    }

    // Approved Member Dashboard
    viewContainer.innerHTML = `
      <div style="max-width:1240px; margin:0 auto; padding:2rem 1.5rem 5rem 1.5rem;">
        <div class="glass-card-glow" style="padding:1.5rem 2rem; margin-bottom:2rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
          <div>
            <div style="display:flex; align-items:center; gap:0.6rem; margin-bottom:0.2rem;">
              <span class="badge badge-approved">✓ ORDER APPROVED</span>
              <span style="font-size:0.85rem; color:var(--text-muted);">${siteSettings.courseTitle} - ${currentUser.plan}</span>
            </div>
            <h1 style="font-size:1.8rem; font-weight:800;">
              Welcome back, <span class="text-gradient">${currentUser.username}</span>!
            </h1>
          </div>

          <a href="https://telegram.org" target="_blank" class="btn btn-secondary" style="font-size:0.88rem; padding:0.6rem 1.2rem;">
            💬 VIP Telegram Group
          </a>
        </div>

        <div style="display:grid; grid-template-columns:2.2fr 1fr; gap:2rem;">
          <div>
            <div class="glass-card" style="overflow:hidden; background:#040711; border-radius:var(--radius-md); aspect-ratio:16/9; margin-bottom:1.5rem;">
              ${renderVideoMarkup(siteSettings.demoVideoUrl, siteSettings.courseTitle)}
            </div>

            <div class="glass-card" style="padding:1.8rem;">
              <h2 style="font-size:1.5rem; font-weight:700; margin-bottom:0.5rem;">
                Lesson 1.1: Foundations of High-Ticket Scale
              </h2>
              <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:1.5rem;">
                In this core session, Kush Sheta breaks down the architecture and blueprint for high-ticket scalability. Take detailed notes and access the resources below.
              </p>

              <h4 style="font-size:1.05rem; font-weight:600; margin-bottom:0.8rem;">📄 Downloadable Resources & Assets</h4>
              <div style="display:flex; gap:1rem; flex-wrap:wrap;">
                <button class="btn btn-secondary" style="font-size:0.85rem; padding:0.6rem 1rem;">📥 Course Slide Deck (PDF)</button>
                <button class="btn btn-secondary" style="font-size:0.85rem; padding:0.6rem 1rem;">📥 Automation Templates (.json)</button>
              </div>
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:1.2rem;">
            <h3 style="font-size:1.2rem; font-weight:700;">Course Modules</h3>

            <div class="glass-card" style="padding:1.2rem; border:1px solid var(--primary); background:rgba(99,102,241,0.08);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.8rem;">
                <h4 style="font-size:0.98rem; font-weight:700;">Module 1: Core Execution</h4>
                <span style="font-size:0.75rem; color:var(--text-dim);">45 mins</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:0.5rem;">
                <div style="display:flex; justify-content:space-between; font-size:0.85rem; padding:0.4rem 0.6rem; border-radius:6px; background:rgba(255,255,255,0.03);">
                  <span>▶ Lesson 1.1: Foundations</span>
                  <span style="color:var(--text-dim);">12:40</span>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:0.85rem; padding:0.4rem 0.6rem; border-radius:6px; background:rgba(255,255,255,0.03);">
                  <span>▶ Lesson 1.2: Systemizing</span>
                  <span style="color:var(--text-dim);">18:15</span>
                </div>
              </div>
            </div>

            <div class="glass-card" style="padding:1.2rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.8rem;">
                <h4 style="font-size:0.98rem; font-weight:700;">Module 2: Client Acquisition</h4>
                <span style="font-size:0.75rem; color:var(--text-dim);">1 hr 10 mins</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:0.5rem;">
                <div style="display:flex; justify-content:space-between; font-size:0.85rem; padding:0.4rem 0.6rem; border-radius:6px; background:rgba(255,255,255,0.03);">
                  <span>▶ Lesson 2.1: Outreach</span>
                  <span style="color:var(--text-dim);">22:10</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 5. Dedicated Hidden Admin Login View
  function renderAdminLoginPage() {
    const viewContainer = document.getElementById('view-container');

    viewContainer.innerHTML = `
      <div style="max-width:440px; margin:4rem auto 6rem auto; padding:0 1rem;">
        <div class="glass-card-glow" style="padding:2.8rem 2.2rem; border:1px solid rgba(168,85,247,0.4); box-shadow:0 0 35px rgba(168,85,247,0.2);">
          <div style="text-align:center; margin-bottom:2rem;">
            <div style="width:64px; height:64px; border-radius:16px; background:linear-gradient(135deg, var(--accent), var(--accent-pink)); display:flex; align-items:center; justify-content:center; color:white; font-size:2rem; margin:0 auto 1.2rem auto; box-shadow:0 0 25px rgba(168,85,247,0.5);">
              🛡️
            </div>
            <h1 style="font-size:2rem; font-weight:800;">Admin Portal</h1>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-top:0.4rem;">
              Isolated Restricted Access for Kush Sheta
            </p>
          </div>

          <div id="admin-login-error" class="alert-error" style="display:none; justify-content:center; font-weight:600;"></div>

          <form id="admin-login-form">
            <div class="form-group">
              <label class="form-label">Admin Username</label>
              <input type="text" id="admin-username" class="form-input" placeholder="Username" required>
            </div>

            <div class="form-group" style="margin-bottom:1.8rem;">
              <label class="form-label">Admin Secret Key</label>
              <input type="password" id="admin-password" class="form-input" placeholder="••••••••••••" required>
            </div>

            <button type="submit" class="btn btn-primary" style="width:100%; background:linear-gradient(135deg, var(--accent) 0%, var(--accent-pink) 100%); padding:0.9rem;">
              Authenticate Admin Session →
            </button>
          </form>
        </div>
      </div>
    `;

    const errBox = document.getElementById('admin-login-error');

    document.getElementById('admin-login-form').onsubmit = async (e) => {
      e.preventDefault();
      errBox.style.display = 'none';

      const username = document.getElementById('admin-username').value.trim();
      const password = document.getElementById('admin-password').value;

      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Invalid user or pass');
        }

        adminToken = data.token;
        sessionStorage.setItem('adminToken', adminToken);
        navigate('/admin-panel');
      } catch (err) {
        errBox.style.display = 'flex';
        errBox.innerText = err.message || 'Invalid user or pass';
      }
    };
  }

  // 6. Dedicated Admin Panel View (Features Tabbed Navigation Menu & Local Video File Upload)
  function renderAdminPanelPage() {
    const viewContainer = document.getElementById('view-container');

    if (!adminToken) {
      navigate('/admin-login');
      return;
    }

    let activeAdminTab = 'overview';

    viewContainer.innerHTML = `
      <div style="max-width:1280px; margin:0 auto; padding:2rem 1.5rem 5rem 1.5rem;">
        <!-- Admin Header -->
        <div class="glass-card-glow" style="padding:1.8rem 2.2rem; margin-bottom:1.8rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; border:1px solid rgba(168,85,247,0.4);">
          <div>
            <div style="display:flex; align-items:center; gap:0.6rem; margin-bottom:0.3rem;">
              <span class="badge badge-admin">🛡️ Super Admin Dashboard</span>
              <span style="font-size:0.85rem; color:var(--text-muted);">Authenticated: kushsheta</span>
            </div>
            <h1 style="font-size:2.2rem; font-weight:800;">Course Administration Panel</h1>
          </div>

          <div style="display:flex; gap:1rem;">
            <button id="admin-sync-btn" class="btn btn-secondary" style="font-size:0.88rem;">🔄 Sync Real-Time Data</button>
            <button id="admin-logout-btn" class="btn btn-secondary" style="font-size:0.88rem; border:1px solid rgba(239,68,68,0.3); color:#fca5a5;">Log Out Admin</button>
          </div>
        </div>

        <!-- Sleek Admin Tabbed Navigation Menu -->
        <div style="display:flex; gap:0.6rem; background:rgba(15,23,42,0.6); padding:0.5rem; border-radius:var(--radius-md); margin-bottom:2rem; border:1px solid rgba(255,255,255,0.08); flex-wrap:wrap;">
          <button id="menu-tab-overview" class="btn" style="flex:1; min-width:160px; padding:0.75rem 1rem; border-radius:8px; font-weight:600; cursor:pointer; background:var(--primary); color:#fff; border:none;">
            📊 Overview & Analytics
          </button>
          <button id="menu-tab-users" class="btn" style="flex:1; min-width:160px; padding:0.75rem 1rem; border-radius:8px; font-weight:600; cursor:pointer; background:transparent; color:var(--text-muted); border:none;">
            👥 Manage Users (${siteSettings.courseTitle})
          </button>
          <button id="menu-tab-payments" class="btn" style="flex:1; min-width:160px; padding:0.75rem 1rem; border-radius:8px; font-weight:600; cursor:pointer; background:transparent; color:var(--text-muted); border:none;">
            💳 Payment Methods & QR
          </button>
          <button id="menu-tab-pricing" class="btn" style="flex:1; min-width:160px; padding:0.75rem 1rem; border-radius:8px; font-weight:600; cursor:pointer; background:transparent; color:var(--text-muted); border:none;">
            🏷️ Pricing & Tiers
          </button>
          <button id="menu-tab-content" class="btn" style="flex:1; min-width:160px; padding:0.75rem 1rem; border-radius:8px; font-weight:600; cursor:pointer; background:transparent; color:var(--text-muted); border:none;">
            ✏️ Course Content & Video
          </button>
        </div>

        <div id="admin-notice" class="alert-success" style="display:none; margin-bottom:2rem;"></div>

        <!-- 1. Overview & Real-Time Analytics Section -->
        <div id="sec-overview" style="display:block;">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:1.5rem; margin-bottom:2.5rem;">
            <div class="glass-card" style="padding:1.8rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                <span style="font-size:0.9rem; color:var(--text-muted); font-weight:500;">Real Website Visits</span>
                <div style="font-size:1.5rem;">👁️</div>
              </div>
              <div id="stat-visits" style="font-size:2.5rem; font-weight:800;" class="text-gradient">--</div>
              <span style="font-size:0.8rem; color:var(--text-dim);">Live unique page visits</span>
            </div>

            <div class="glass-card" style="padding:1.8rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                <span style="font-size:0.9rem; color:var(--text-muted); font-weight:500;">Total Login Attempts</span>
                <div style="font-size:1.5rem;">🔑</div>
              </div>
              <div id="stat-logins" style="font-size:2.5rem; font-weight:800; color:var(--accent);">--</div>
              <span style="font-size:0.8rem; color:var(--text-dim);">Auth attempts recorded</span>
            </div>

            <div class="glass-card" style="padding:1.8rem; border:1px solid rgba(245,158,11,0.3);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                <span style="font-size:0.9rem; color:#fbbf24; font-weight:500;">Pending Approvals</span>
                <div style="font-size:1.5rem;">⏳</div>
              </div>
              <div id="stat-pending" style="font-size:2.5rem; font-weight:800; color:#fbbf24;">--</div>
              <span style="font-size:0.8rem; color:var(--text-dim);">Action required by Kush Sheta</span>
            </div>

            <div class="glass-card" style="padding:1.8rem; border:1px solid rgba(16,185,129,0.3);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                <span style="font-size:0.9rem; color:#34d399; font-weight:500;">Approved Members</span>
                <div style="font-size:1.5rem;">✅</div>
              </div>
              <div id="stat-approved" style="font-size:2.5rem; font-weight:800; color:#34d399;">--</div>
              <span style="font-size:0.8rem; color:var(--text-dim);">Active course accounts</span>
            </div>
          </div>
        </div>

        <!-- 2. Manage Users & Approval Requests Section -->
        <div id="sec-users" style="display:none;">
          <div class="glass-card-glow" style="padding:2rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.8rem; flex-wrap:wrap; gap:1rem;">
              <div>
                <h3 style="font-size:1.4rem; font-weight:800;">👥 Manage Users & UTR Approvals</h3>
                <p style="color:var(--text-muted); font-size:0.9rem;">
                  Review submitted UTR transaction numbers and click <strong>Approve User</strong> to grant course access.
                </p>
              </div>

              <input type="text" id="admin-search-input" class="form-input" style="width:280px;" placeholder="Search user, UTR, plan...">
            </div>

            <div style="overflow-x:auto;">
              <table style="width:100%; border-collapse:collapse; text-align:left;">
                <thead>
                  <tr style="border-bottom:1px solid rgba(255,255,255,0.1); color:var(--text-muted); font-size:0.85rem;">
                    <th style="padding:0.9rem 1rem;">USER DETAILS</th>
                    <th style="padding:0.9rem 1rem;">SELECTED PLAN</th>
                    <th style="padding:0.9rem 1rem;">SUBMITTED UTR NO.</th>
                    <th style="padding:0.9rem 1rem;">REGISTRATION DATE</th>
                    <th style="padding:0.9rem 1rem;">STATUS</th>
                    <th style="padding:0.9rem 1rem; text-align:right;">ACTION</th>
                  </tr>
                </thead>
                <tbody id="admin-users-tbody">
                  <tr><td colSpan="6" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading user records...</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 3. Payment Methods & QR Management Section -->
        <div id="sec-payments" style="display:none;">
          <div class="glass-card-glow" style="padding:2rem; border:1px solid rgba(99,102,241,0.3);">
            <h3 style="font-size:1.4rem; font-weight:800; margin-bottom:0.4rem;">
              💳 Payment Methods & Payment QR Management
            </h3>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">
              Add or upload your custom payment QR code image and edit your receiver UPI ID.
            </p>

            <div style="display:grid; grid-template-columns:250px 1fr; gap:2rem; align-items:start;">
              <div style="background:#fff; padding:1.2rem; border-radius:16px; text-align:center; box-shadow:0 10px 25px rgba(0,0,0,0.5);">
                <img id="admin-qr-preview" src="" alt="Active Payment QR Code" style="width:100%; max-height:220px; object-fit:contain; border-radius:8px; display:none;" />
                <div id="admin-qr-placeholder" style="padding:2rem 1rem; color:#0f172a; font-weight:600; font-size:0.85rem;">
                  No custom QR image uploaded.<br>(Default dynamic QR active)
                </div>
                <div style="color:#0f172a; font-weight:700; font-size:0.8rem; margin-top:0.5rem;" id="admin-upi-label">
                  kushsheta@upi
                </div>
              </div>

              <form id="admin-qr-form" style="display:flex; flex-direction:column; gap:1.2rem;">
                <div class="form-group">
                  <label class="form-label">Receiver UPI ID *</label>
                  <input type="text" id="admin-upi-input" class="form-input" placeholder="e.g. kushsheta@upi" required>
                </div>

                <div class="form-group">
                  <label class="form-label">Upload Custom Payment QR Image</label>
                  <input type="file" id="admin-qr-file" class="form-input" accept="image/*">
                </div>

                <div class="form-group">
                  <label class="form-label">Or Paste Image URL</label>
                  <input type="text" id="admin-qr-url" class="form-input" placeholder="https://example.com/qr-code.png">
                </div>

                <button type="submit" class="btn btn-primary" style="align-self:flex-start; padding:0.8rem 1.8rem;">
                  💾 Save Payment QR & UPI Method
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- 4. Pricing & Membership Tiers Section -->
        <div id="sec-pricing" style="display:none;">
          <div class="glass-card-glow" style="padding:2rem; border:1px solid rgba(168,85,247,0.3);">
            <h3 style="font-size:1.4rem; font-weight:800; margin-bottom:0.4rem;">
              🏷️ Membership Tier Names & Pricing Management
            </h3>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">
              Customize Tier 1 and Tier 2 membership names, edit prices, and upload your custom Course Cover Poster image.
            </p>

            <form id="admin-course-form" style="display:grid; grid-template-columns:1fr 1fr; gap:1.5rem;">
              <div class="form-group">
                <label class="form-label">Tier 1 Membership Name *</label>
                <input type="text" id="plan-std-name-input" class="form-input" placeholder="Standard Tier" required>
              </div>

              <div class="form-group">
                <label class="form-label">Tier 2 Membership Name *</label>
                <input type="text" id="plan-vip-name-input" class="form-input" placeholder="VIP Masterclass" required>
              </div>

              <div class="form-group">
                <label class="form-label">Tier 1 Price (₹) *</label>
                <input type="number" id="price-std-input" class="form-input" placeholder="4999" required>
              </div>

              <div class="form-group">
                <label class="form-label">Tier 1 Original Price (Strikethrough ₹)</label>
                <input type="number" id="price-std-orig-input" class="form-input" placeholder="9999">
              </div>

              <div class="form-group">
                <label class="form-label">Tier 2 Price (₹) *</label>
                <input type="number" id="price-vip-input" class="form-input" placeholder="7999" required>
              </div>

              <div class="form-group">
                <label class="form-label">Tier 2 Original Price (Strikethrough ₹)</label>
                <input type="number" id="price-vip-orig-input" class="form-input" placeholder="14999">
              </div>

              <div class="form-group" style="grid-column:1 / -1;">
                <label class="form-label">Upload Course Cover Poster Image</label>
                <input type="file" id="course-poster-file" class="form-input" accept="image/*">
              </div>

              <div class="form-group" style="grid-column:1 / -1;">
                <label class="form-label">Course Cover Poster Image URL</label>
                <input type="text" id="course-poster-url-input" class="form-input" placeholder="https://example.com/poster.jpg">
              </div>

              <div style="grid-column:1 / -1;">
                <button type="submit" class="btn btn-primary" style="padding:0.85rem 2rem;">
                  💾 Save Tier Names, Prices & Poster
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- 5. Course Content & Video Section (Features Local Video File Upload) -->
        <div id="sec-content" style="display:none;">
          <div class="glass-card-glow" style="padding:2rem; border:1px solid rgba(99,102,241,0.3);">
            <h3 style="font-size:1.4rem; font-weight:800; margin-bottom:0.4rem;">
              ✏️ Course Title, Website Description & Demo Video Management
            </h3>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">
              Change the course title name, website description text body, and upload your Demo Preview Video file from your device or paste a video link.
            </p>

            <form id="admin-title-form" style="display:flex; flex-direction:column; gap:1.2rem;">
              <div class="form-group">
                <label class="form-label">Course Title / Website Name *</label>
                <input type="text" id="title-input" class="form-input" placeholder="e.g. Kush Sheta Masterclass" required>
              </div>

              <div class="form-group">
                <label class="form-label">Website Description Body Text *</label>
                <textarea id="subtitle-input" class="form-input" rows="4" placeholder="Enter full website description text..." required style="resize:vertical;"></textarea>
                <span style="font-size:0.78rem; color:var(--text-dim); margin-top:0.2rem;">
                  This description text is displayed on the Homepage hero section and search engine metadata.
                </span>
              </div>

              <div class="form-group">
                <label class="form-label">Upload Video File from Computer / Phone (.mp4, .mov, .webm)</label>
                <input type="file" id="demo-video-file" class="form-input" accept="video/*">
                <span style="font-size:0.78rem; color:var(--text-dim); margin-top:0.2rem;">
                  Upload your video file directly from your local files.
                </span>
              </div>

              <div class="form-group">
                <label class="form-label">Or Paste YouTube / Video Link URL</label>
                <input type="text" id="demo-video-input" class="form-input" placeholder="https://www.youtube.com/watch?v=... or https://example.com/video.mp4">
              </div>

              <button type="submit" class="btn btn-primary" style="align-self:flex-start; padding:0.85rem 2rem;">
                💾 Save Website Name, Description & Demo Video
              </button>
            </form>
          </div>
        </div>
      </div>
    `;

    // Tab Switcher Handler
    const tabsMap = {
      'overview': { btn: 'menu-tab-overview', sec: 'sec-overview' },
      'users': { btn: 'menu-tab-users', sec: 'sec-users' },
      'payments': { btn: 'menu-tab-payments', sec: 'sec-payments' },
      'pricing': { btn: 'menu-tab-pricing', sec: 'sec-pricing' },
      'content': { btn: 'menu-tab-content', sec: 'sec-content' }
    };

    function switchAdminTab(targetTabKey) {
      activeAdminTab = targetTabKey;
      Object.keys(tabsMap).forEach(key => {
        const item = tabsMap[key];
        const btnEl = document.getElementById(item.btn);
        const secEl = document.getElementById(item.sec);

        if (key === targetTabKey) {
          btnEl.style.background = 'var(--primary)';
          btnEl.style.color = '#fff';
          secEl.style.display = 'block';
        } else {
          btnEl.style.background = 'transparent';
          btnEl.style.color = 'var(--text-muted)';
          secEl.style.display = 'none';
        }
      });
    }

    Object.keys(tabsMap).forEach(key => {
      document.getElementById(tabsMap[key].btn).onclick = () => switchAdminTab(key);
    });

    document.getElementById('admin-logout-btn').onclick = () => {
      adminToken = null;
      sessionStorage.removeItem('adminToken');
      navigate('/admin-login');
    };

    let allUsers = [];
    let currentQrBase64 = '';
    let currentPosterBase64 = '';
    let currentVideoBase64 = '';

    async function loadAdminData() {
      try {
        const statsRes = await fetch('/api/admin/stats', { headers: { Authorization: adminToken } });
        if (!statsRes.ok) throw new Error('Unauthorized or session expired.');
        const statsData = await statsRes.json();

        document.getElementById('stat-visits').innerText = statsData.visits.toLocaleString();
        document.getElementById('stat-logins').innerText = statsData.loginAttempts.toLocaleString();
        document.getElementById('stat-pending').innerText = statsData.pendingApprovals;
        document.getElementById('stat-approved').innerText = statsData.approvedUsers;

        if (statsData.courseTitle) document.getElementById('title-input').value = statsData.courseTitle;
        if (statsData.courseSubtitle) document.getElementById('subtitle-input').value = statsData.courseSubtitle;
        
        if (statsData.demoVideoUrl) {
          currentVideoBase64 = statsData.demoVideoUrl;
          document.getElementById('demo-video-input').value = statsData.demoVideoUrl.startsWith('data:') ? '' : statsData.demoVideoUrl;
        }

        if (statsData.planStdName) document.getElementById('plan-std-name-input').value = statsData.planStdName;
        if (statsData.planVipName) document.getElementById('plan-vip-name-input').value = statsData.planVipName;

        if (statsData.priceStandard) document.getElementById('price-std-input').value = statsData.priceStandard;
        if (statsData.priceStandardOrig) document.getElementById('price-std-orig-input').value = statsData.priceStandardOrig;
        if (statsData.priceVip) document.getElementById('price-vip-input').value = statsData.priceVip;
        if (statsData.priceVipOrig) document.getElementById('price-vip-orig-input').value = statsData.priceVipOrig;

        if (statsData.coursePosterUrl) {
          currentPosterBase64 = statsData.coursePosterUrl;
          document.getElementById('course-poster-url-input').value = statsData.coursePosterUrl.startsWith('data:') ? '' : statsData.coursePosterUrl;
        }

        if (statsData.upiId) {
          document.getElementById('admin-upi-input').value = statsData.upiId;
          document.getElementById('admin-upi-label').innerText = statsData.upiId;
        }

        if (statsData.qrImageUrl) {
          currentQrBase64 = statsData.qrImageUrl;
          document.getElementById('admin-qr-url').value = statsData.qrImageUrl.startsWith('data:') ? '' : statsData.qrImageUrl;
          const img = document.getElementById('admin-qr-preview');
          img.src = statsData.qrImageUrl;
          img.style.display = 'block';
          document.getElementById('admin-qr-placeholder').style.display = 'none';
        }

        const usersRes = await fetch('/api/admin/users', { headers: { Authorization: adminToken } });
        const usersData = await usersRes.json();
        allUsers = usersData.users || [];
        renderTable(allUsers);
      } catch (err) {
        alert(err.message);
        adminToken = null;
        sessionStorage.removeItem('adminToken');
        navigate('/admin-login');
      }
    }

    // Video File Selection Listener
    document.getElementById('demo-video-file').onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          currentVideoBase64 = evt.target.result;
        };
        reader.readAsDataURL(file);
      }
    };

    // Title, Subtitle Description & Demo Video Form Submit
    document.getElementById('admin-title-form').onsubmit = async (e) => {
      e.preventDefault();
      const cTitle = document.getElementById('title-input').value.trim();
      const cSub = document.getElementById('subtitle-input').value.trim();
      const cVidInput = document.getElementById('demo-video-input').value.trim();

      const finalVideoUrl = currentVideoBase64 || cVidInput;

      try {
        const res = await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: adminToken },
          body: JSON.stringify({
            courseTitle: cTitle,
            courseSubtitle: cSub,
            demoVideoUrl: finalVideoUrl
          })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to save website name & video.');

        const notice = document.getElementById('admin-notice');
        notice.style.display = 'flex';
        notice.innerText = 'Website name, description & demo video saved successfully!';
        setTimeout(() => notice.style.display = 'none', 3500);

        await fetchSiteSettings();
        loadAdminData();
      } catch (err) {
        alert(err.message);
      }
    };

    // Poster Image File Upload Handler
    document.getElementById('course-poster-file').onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          currentPosterBase64 = evt.target.result;
        };
        reader.readAsDataURL(file);
      }
    };

    // Save Tier Names, Course Pricing & Poster Form Submit
    document.getElementById('admin-course-form').onsubmit = async (e) => {
      e.preventDefault();
      const pStdName = document.getElementById('plan-std-name-input').value.trim();
      const pVipName = document.getElementById('plan-vip-name-input').value.trim();
      const pStd = document.getElementById('price-std-input').value;
      const pStdOrig = document.getElementById('price-std-orig-input').value;
      const pVip = document.getElementById('price-vip-input').value;
      const pVipOrig = document.getElementById('price-vip-orig-input').value;
      const posterUrlInput = document.getElementById('course-poster-url-input').value.trim();

      const finalPoster = currentPosterBase64 || posterUrlInput;

      try {
        const res = await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: adminToken },
          body: JSON.stringify({
            planStdName: pStdName,
            planVipName: pVipName,
            priceStandard: pStd,
            priceStandardOrig: pStdOrig,
            priceVip: pVip,
            priceVipOrig: pVipOrig,
            coursePosterUrl: finalPoster
          })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to save course settings.');

        const notice = document.getElementById('admin-notice');
        notice.style.display = 'flex';
        notice.innerText = 'Membership tier names, prices & cover poster saved successfully!';
        setTimeout(() => notice.style.display = 'none', 3500);

        await fetchSiteSettings();
        loadAdminData();
      } catch (err) {
        alert(err.message);
      }
    };

    // QR Image File Upload Handler
    document.getElementById('admin-qr-file').onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          currentQrBase64 = event.target.result;
          const img = document.getElementById('admin-qr-preview');
          img.src = currentQrBase64;
          img.style.display = 'block';
          document.getElementById('admin-qr-placeholder').style.display = 'none';
        };
        reader.readAsDataURL(file);
      }
    };

    // Save Payment QR Form Submit
    document.getElementById('admin-qr-form').onsubmit = async (e) => {
      e.preventDefault();
      const upiIdVal = document.getElementById('admin-upi-input').value.trim();
      const qrUrlVal = document.getElementById('admin-qr-url').value.trim();

      const finalQrUrl = currentQrBase64 || qrUrlVal;

      try {
        const res = await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: adminToken },
          body: JSON.stringify({ upiId: upiIdVal, qrImageUrl: finalQrUrl })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to save QR settings.');

        const notice = document.getElementById('admin-notice');
        notice.style.display = 'flex';
        notice.innerText = 'Payment QR Code & UPI settings updated successfully!';
        setTimeout(() => notice.style.display = 'none', 3500);

        loadAdminData();
      } catch (err) {
        alert(err.message);
      }
    };

    function renderTable(usersList) {
      const tbody = document.getElementById('admin-users-tbody');
      if (usersList.length === 0) {
        tbody.innerHTML = `<tr><td colSpan="6" style="text-align:center; padding:2.5rem; color:var(--text-muted);">No matching users found.</td></tr>`;
        return;
      }

      tbody.innerHTML = usersList.map(u => `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.05); font-size:0.92rem;">
          <td style="padding:1rem;">
            <div style="font-weight:700;">${u.username}</div>
            <div style="font-size:0.8rem; color:var(--text-muted);">${u.email}</div>
          </td>
          <td style="padding:1rem;">
            <span style="font-weight:600; color:var(--primary);">${u.plan}</span>
          </td>
          <td style="padding:1rem;">
            <span style="font-family:monospace; font-size:0.95rem; background:rgba(255,255,255,0.06); padding:0.3rem 0.6rem; border-radius:6px; border:1px solid rgba(255,255,255,0.1); color:#38bdf8;">
              ${u.utr}
            </span>
          </td>
          <td style="padding:1rem; color:var(--text-muted); font-size:0.85rem;">
            ${new Date(u.createdAt).toLocaleDateString()} ${new Date(u.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
          </td>
          <td style="padding:1rem;">
            ${
              u.status === 'approved'
                ? `<span class="badge badge-approved">✓ Approved</span>`
                : u.status === 'rejected'
                ? `<span class="badge" style="background:rgba(239,68,68,0.15); color:#fca5a5; border:1px solid rgba(239,68,68,0.3);">Rejected</span>`
                : `<span class="badge badge-pending">⏳ Pending Approval</span>`
            }
          </td>
          <td style="padding:1rem; text-align:right;">
            ${
              u.status === 'pending'
                ? `<div style="display:flex; gap:0.5rem; justify-content:flex-end;">
                    <button class="btn btn-success approve-btn" data-id="${u.id}" data-username="${u.username}">Approve User</button>
                    <button class="btn btn-secondary reject-btn" data-id="${u.id}" style="border:1px solid rgba(239,68,68,0.4); color:#fca5a5; padding:0.55rem 0.8rem; font-size:0.82rem;">Reject</button>
                  </div>`
                : `<span style="font-size:0.82rem; color:${u.status === 'approved' ? '#34d399' : '#fca5a5'}; font-weight:600;">
                    ${u.status === 'approved' ? 'Access Granted' : 'Request Rejected'}
                  </span>`
            }
          </td>
        </tr>
      `).join('');

      document.querySelectorAll('.approve-btn').forEach(btn => {
        btn.onclick = async () => {
          const userId = btn.getAttribute('data-id');
          const username = btn.getAttribute('data-username');
          btn.innerText = 'Approving...';

          try {
            const res = await fetch('/api/admin/approve', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: adminToken },
              body: JSON.stringify({ userId })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Approval failed');

            const notice = document.getElementById('admin-notice');
            notice.style.display = 'flex';
            notice.innerText = `User "${username}" approved! Dashboard access granted.`;
            setTimeout(() => notice.style.display = 'none', 3500);

            loadAdminData();
          } catch (e) {
            alert(e.message);
          }
        };
      });

      document.querySelectorAll('.reject-btn').forEach(btn => {
        btn.onclick = async () => {
          const userId = btn.getAttribute('data-id');
          btn.innerText = 'Rejecting...';

          try {
            const res = await fetch('/api/admin/reject', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: adminToken },
              body: JSON.stringify({ userId })
            });

            if (res.ok) {
              loadAdminData();
            }
          } catch (e) {
            alert(e.message);
          }
        };
      });
    }

    document.getElementById('admin-sync-btn').onclick = loadAdminData;

    document.getElementById('admin-search-input').oninput = (e) => {
      const q = e.target.value.toLowerCase();
      const filtered = allUsers.filter(u => 
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.utr.toLowerCase().includes(q) ||
        u.plan.toLowerCase().includes(q)
      );
      renderTable(filtered);
    };

    loadAdminData();
  }

  // Router Dispatcher
  function router() {
    renderNavbar();
    const route = getRoute();

    if (route === '/' || route === '') {
      renderHomePage();
    } else if (route === '/payment') {
      renderPaymentPage();
    } else if (route === '/auth') {
      renderAuthPage();
    } else if (route === '/dashboard') {
      renderDashboardPage();
    } else if (route === '/admin-login') {
      renderAdminLoginPage();
    } else if (route === '/admin-panel') {
      renderAdminPanelPage();
    } else {
      renderHomePage();
    }
  }

  window.addEventListener('hashchange', router);
  window.addEventListener('load', router);
})();
