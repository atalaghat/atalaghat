/* Official Website v4 — Interactive Logic (Bilingual EN/FA, Light/Dark, 28 Services, 20 Works, 5-Step Wizard) */
'use strict';

(function () {
  const DATA = window.SITE_DATA;
  if (!DATA) return;

  const state = {
    lang: 'en',
    theme: 'light',
    pillar: 'all',
    dept: 'all',
    serviceQuery: '',
    projFilter: 'all',
    pubFilter: 'all',
    pubQuery: '',
    pubExpanded: false,
    wizStep: 1,
    wizDept: 'dept_claims',
    wizParams: {},
    wizUrgency: 'standard',
    wizFiles: [],
    wizNda: true,
    wizContact: { name: '', org: '', email: '', phone: '' }
  };

  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };

  const escapeHTML = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const t = (key) => (DATA.i18n[state.lang] && DATA.i18n[state.lang][key]) || DATA.i18n.en[key] || '';

  const toFaDigits = (v) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

  /* --- Language & Theme --- */
  function setLanguage(lang) {
    state.lang = lang === 'fa' ? 'fa' : 'en';
    const root = document.documentElement;
    root.lang = state.lang;
    root.dir = state.lang === 'fa' ? 'rtl' : 'ltr';
    storage.set('talaghat-lang', state.lang);

    document.querySelectorAll('[data-i]').forEach((el) => {
      const val = t(el.dataset.i);
      if (val) el.textContent = val;
    });

    const langBtn = document.getElementById('langToggle');
    if (langBtn) {
      langBtn.textContent = t('langToggle');
      langBtn.setAttribute('aria-label', state.lang === 'fa' ? 'Switch language to English' : 'تغییر زبان به فارسی');
    }

    const svcSearch = document.getElementById('serviceSearch');
    if (svcSearch) svcSearch.placeholder = t('servicesSearchPlaceholder');

    const pubSearch = document.getElementById('pubSearch');
    if (pubSearch) pubSearch.placeholder = t('pubSearchPlaceholder');

    renderEntities();
    renderDeptChips();
    renderServices();
    renderProjects();
    renderPublications();
    renderCredentials();
    renderEcosystem();
    renderWizardAll();
    renderContactChannels();
    updateShowcaseSlide(activeShowcaseIdx);
  }

  function setTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = state.theme;
    storage.set('talaghat-theme', state.theme);
  }

  /* --- 3-Entity Leadership Section --- */
  function renderEntities() {
    const grid = document.getElementById('entitiesGrid');
    if (!grid) return;
    const isFa = state.lang === 'fa';
    grid.innerHTML = DATA.entitiesData.map((ent) => {
      const tags = isFa ? ent.tagsFa : ent.tagsEn;
      const btnLabel = isFa ? 'مشاهده خدمات این محور' : 'Filter Pillar Services';
      const visitLabel = isFa ? 'پورتال رسمی وب‌آلفا ↗' : 'Visit WebAlfa Portal ↗';
      return `<article class="entity-card">
        <div class="entity-cover">
          <img src="${escapeHTML(ent.art)}" alt="${escapeHTML(isFa ? ent.nameFa : ent.nameEn)}">
          <span class="entity-badge">${escapeHTML(isFa ? ent.badgeFa : ent.badgeEn)}</span>
        </div>
        <div class="entity-body">
          <h3>${escapeHTML(isFa ? ent.nameFa : ent.nameEn)}</h3>
          <p class="entity-role">${escapeHTML(isFa ? ent.roleFa : ent.roleEn)}</p>
          <p class="entity-desc">${escapeHTML(isFa ? ent.descFa : ent.descEn)}</p>
          <div class="tag-row">${tags.map((tg) => `<span class="pill-tag">${escapeHTML(tg)}</span>`).join('')}</div>
          <div class="entity-actions">
            <a href="#services" class="btn btn-outline entity-filter-link" data-pillar-jump="${ent.filterAction}">${btnLabel}</a>
            ${ent.url ? `<a href="${escapeHTML(ent.url)}" target="_blank" rel="noopener" class="btn-link">${visitLabel}</a>` : ''}
          </div>
        </div>
      </article>`;
    }).join('');

    grid.querySelectorAll('.entity-filter-link').forEach((link) => {
      link.addEventListener('click', () => {
        setPillar(link.dataset.pillarJump);
      });
    });
  }

  /* --- 28-Service Matrix & 10 Departments --- */
  function setPillar(pillar) {
    state.pillar = pillar;
    state.dept = 'all';
    document.querySelectorAll('[data-pillar]').forEach((b) => {
      const active = b.dataset.pillar === pillar;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderDeptChips();
    renderServices();
  }

  function renderDeptChips() {
    const wrap = document.getElementById('deptChips');
    if (!wrap) return;
    const isFa = state.lang === 'fa';
    const depts = DATA.departmentsData.filter((d) => state.pillar === 'all' || d.pillar === state.pillar);
    const chips = [
      `<button type="button" class="dept-chip ${state.dept === 'all' ? 'active' : ''}" data-dept="all" aria-pressed="${state.dept === 'all'}">${escapeHTML(t('deptAll'))}</button>`
    ].concat(depts.map((d) => {
      const active = state.dept === d.id;
      const lbl = `${d.num} · ${isFa ? d.nameFa : d.nameEn}`;
      return `<button type="button" class="dept-chip ${active ? 'active' : ''}" data-dept="${d.id}" aria-pressed="${active}">${escapeHTML(lbl)}</button>`;
    }));

    wrap.innerHTML = chips.join('');
    wrap.querySelectorAll('.dept-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dept = btn.dataset.dept;
        renderDeptChips();
        renderServices();
      });
    });
  }

  function renderServices() {
    const grid = document.getElementById('servicesGrid');
    const countEl = document.getElementById('serviceCount');
    if (!grid) return;

    const isFa = state.lang === 'fa';
    const q = state.serviceQuery.trim().toLowerCase();

    const filtered = DATA.servicesData.filter((svc) => {
      if (state.pillar !== 'all' && svc.pillar !== state.pillar) return false;
      if (state.dept !== 'all' && !svc.departments.includes(state.dept)) return false;
      if (!q) return true;
      const hay = `${svc.code} ${svc.titleEn} ${svc.titleFa} ${svc.descEn} ${svc.descFa} ${svc.badgeEn} ${svc.badgeFa} ${svc.standards.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    if (countEl) {
      const n = isFa ? toFaDigits(filtered.length) : filtered.length;
      countEl.textContent = `${n} ${t('servicesShownSuffix')}`;
    }

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-box">${escapeHTML(t('servicesEmpty'))}</div>`;
      return;
    }

    grid.innerHTML = filtered.map((svc) => {
      const badgeCls = svc.pillar === 'civil' ? 'badge-civil' : (svc.pillar === 'web' ? 'badge-web' : 'badge-ai');
      const ownerLbl = svc.pillar === 'civil'
        ? (isFa ? 'آرکانویان' : 'Arka Noyan')
        : (svc.pillar === 'web' ? (isFa ? 'وب‌آلفا' : 'WebAlfa') : (isFa ? 'پژوهش حقیقی' : 'Academic R&D'));
      return `<article class="service-card">
        <div class="service-top">
          <span class="service-code">${escapeHTML(svc.code)} · ${escapeHTML(ownerLbl)}</span>
          <span class="service-badge ${badgeCls}">${escapeHTML(isFa ? svc.badgeFa : svc.badgeEn)}</span>
        </div>
        <h3>${escapeHTML(isFa ? svc.titleFa : svc.titleEn)}</h3>
        <p>${escapeHTML(isFa ? svc.descFa : svc.descEn)}</p>
        <div class="tag-row">${svc.standards.map((st) => `<span class="pill-tag" dir="ltr">${escapeHTML(st)}</span>`).join('')}</div>
      </article>`;
    }).join('');
  }

  /* --- 12 Landmark Case Studies --- */
  function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;
    const isFa = state.lang === 'fa';
    const items = DATA.projectsData.filter((p) => state.projFilter === 'all' || p.cat === state.projFilter);

    grid.innerHTML = items.map((p) => `
      <article class="project-card">
        <div class="project-thumb">
          <img src="${escapeHTML(p.art)}" alt="${escapeHTML(isFa ? p.titleFa : p.titleEn)}">
          <span class="project-period">${escapeHTML(p.period)}</span>
        </div>
        <div class="project-body">
          <span class="project-client">${escapeHTML(isFa ? p.clientFa : p.clientEn)}</span>
          <h3>${escapeHTML(isFa ? p.titleFa : p.titleEn)}</h3>
          <p>${escapeHTML(isFa ? p.summaryFa : p.summaryEn)}</p>
          <div class="tag-row">${p.tags.map((tg) => `<span class="pill-tag" dir="ltr">${escapeHTML(tg)}</span>`).join('')}</div>
          <button type="button" class="btn btn-outline project-inspect-btn" data-proj-id="${p.id}">${escapeHTML(t('projInspect'))}</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('.project-inspect-btn').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.projId));
    });
  }

  function openProjectModal(projId) {
    const proj = DATA.projectsData.find((p) => p.id === projId);
    const dialog = document.getElementById('projDialog');
    const titleEl = document.getElementById('projDialogTitle');
    const bodyEl = document.getElementById('projDialogBody');
    if (!proj || !dialog || !bodyEl) return;
    const isFa = state.lang === 'fa';
    titleEl.textContent = isFa ? proj.titleFa : proj.titleEn;
    const delivs = isFa ? proj.deliverablesFa : proj.deliverablesEn;
    bodyEl.innerHTML = `
      <p><strong>${escapeHTML(isFa ? proj.clientFa : proj.clientEn)}</strong> · <span dir="ltr">${escapeHTML(proj.period)}</span></p>
      <div><h4>${isFa ? 'مسئله و چالش مهندسی' : 'Engineering Challenge'}</h4><p>${escapeHTML(isFa ? proj.challengeFa : proj.challengeEn)}</p></div>
      <div><h4>${isFa ? 'متدولوژی و استانداردهای حاکم' : 'Methodology & Governing Standards'}</h4><p>${escapeHTML(isFa ? proj.methodFa : proj.methodEn)}</p></div>
      <div><h4>${isFa ? 'خروجی‌ها و شواهد مستند' : 'Verified Deliverables & Evidence'}</h4><ul>${delivs.map((d) => `<li>${escapeHTML(d)}</li>`).join('')}</ul></div>
    `;
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }

  /* --- 20 Scientific Works Catalog & BibTeX --- */
  function renderPublications() {
    const list = document.getElementById('publicationsList');
    const countEl = document.getElementById('pubCount');
    const moreBtn = document.getElementById('pubShowMore');
    if (!list) return;

    const isFa = state.lang === 'fa';
    const q = state.pubQuery.trim().toLowerCase();

    const matches = DATA.publicationsData.filter((p) => {
      if (state.pubFilter !== 'all' && p.Status !== state.pubFilter) return false;
      if (!q) return true;
      const hay = `${p.ExactTitle} ${p.TitleFA} ${p.Authors} ${p.Journal} ${p.DOI} ${p.Year}`.toLowerCase();
      return hay.includes(q);
    });

    const shown = state.pubExpanded ? matches : matches.slice(0, 6);
    if (countEl) {
      countEl.textContent = isFa
        ? `${toFaDigits(matches.length)} اثر علمی یافت شد (از مجموع ۲۰ اثر)`
        : `${matches.length} ${matches.length === 1 ? 'work' : 'works'} shown (20 total record)`;
    }

    if (!shown.length) {
      list.innerHTML = `<div class="empty-box">${isFa ? 'اثری با این عبارت پیدا نشد.' : 'No matching publications found.'}</div>`;
    } else {
      list.innerHTML = shown.map((p) => {
        const isPub = p.Status === 'published';
        const statusCls = isPub ? 'status-pub' : 'status-review';
        const statusText = isPub ? t('pubStatusPublished') : t('pubStatusReview');
        return `<article class="pub-item">
          <div class="pub-num-col">
            <span class="pub-index">#${escapeHTML(String(p.CVNumber).padStart(2, '0'))}</span>
            <span class="pub-year">${escapeHTML(p.Year)}</span>
          </div>
          <div class="pub-main">
            <h3>${escapeHTML(p.ExactTitle)}</h3>
            ${isFa && p.TitleFA ? `<p class="pub-title-fa">${escapeHTML(p.TitleFA)}</p>` : ''}
            <p class="pub-authors">${escapeHTML(p.Authors)}</p>
            <p class="pub-journal">${escapeHTML(p.Journal)}${p.DOI ? ` · DOI: ${escapeHTML(p.DOI)}` : ''}</p>
          </div>
          <div class="pub-meta">
            <span class="status-badge ${statusCls}">${escapeHTML(statusText)}</span>
            ${p.DOI ? `<a class="pub-btn" href="https://doi.org/${encodeURI(p.DOI)}" target="_blank" rel="noopener">${escapeHTML(t('pubDoiBtn'))} ↗</a>` : ''}
            <button type="button" class="pub-btn bib-trigger" data-cv="${escapeHTML(p.CVNumber)}">${escapeHTML(t('pubCitationBtn'))}</button>
          </div>
        </article>`;
      }).join('');
    }

    if (moreBtn) {
      moreBtn.hidden = matches.length <= 6;
      moreBtn.textContent = state.pubExpanded ? t('pubShowLess') : t('pubShowAll');
    }

    list.querySelectorAll('.bib-trigger').forEach((btn) => {
      btn.addEventListener('click', () => openBibModal(btn.dataset.cv));
    });
  }

  let activeBib = '';
  function openBibModal(cvNum) {
    const pub = DATA.publicationsData.find((p) => p.CVNumber === String(cvNum));
    const dialog = document.getElementById('bibDialog');
    if (!pub || !dialog) return;
    activeBib = pub.BibTeX;
    document.getElementById('bibDialogTitle').textContent = state.lang === 'fa' ? 'خروجی ارجاع BibTeX' : 'BibTeX Citation';
    document.getElementById('bibCiteMeta').textContent = pub.ExactCitationFromDOCX;
    document.getElementById('bibCode').textContent = pub.BibTeX;
    document.getElementById('bibCopyBtn').textContent = state.lang === 'fa' ? 'کپی متن BibTeX' : 'Copy BibTeX';
    document.getElementById('bibCopyStatus').textContent = '';
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }

  /* --- Credentials, Timeline & 7 References --- */
  function renderCredentials() {
    const isFa = state.lang === 'fa';
    const tl = document.getElementById('timelineList');
    if (tl) {
      tl.innerHTML = DATA.timelineData.map((item) => `
        <article class="tl-item">
          <span class="tl-period">${escapeHTML(isFa ? item.periodFa : item.periodEn)}</span>
          <h4>${escapeHTML(isFa ? item.titleFa : item.titleEn)}</h4>
          <div class="tl-org">${escapeHTML(isFa ? item.orgFa : item.orgEn)}</div>
          <p>${escapeHTML(isFa ? item.descFa : item.descEn)}</p>
        </article>
      `).join('');
    }

    const edu = document.getElementById('educationList');
    if (edu) {
      edu.innerHTML = DATA.educationData.map((e) => `
        <article class="edu-card">
          <span class="edu-period">${escapeHTML(e.period)}</span>
          <h4>${escapeHTML(isFa ? e.degreeFa : e.degreeEn)}</h4>
          <div class="edu-inst">${escapeHTML(isFa ? e.instFa : e.instEn)}</div>
          <p>${escapeHTML(isFa ? e.noteFa : e.noteEn)}</p>
        </article>
      `).join('');
    }

    const refs = document.getElementById('referencesGrid');
    if (refs) {
      refs.innerHTML = DATA.referencesData.map((r) => `
        <article class="ref-card">
          <h4>${escapeHTML(isFa ? r.nameFa : r.nameEn)}</h4>
          <span class="ref-role">${escapeHTML(isFa ? r.roleFa : r.roleEn)}</span>
          <p class="ref-affil">${escapeHTML(isFa ? r.affiliationFa : r.affiliationEn)}</p>
          <a class="ref-email" href="mailto:${escapeHTML(r.email)}">${escapeHTML(r.email)}</a>
        </article>
      `).join('');
    }
  }

  /* --- Global Ecosystem Hub --- */
  function renderEcosystem() {
    const grid = document.getElementById('ecosystemGrid');
    if (!grid) return;
    const isFa = state.lang === 'fa';
    grid.innerHTML = DATA.ecosystemData.map((node) => {
      const statusHtml = `<span class="eco-status ${node.live ? 'live' : 'soon'}">${escapeHTML(node.live ? t('ecoLive') : t('ecoSoon'))}</span>`;
      const inner = `
        <div class="eco-top">
          <strong>${escapeHTML(isFa ? node.nameFa : node.nameEn)}</strong>
          ${statusHtml}
        </div>
        <span class="eco-handle">${escapeHTML(node.handle)}</span>
        <span class="eco-metric">${escapeHTML(isFa ? node.metricFa : node.metricEn)}</span>
      `;
      if (node.live && node.url) {
        return `<a class="eco-card" href="${escapeHTML(node.url)}" target="_blank" rel="noopener">${inner}</a>`;
      }
      return `<div class="eco-card is-soon" aria-disabled="true">${inner}</div>`;
    }).join('');
  }

  /* --- 5-Step Project Scoping & Consultation Intake Wizard --- */
  function getActiveDept() {
    return DATA.departmentsData.find((d) => d.id === state.wizDept) || DATA.departmentsData[0];
  }

  function initDeptDefaultParams(deptId) {
    const schema = DATA.intakeFieldsByDept[deptId];
    if (!schema) return;
    const defaults = {};
    schema.fields.forEach((f) => {
      defaults[f.id] = f.type === 'select' ? f.options[0].v : f.def;
    });
    state.wizParams = defaults;
  }

  function calculateEstimate() {
    const dept = getActiveDept();
    const schema = DATA.intakeFieldsByDept[dept.id];
    let weight = 1.0;

    schema.fields.forEach((f) => {
      const val = state.wizParams[f.id];
      if (f.type === 'select') {
        const opt = f.options.find((o) => o.v === val) || f.options[0];
        weight += opt.w || 0;
      } else if (f.type === 'number') {
        const n = Number(val) || f.def || 1;
        if (f.id === 'updates') weight += Math.min(0.6, n * 0.03);
        else if (f.id === 'gfa') weight += Math.min(0.8, Math.pow(n / 1000, 0.5) * 0.12);
        else if (f.id === 'tonnage') weight += Math.min(0.8, Math.pow(n / 100, 0.5) * 0.15);
        else if (f.id === 'activities') weight += Math.min(0.6, n / 2000);
        else weight += Math.min(0.4, n * 0.015);
      }
    });

    const urgencyMap = {
      standard: { mu: 1.0, en: 'Standard Delivery (1.0x)', fa: 'تحویل عادی (ضریب ۱٫۰)' },
      accelerated: { mu: 0.6, en: 'Accelerated Priority (0.6x)', fa: 'اولویت تسریع‌شده (ضریب ۰٫۶)' },
      emergency: { mu: 0.35, en: 'Emergency Triage (< 7 Days)', fa: 'رسیدگی اضطراری (کمتر از ۷ روز)' }
    };
    const u = urgencyMap[state.wizUrgency] || urgencyMap.standard;
    const estDays = Math.max(3, Math.ceil(dept.baseDays * weight * u.mu));
    const maxDays = estDays + Math.max(2, Math.round(estDays * 0.25));

    return {
      dept,
      schema,
      weight: Number(weight.toFixed(2)),
      estDays,
      maxDays,
      urgencyLabelEn: u.en,
      urgencyLabelFa: u.fa
    };
  }

  function buildInquirySummaryText() {
    const isFa = state.lang === 'fa';
    const est = calculateEstimate();
    const fieldsLines = est.schema.fields.map((f) => {
      const val = state.wizParams[f.id];
      let valLabel = val;
      if (f.type === 'select') {
        const opt = f.options.find((o) => o.v === val) || f.options[0];
        valLabel = isFa ? opt.fa : opt.en;
      }
      return `- ${isFa ? f.labelFa : f.labelEn}: ${valLabel}`;
    }).join('\n');

    const filesList = state.wizFiles.length
      ? state.wizFiles.map((f) => `${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`).join(', ')
      : (isFa ? 'بدون فایل پیوست (ارسال در مرحله گفتگو)' : 'None selected yet (to be shared upon confirmation)');

    if (isFa) {
      return [
        'خلاصه استعلام پروژه — پورتال رسمی دکتر محمدامین طلاقت',
        `دپارتمان تخصصی: ${est.dept.num} — ${est.dept.nameFa}`,
        `نهاد اجرایی مسئول: ${est.dept.entityFa}`,
        `سطح فوریت: ${est.urgencyLabelFa}`,
        `ضریب پیچیدگی تخمینی: ${est.weight} | بازه زمانی برآوردشده: ${toFaDigits(est.estDays)} تا ${toFaDigits(est.maxDays)} روز کاری`,
        `وضعیت محرمانگی (Mutual NDA): ${state.wizNda ? 'تأیید و فعال' : 'تأییدنشده'}`,
        'پارامترهای فنی:',
        fieldsLines,
        `فهرست فایل‌های اعلام‌شده: ${filesList}`,
        `متقاضی: ${state.wizContact.name || '—'} | مجموعه: ${state.wizContact.org || '—'}`,
        `ایمیل: ${state.wizContact.email || '—'} | تماس/واتساپ: ${state.wizContact.phone || '—'}`
      ].join('\n');
    }

    return [
      'PROJECT SCOPING BRIEF — Dr. Mohammad Amin Talaghat Portal',
      `Department: ${est.dept.num} — ${est.dept.nameEn}`,
      `Governing Entity: ${est.dept.entityEn}`,
      `Urgency Tier: ${est.urgencyLabelEn}`,
      `Complexity Factor: ${est.weight}x | Estimated Turnaround: ${est.estDays}–${est.maxDays} Business Days`,
      `Mutual NDA Status: ${state.wizNda ? 'Requested & Active' : 'Not Checked'}`,
      'Technical Parameters:',
      fieldsLines,
      `Document Manifest: ${filesList}`,
      `Contact: ${state.wizContact.name || '—'} | Organization: ${state.wizContact.org || '—'}`,
      `Email: ${state.wizContact.email || '—'} | Phone/WhatsApp: ${state.wizContact.phone || '—'}`
    ].join('\n');
  }

  function renderWizardAll() {
    const isFa = state.lang === 'fa';
    const shell = document.getElementById('wizardShell');
    if (!shell) return;

    // Step indicators & panes
    shell.querySelectorAll('.wizard-steps li').forEach((li) => {
      const s = Number(li.dataset.step);
      li.classList.toggle('active', s === state.wizStep);
      li.classList.toggle('done', s < state.wizStep);
    });
    shell.querySelectorAll('.wizard-pane').forEach((pane) => {
      pane.hidden = Number(pane.dataset.pane) !== state.wizStep;
    });

    const prevBtn = document.getElementById('wizPrev');
    const nextBtn = document.getElementById('wizNext');
    if (prevBtn) prevBtn.disabled = state.wizStep === 1;
    if (nextBtn) nextBtn.hidden = state.wizStep === 5;

    // Step 1: 10 Departments
    const deptGrid = document.getElementById('wizDeptGrid');
    if (deptGrid) {
      deptGrid.innerHTML = DATA.departmentsData.map((d) => {
        const sel = state.wizDept === d.id;
        return `<button type="button" class="wiz-dept-btn ${sel ? 'selected' : ''}" data-wdept="${d.id}" aria-pressed="${sel}">
          <div>
            <strong>${escapeHTML(isFa ? d.nameFa : d.nameEn)}</strong>
            <small>${escapeHTML(isFa ? d.entityFa : d.entityEn)}</small>
          </div>
          <span class="wiz-num">${escapeHTML(d.num)}</span>
        </button>`;
      }).join('');
      deptGrid.querySelectorAll('.wiz-dept-btn').forEach((b) => {
        b.addEventListener('click', () => {
          state.wizDept = b.dataset.wdept;
          initDeptDefaultParams(state.wizDept);
          renderWizardAll();
        });
      });
    }

    // Step 2: Dynamic fields
    const dynWrap = document.getElementById('wizDynamicFields');
    const schema = DATA.intakeFieldsByDept[state.wizDept];
    if (dynWrap && schema) {
      dynWrap.innerHTML = schema.fields.map((f) => {
        const curVal = state.wizParams[f.id] ?? (f.type === 'select' ? f.options[0].v : f.def);
        if (f.type === 'select') {
          return `<div class="wiz-field"><label>${escapeHTML(isFa ? f.labelFa : f.labelEn)}
            <select data-param="${f.id}">${f.options.map((o) => `<option value="${escapeHTML(o.v)}" ${curVal === o.v ? 'selected' : ''}>${escapeHTML(isFa ? o.fa : o.en)}</option>`).join('')}</select>
          </label></div>`;
        }
        return `<div class="wiz-field"><label>${escapeHTML(isFa ? f.labelFa : f.labelEn)}
          <input type="number" min="${f.min}" max="${f.max}" value="${escapeHTML(curVal)}" data-param="${f.id}">
        </label></div>`;
      }).join('');

      dynWrap.querySelectorAll('[data-param]').forEach((input) => {
        input.addEventListener('input', () => {
          state.wizParams[input.dataset.param] = input.value;
          updateStep5Outputs();
        });
      });
    }

    // Step 3: Urgency tiers
    const urgWrap = document.getElementById('wizUrgencyGrid');
    if (urgWrap) {
      const tiers = [
        { id: 'standard', mult: '1.0x', enTitle: 'Standard Delivery', faTitle: 'تحویل عادی', enDesc: 'Normal engineering review queue with optimal cost efficiency.', faDesc: 'بررسی دقیق کارشناسی در صف عادی با بهینه‌ترین هزینه مشاوره.' },
        { id: 'accelerated', mult: '0.6x', enTitle: 'Accelerated Priority', faTitle: 'اولویت تسریع‌شده', enDesc: 'Dedicated senior sprint for upcoming client or arbitration deadlines (7–14 days).', faDesc: 'تیم موازی کارشناسی ویژه مهلت‌های کارفرمایی یا جلسات ظرف ۷ تا ۱۴ روز آینده.' },
        { id: 'emergency', mult: '0.35x', enTitle: 'Emergency Triage (< 7 Days)', faTitle: 'ممیزی اضطراری (کمتر از ۷ روز)', enDesc: 'Immediate forensic triage for critical dispute hearings or closing tenders.', faDesc: 'مداخله فوری کارشناسی برای اخطارهای قراردادی، داوری یا مناقصات نزدیک.' }
      ];
      urgWrap.innerHTML = tiers.map((tr) => `
        <button type="button" class="urgency-card ${state.wizUrgency === tr.id ? 'selected' : ''}" data-urg="${tr.id}">
          <span>${escapeHTML(tr.mult)}</span>
          <strong>${escapeHTML(isFa ? tr.faTitle : tr.enTitle)}</strong>
          <p>${escapeHTML(isFa ? tr.faDesc : tr.enDesc)}</p>
        </button>
      `).join('');
      urgWrap.querySelectorAll('.urgency-card').forEach((b) => {
        b.addEventListener('click', () => {
          state.wizUrgency = b.dataset.urg;
          renderWizardAll();
        });
      });
    }

    // Step 4: File Manifest
    const fileList = document.getElementById('wizFileList');
    if (fileList) {
      fileList.innerHTML = state.wizFiles.length
        ? state.wizFiles.map((f) => `<li>${escapeHTML(f.name)} — ${Math.max(1, Math.round(f.size / 1024))} KB</li>`).join('')
        : `<li>${isFa ? 'هنوز فایلی انتخاب نشده است (اختیاری)' : 'No local file references selected yet (optional)'}</li>`;
    }

    // Step 5 Labels & Preview
    const lblName = document.getElementById('lblClientName');
    const lblOrg = document.getElementById('lblClientOrg');
    const lblEmail = document.getElementById('lblClientEmail');
    const lblPhone = document.getElementById('lblClientPhone');
    if (lblName) lblName.textContent = isFa ? 'نام و سمت متقاضی' : 'Full Name & Role';
    if (lblOrg) lblOrg.textContent = isFa ? 'شرکت / دانشگاه / کارفرما' : 'Company / Institution';
    if (lblEmail) lblEmail.textContent = isFa ? 'ایمیل رسمی' : 'Work Email';
    if (lblPhone) lblPhone.textContent = isFa ? 'شماره تماس / واتساپ' : 'Phone / WhatsApp';

    const copyBtn = document.getElementById('btnCopyBrief');
    const dlBtn = document.getElementById('btnDownloadBrief');
    const mailBtn = document.getElementById('btnMailBrief');
    const botBtn = document.getElementById('btnTelegramBot');
    if (copyBtn) copyBtn.textContent = isFa ? 'کپی خلاصه استعلام' : 'Copy Inquiry Summary';
    if (dlBtn) dlBtn.textContent = isFa ? 'دانلود فایل خلاصه (.txt)' : 'Download Brief (.txt)';
    if (mailBtn) mailBtn.textContent = isFa ? 'ارسال با ایمیل رسمی' : 'Open Pre-Filled Email';
    if (botBtn) botBtn.textContent = isFa ? 'ارسال از ربات تلگرام @TalaghatBot' : 'Send via @TalaghatBot';

    updateStep5Outputs();
  }

  function updateStep5Outputs() {
    const isFa = state.lang === 'fa';
    const est = calculateEstimate();
    const card = document.getElementById('wizEstimateCard');
    if (card) {
      const delivs = isFa ? est.schema.deliverablesFa : est.schema.deliverablesEn;
      card.innerHTML = `
        <div class="est-metric">
          <small>${isFa ? 'نهاد متولی خدمت' : 'Governing Entity'}</small>
          <strong>${escapeHTML(isFa ? est.dept.entityFa : est.dept.entityEn)}</strong>
        </div>
        <div class="est-metric">
          <small>${isFa ? 'بازه زمانی تخمینی' : 'Estimated Turnaround'}</small>
          <strong>${isFa ? `${toFaDigits(est.estDays)} تا ${toFaDigits(est.maxDays)} روز کاری` : `${est.estDays}–${est.maxDays} Business Days`}</strong>
        </div>
        <div class="est-metric">
          <small>${isFa ? 'ضریب پیچیدگی فنی' : 'Scope Complexity Factor'}</small>
          <strong dir="ltr">${est.weight}x</strong>
        </div>
        <div class="est-deliv">
          <strong>${isFa ? 'اقلام کلیدی تحویلی:' : 'Primary Deliverables:'}</strong>
          <ul>${delivs.map((d) => `<li>${escapeHTML(d)}</li>`).join('')}</ul>
        </div>
      `;
    }
    const summaryText = buildInquirySummaryText();
    const prev = document.getElementById('wizSummaryPreview');
    if (prev) prev.textContent = summaryText;

    const mailBtn = document.getElementById('btnMailBrief');
    if (mailBtn) {
      const subject = encodeURIComponent(`[Project Scoping] ${est.dept.nameEn}`);
      const body = encodeURIComponent(summaryText);
      mailBtn.href = `mailto:atalaghat@aut.ac.ir?subject=${subject}&body=${body}`;
    }
  }

  function renderContactChannels() {
    const isFa = state.lang === 'fa';
    const wrap = document.getElementById('contactChannels');
    if (wrap) {
      const rows = [
        { href: 'mailto:atalaghat@aut.ac.ir', labelEn: 'Email (Academic / AUT)', labelFa: 'ایمیل دانشگاهی (امیرکبیر)', val: 'atalaghat@aut.ac.ir', ext: false },
        { href: 'mailto:atalaghat@gmail.com', labelEn: 'Email (Direct Advisory)', labelFa: 'ایمیل مستقیم مشاوره', val: 'atalaghat@gmail.com', ext: false },
        { href: 'https://t.me/TalaghatBot', labelEn: 'Telegram Intake Bot', labelFa: 'ربات پذیرش و ابزارهای تلگرام', val: '@TalaghatBot', ext: true },
        { href: 'https://t.me/Talaghat_CivilAI', labelEn: 'Telegram Civil AI Channel', labelFa: 'کانال تخصصی عمران و هوش مصنوعی', val: '@Talaghat_CivilAI', ext: true },
        { href: 'https://t.me/atalaghat', labelEn: 'Direct Telegram', labelFa: 'تلگرام مستقیم', val: 't.me/atalaghat', ext: true },
        { href: 'tel:+989171883502', labelEn: 'Iran Mobile & WhatsApp', labelFa: 'تلفن همراه و واتساپ (ایران)', val: '+98 917 188 3502', ext: false },
        { href: 'tel:+358417182239', labelEn: 'Finland Direct Line', labelFa: 'شماره تماس مستقیم (فنلاند)', val: '+358 41 7182 239', ext: false }
      ];
      wrap.innerHTML = rows.map((r) => `
        <a href="${escapeHTML(r.href)}" ${r.ext ? 'target="_blank" rel="noopener"' : ''}>
          <span>${escapeHTML(isFa ? r.labelFa : r.labelEn)}</span>
          <strong dir="ltr">${escapeHTML(r.val)}</strong>
        </a>
      `).join('');
    }
    const ctaBot = document.getElementById('ctaBot');
    if (ctaBot) ctaBot.textContent = isFa ? 'شروع گفتگو در ربات @TalaghatBot' : 'Telegram Intake Bot (@TalaghatBot)';
  }

  /* --- Interactive 3-Pillar Hero Showcase & Smooth Scroll Reveal --- */
  let activeShowcaseIdx = 0;
  function updateShowcaseSlide(idx) {
    const slides = [
      {
        img: 'assets/img/bg_01_contracts_pmo_forensics.jpg',
        badgeEn: 'Pillar 1 · 18 Services · Founder & CEO',
        badgeFa: 'محور اول · ۱۸ خدمت · بنیان‌گذار و مدیرعامل',
        titleEn: 'Arka Noyan · Contracts, Forensics & BIM',
        titleFa: 'آرکا نویان · امور پیمان، تأخیرات و دفتر فنی',
        descEn: 'Circular 5090 & 173073, Spec 4311, FIDIC, MSP/P6 CPM, Tekla CNC & Structural Code 2800.',
        descFa: 'بخشنامه ۵۰۹۰ و ۱۷۳۰۷۳، نشریه ۴۳۱۱، کنترل پروژه MSP/P6، تکلا و طراحی سازه.'
      },
      {
        img: 'assets/img/bg_04_webalfa_cloud_engineering.jpg',
        badgeEn: 'Pillar 2 · 5 Services · Founder & CTO',
        badgeFa: 'محور دوم · ۵ خدمت · بنیان‌گذار و مدیر فناوری',
        titleEn: 'WebAlfa · Engineering Cloud & Web Platforms',
        titleFa: 'وب‌آلفا · سامانه‌های ابری و پرتال‌های محاسباتی',
        descEn: 'Enterprise WordPress & Elementor, Custom PHP/React, Linux Cloud Hosting & Calculation Portals.',
        descFa: 'وردپرس سازمانی، برنامه‌نویسی اختصاصی PHP/React، میزبانی امن و محاسبه‌گرهای آنلاین.'
      },
      {
        img: 'assets/img/bg_02_road_digital_twin_ai.jpg',
        badgeEn: 'Pillar 3 · 20 Works · 103 Citations',
        badgeFa: 'محور سوم · ۲۰ اثر علمی · ۱۰۳ استناد',
        titleEn: 'Academic R&D · AI & Infrastructure Digital Twins',
        titleFa: 'پژوهش مستقل · هوش مصنوعی و دوقلوی دیجیتال',
        descEn: 'ISO 16739-1:2024 (IFC 4.3), YOLOv8/v11 Vision, ASTM D6433-23 PCI & Predictive Deep Learning.',
        descFa: 'استاندارد IFC 4.3، بینایی ماشین و یادگیری عمیق پیش‌بین، شاخص PCI و مقالات ISI.'
      }
    ];
    activeShowcaseIdx = ((idx % slides.length) + slides.length) % slides.length;
    const s = slides[activeShowcaseIdx];
    const isFa = state.lang === 'fa';
    const imgEl = document.getElementById('showcaseImg');
    const badgeEl = document.getElementById('showcaseBadge');
    const titleEl = document.getElementById('showcaseTitle');
    const descEl = document.getElementById('showcaseDesc');
    const tabLabels = [
      isFa ? 'آرکا نویان' : 'Arka Noyan',
      isFa ? 'وب‌آلفا' : 'WebAlfa',
      isFa ? 'پژوهش و AI' : 'Academic & AI'
    ];
    document.querySelectorAll('.showcase-tab').forEach((btn, i) => {
      const on = i === activeShowcaseIdx;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
      const sp = btn.querySelector('span');
      if (sp && tabLabels[i]) sp.textContent = tabLabels[i];
    });
    if (imgEl && imgEl.getAttribute('src') !== s.img) {
      imgEl.style.opacity = '0.35';
      imgEl.setAttribute('src', s.img);
      requestAnimationFrame(() => { imgEl.style.opacity = '1'; });
    }
    if (badgeEl) badgeEl.textContent = isFa ? s.badgeFa : s.badgeEn;
    if (titleEl) titleEl.textContent = isFa ? s.titleFa : s.titleEn;
    if (descEl) descEl.textContent = isFa ? s.descFa : s.descEn;
  }

  function initHeroShowcase() {
    const wrap = document.getElementById('heroShowcase');
    if (!wrap) return;
    document.querySelectorAll('.showcase-tab').forEach((btn) => {
      btn.addEventListener('click', () => updateShowcaseSlide(Number(btn.dataset.showcase || 0)));
    });
    updateShowcaseSlide(0);
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      let paused = false;
      wrap.addEventListener('mouseenter', () => { paused = true; });
      wrap.addEventListener('mouseleave', () => { paused = false; });
      setInterval(() => { if (!paused) updateShowcaseSlide(activeShowcaseIdx + 1); }, 5500);
    }
  }

  function initScrollReveal() {
    const els = document.querySelectorAll('.section, .proof-item, .entity-card, .project-card');
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08 });
    els.forEach((el) => { el.classList.add('reveal-item'); io.observe(el); });
  }

  /* --- Wire Event Listeners --- */
  function bindEvents() {
    document.getElementById('langToggle')?.addEventListener('click', () => {
      setLanguage(state.lang === 'en' ? 'fa' : 'en');
    });

    document.getElementById('themeToggle')?.addEventListener('click', () => {
      setTheme(state.theme === 'light' ? 'dark' : 'light');
    });

    const menuBtn = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileDrawer');
    menuBtn?.addEventListener('click', () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    drawer?.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        drawer.hidden = true;
        menuBtn?.setAttribute('aria-expanded', 'false');
      });
    });

    document.querySelectorAll('[data-pillar]').forEach((b) => {
      b.addEventListener('click', () => setPillar(b.dataset.pillar));
    });

    document.getElementById('serviceSearch')?.addEventListener('input', (e) => {
      state.serviceQuery = e.target.value;
      renderServices();
    });

    document.querySelectorAll('[data-proj]').forEach((b) => {
      b.addEventListener('click', () => {
        state.projFilter = b.dataset.proj;
        document.querySelectorAll('[data-proj]').forEach((x) => {
          const active = x === b;
          x.classList.toggle('active', active);
          x.setAttribute('aria-pressed', String(active));
        });
        renderProjects();
      });
    });

    document.querySelectorAll('[data-pub]').forEach((b) => {
      b.addEventListener('click', () => {
        state.pubFilter = b.dataset.pub;
        state.pubExpanded = false;
        document.querySelectorAll('[data-pub]').forEach((x) => {
          const active = x === b;
          x.classList.toggle('active', active);
          x.setAttribute('aria-pressed', String(active));
        });
        renderPublications();
      });
    });

    document.getElementById('pubSearch')?.addEventListener('input', (e) => {
      state.pubQuery = e.target.value;
      state.pubExpanded = false;
      renderPublications();
    });

    document.getElementById('pubShowMore')?.addEventListener('click', () => {
      state.pubExpanded = !state.pubExpanded;
      renderPublications();
    });

    document.getElementById('exportAllBib')?.addEventListener('click', () => {
      const allBib = DATA.publicationsData.map((p) => p.BibTeX).join('\n\n');
      const blob = new Blob([allBib], { type: 'application/x-bibtex;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Talaghat_20_Scientific_Works.bib';
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('bibClose')?.addEventListener('click', () => document.getElementById('bibDialog').close());
    document.getElementById('projClose')?.addEventListener('click', () => document.getElementById('projDialog').close());
    ['bibDialog', 'projDialog'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      });
    });

    document.getElementById('bibCopyBtn')?.addEventListener('click', async () => {
      const status = document.getElementById('bibCopyStatus');
      try {
        await navigator.clipboard.writeText(activeBib);
        status.textContent = state.lang === 'fa' ? 'کد BibTeX کپی شد.' : 'BibTeX copied to clipboard.';
      } catch {
        status.textContent = state.lang === 'fa' ? 'متن را به صورت دستی کپی کنید.' : 'Select the code block to copy.';
      }
    });

    // Wizard navigation
    document.getElementById('wizPrev')?.addEventListener('click', () => {
      if (state.wizStep > 1) {
        state.wizStep -= 1;
        renderWizardAll();
      }
    });
    document.getElementById('wizNext')?.addEventListener('click', () => {
      if (state.wizStep === 4) {
        const ndaErr = document.getElementById('wizNdaError');
        if (!state.wizNda) {
          if (ndaErr) ndaErr.hidden = false;
          return;
        }
        if (ndaErr) ndaErr.hidden = true;
      }
      if (state.wizStep < 5) {
        state.wizStep += 1;
        renderWizardAll();
      }
    });

    document.getElementById('wizFileInput')?.addEventListener('change', (e) => {
      state.wizFiles = Array.from(e.target.files || []).map((f) => ({ name: f.name, size: f.size }));
      renderWizardAll();
    });

    document.getElementById('wizNdaCheck')?.addEventListener('change', (e) => {
      state.wizNda = Boolean(e.target.checked);
      const ndaErr = document.getElementById('wizNdaError');
      if (state.wizNda && ndaErr) ndaErr.hidden = true;
      updateStep5Outputs();
    });

    [['wizName', 'name'], ['wizOrg', 'org'], ['wizEmail', 'email'], ['wizPhone', 'phone']].forEach(([elId, key]) => {
      document.getElementById(elId)?.addEventListener('input', (e) => {
        state.wizContact[key] = e.target.value;
        updateStep5Outputs();
      });
    });

    document.getElementById('btnCopyBrief')?.addEventListener('click', async () => {
      const st = document.getElementById('wizExportStatus');
      const txt = buildInquirySummaryText();
      try {
        await navigator.clipboard.writeText(txt);
        st.textContent = state.lang === 'fa' ? 'خلاصه استعلام در حافظه کپی شد.' : 'Inquiry summary copied to clipboard.';
      } catch {
        st.textContent = state.lang === 'fa' ? 'خلاصه آماده کپی در کادر زیر نمایش داده شده است.' : 'Summary ready in the preview box below.';
      }
    });

    document.getElementById('btnDownloadBrief')?.addEventListener('click', () => {
      const txt = buildInquirySummaryText();
      const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Talaghat_Project_Brief_${state.wizDept}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    });

    window.addEventListener('scroll', () => {
      const denom = document.documentElement.scrollHeight - window.innerHeight;
      const bar = document.querySelector('.reading-progress');
      if (bar) bar.style.width = `${denom > 0 ? (window.scrollY / denom) * 100 : 0}%`;
    }, { passive: true });
  }

  /* --- Bootstrap --- */
  initDeptDefaultParams(state.wizDept);
  const urlParams = new URLSearchParams(window.location.search || '');
  const paramLang = urlParams.get('lang');
  const paramTheme = urlParams.get('theme');

  const initialTheme = paramTheme || storage.get('talaghat-theme') || 'light';
  const initialLang = paramLang || storage.get('talaghat-lang') || 'en';

  setTheme(initialTheme);
  bindEvents();
  setLanguage(initialLang);
  initHeroShowcase();
  initScrollReveal();
})();
