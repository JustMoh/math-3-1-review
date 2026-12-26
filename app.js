/* Interactive logic for Math 3-1 Study Hub */
(function () {
  const DATA = window.STUDY_DATA;
  const QUIZ = window.QUIZ_DATA;
  const DIAGS = window.MATH_DIAGRAMS;

  const LS = {
    theme: 'm31_theme',
    tasks: 'm31_tasks',
    lessons: 'm31_lessons',
    bestScore: 'm31_best_score'
  };

  const state = {
    view: 'overview',
    unitFilter: 'all',
    search: '',
    doneTasks: new Set(JSON.parse(localStorage.getItem(LS.tasks) || '[]')),
    doneLessons: new Set(JSON.parse(localStorage.getItem(LS.lessons) || '[]')),
    quizMode: 'exam', // 'exam' | 'practice'
    quizAnswers: {},
    quizFlags: new Set(),
    quizSubmitted: false,
    quizSecondsLeft: 60 * 60,
    timerHandle: null
  };

  const allLessons = [];
  DATA.units.forEach(u => u.lessons.forEach(l => { if (!l.deleted) allLessons.push({ ...l, unitId: u.id, unitColor: u.color }); }));
  const totalTasks = DATA.studyPlan.reduce((s, d) => s + d.tasks.length, 0);
  const allQuiz = [...QUIZ.mcq.map(q => ({ ...q, type: 'mcq' })), ...QUIZ.tf.map(q => ({ ...q, type: 'tf' }))];

  function save() {
    localStorage.setItem(LS.tasks, JSON.stringify([...state.doneTasks]));
    localStorage.setItem(LS.lessons, JSON.stringify([...state.doneLessons]));
  }

  function renderMath(root) {
    if (typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(root || document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false,
        strict: false
      });
    }
  }

  /* Theme */
  function initTheme() {
    const saved = localStorage.getItem(LS.theme) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeBtn();
    document.getElementById('themeBtn').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(LS.theme, next);
      updateThemeBtn();
    });
  }
  function updateThemeBtn() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.getElementById('themeBtn').textContent = dark ? '☀️' : '🌙';
  }

  /* Navigation */
  function switchView(name) {
    state.view = name;
    document.body.setAttribute('data-view', name);
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
    document.querySelectorAll('.nav-btn, .mtab').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.goToLesson = function (lessonId) {
    if (lessonId === 'QUIZ') { switchView('quiz'); return; }
    state.unitFilter = 'all';
    state.search = '';
    const si = document.getElementById('lessonSearch');
    if (si) si.value = '';
    document.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.unit === 'all'));
    renderLessons();
    switchView('lessons');
    setTimeout(() => {
      const el = document.getElementById('lesson-' + lessonId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.style.boxShadow = '0 0 0 3px #f59e0b';
        setTimeout(() => (el.style.boxShadow = ''), 1800);
      }
    }, 120);
  };

  /* Countdown to Thu 31 Dec 2026 07:00 AM (+03:00) */
  function startCountdown() {
    const target = new Date(DATA.meta.examIso).getTime();
    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) {
        ['cdDays','cdHours','cdMins','cdSecs'].forEach(id => (document.getElementById(id).textContent = '00'));
        document.getElementById('cdStatus').textContent = 'بالتوفيق في الاختبار! توكل على الله 🤲';
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      document.getElementById('cdDays').textContent = String(d).padStart(2, '0');
      document.getElementById('cdHours').textContent = String(h).padStart(2, '0');
      document.getElementById('cdMins').textContent = String(m).padStart(2, '0');
      document.getElementById('cdSecs').textContent = String(s).padStart(2, '0');
    }
    tick();
    setInterval(tick, 1000);
  }

  /* Quote rotator */
  function initQuote() {
    const el = document.getElementById('heroQuote');
    let i = Math.floor(Math.random() * DATA.quotes.length);
    el.textContent = '✨ ' + DATA.quotes[i];
    setInterval(() => {
      i = (i + 1) % DATA.quotes.length;
      el.textContent = '✨ ' + DATA.quotes[i];
    }, 8500);
  }

  /* Progress stats */
  function updateStats() {
    const lDone = state.doneLessons.size;
    const tDone = state.doneTasks.size;
    const pct = Math.round(((lDone + tDone) / (allLessons.length + totalTasks)) * 100);
    document.getElementById('heroPct').textContent = pct + '%';
    document.getElementById('heroProgressBar').style.width = pct + '%';
    document.getElementById('statLessons').textContent = `${lDone} / ${allLessons.length}`;
    document.getElementById('statTasks').textContent = `${tDone} / ${totalTasks}`;
    const best = localStorage.getItem(LS.bestScore);
    document.getElementById('statQuiz').textContent = best ? `${best} / 40` : 'لم تبدأ';
  }

  /* Golden Pages & Schedule */
  function renderOverview() {
    document.getElementById('goldenGrid').innerHTML = DATA.goldenPages.map(g => `
      <div class="golden-card" onclick="goToLesson('${g.lesson}')">
        <div class="golden-top">
          <span class="golden-pg">${g.page}</span>
          <span class="golden-ls">درس ${g.lesson}</span>
        </div>
        <h4>${g.title}</h4>
        <p>${g.desc}</p>
      </div>
    `).join('');

    document.getElementById('scheduleBody').innerHTML = DATA.schedule.map(r => `
      <tr class="${r.highlight ? 'hl' : ''}">
        <td>${r.day}${r.highlight ? ' 🎯' : ''}</td>
        <td>${r.hijri}<br><small style="color:var(--text-muted)">${r.gregorian}</small></td>
        <td>${r.period1}</td>
        <td>${r.period2}</td>
      </tr>
    `).join('');

    document.getElementById('examRulesList').innerHTML = DATA.examRules.map(x => `<li>${x}</li>`).join('');
  }

  /* Study Plan */
  function renderPlan() {
    const wrap = document.getElementById('planGrid');
    wrap.innerHTML = DATA.studyPlan.map(day => {
      const doneCount = day.tasks.filter(t => state.doneTasks.has(t.id)).length;
      const isComplete = doneCount === day.tasks.length;
      return `
        <div class="day-card ${isComplete ? 'day-done' : ''}">
          <div class="day-head">
            <div>
              <h3>${isComplete ? '✅ ' : ''}${day.dayTitle}</h3>
              <div class="day-date">${day.dateLabel}</div>
            </div>
            <span class="day-pill">🎥 ${day.videoTotal} • ${doneCount}/${day.tasks.length}</span>
          </div>
          <div class="day-theme">${day.theme}</div>
          <ul class="task-list">
            ${day.tasks.map(t => {
              const checked = state.doneTasks.has(t.id);
              return `
                <li class="task-item ${checked ? 'checked' : ''}" data-tid="${t.id}">
                  <input type="checkbox" ${checked ? 'checked' : ''} aria-label="${t.text}">
                  <span class="task-txt">${t.text}</span>
                  ${t.lessonRef ? `<button type="button" class="task-go" data-go="${t.lessonRef}">افتح</button>` : ''}
                </li>
              `;
            }).join('')}
          </ul>
          <div class="day-tip">💡 <strong>نصيحة اليوم:</strong> ${day.tip}</div>
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('.task-item').forEach(li => {
      li.addEventListener('click', e => {
        if (e.target.classList.contains('task-go')) {
          goToLesson(e.target.dataset.go);
          return;
        }
        const id = li.dataset.tid;
        const cb = li.querySelector('input');
        if (e.target !== cb) cb.checked = !cb.checked;
        if (cb.checked) state.doneTasks.add(id); else state.doneTasks.delete(id);
        save(); updateStats(); renderPlan();
      });
    });
  }

  /* Lessons & In-page YouTube Embed */
  function buildEmbedUrl(vid) {
    return `https://www.youtube-nocookie.com/embed/${vid}?rel=0&modestbranding=1&autoplay=1`;
  }

  window.toggleInlineVideo = function (lessonId, vid, title, author) {
    const slot = document.getElementById('vid-' + lessonId);
    if (!slot) return;
    const isOpen = slot.classList.contains('open');
    // Close any other open inline video to avoid audio overlap
    document.querySelectorAll('.inline-video-slot.open').forEach(el => {
      el.classList.remove('open');
      el.innerHTML = '';
    });
    if (isOpen) return;
    slot.classList.add('open');
    slot.innerHTML = `
      <div class="video-bar">
        <span>🎥 ${title} — <strong>${author}</strong></span>
        <div style="display:flex;gap:8px;align-items:center">
          <a href="https://www.youtube.com/watch?v=${vid}" target="_blank" rel="noopener">فتح بيوتيوب ↗</a>
          <button type="button" class="video-close-btn" onclick="toggleInlineVideo('${lessonId}','${vid}','','')">إغلاق ✕</button>
        </div>
      </div>
      <div class="video-frame-wrap">
        <iframe src="${buildEmbedUrl(vid)}" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
      </div>
    `;
  };

  window.openTheater = function (vid, title, author) {
    // Pause any inline video
    document.querySelectorAll('.inline-video-slot.open').forEach(el => { el.classList.remove('open'); el.innerHTML = ''; });
    document.getElementById('modalTitle').textContent = `🎥 ${title} (${author})`;
    document.getElementById('modalFrameWrap').innerHTML = `<iframe src="${buildEmbedUrl(vid)}" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    document.getElementById('modalFallbackLink').href = `https://www.youtube.com/watch?v=${vid}`;
    document.getElementById('theaterModal').classList.add('open');
  };

  function closeTheater() {
    document.getElementById('theaterModal').classList.remove('open');
    document.getElementById('modalFrameWrap').innerHTML = '';
  }

  function renderLessons() {
    const container = document.getElementById('lessonsContainer');
    const q = state.search.trim().toLowerCase();
    let html = '';

    DATA.units.forEach(u => {
      if (state.unitFilter !== 'all' && state.unitFilter !== u.id) return;
      const filtered = u.lessons.filter(l => {
        if (!q) return true;
        const hay = `${l.id} ${l.title} ${l.summary || ''} ${l.examplesTag || ''} ${(l.notes || []).join(' ')} ${l.goldenBadge || ''}`.toLowerCase();
        return hay.includes(q);
      });
      if (!filtered.length) return;

      html += `
        <div class="unit-banner" style="background:linear-gradient(135deg, ${u.color}, #0f172a)">
          <div>
            <h2>الوحدة ${u.num}: ${u.title}</h2>
            <span>${u.subtitle}</span>
          </div>
          <span>${filtered.filter(x => !x.deleted).length} دروس مشمولة</span>
        </div>
      `;

      filtered.forEach(l => {
        if (l.deleted) {
          html += `
            <article class="lesson-card deleted-card" id="lesson-${l.id}">
              <div class="lesson-head" style="border:0">
                <div class="lesson-title-wrap">
                  <div class="lesson-meta">
                    <span class="deleted-tag">محذوف من الاختبار</span>
                    <span class="meta-tag">${l.id} • ${l.pages}</span>
                  </div>
                  <h3>${l.title}</h3>
                  <p class="lesson-summary">${l.summary}</p>
                </div>
              </div>
            </article>
          `;
          return;
        }

        const mastered = state.doneLessons.has(l.id);
        const safeTitle = l.video.title.replace(/'/g, '');
        const safeAuthor = l.video.author.replace(/'/g, '');

        html += `
          <article class="lesson-card ${mastered ? 'mastered' : ''}" id="lesson-${l.id}">
            <div class="lesson-head">
              <div class="lesson-title-wrap">
                <div class="lesson-meta">
                  <span class="lesson-code" style="background:${u.color}">درس ${l.id}</span>
                  <span class="meta-tag">${l.pages}</span>
                  <span class="meta-tag">${l.examplesTag}</span>
                  ${l.goldenBadge ? `<span class="golden-tag">${l.goldenBadge}</span>` : ''}
                </div>
                <h3>${l.title}</h3>
                <p class="lesson-summary">${l.summary}</p>
              </div>
              <div class="lesson-controls">
                <button type="button" class="btn-video" onclick="toggleInlineVideo('${l.id}','${l.video.id}','${safeTitle}','${safeAuthor}')">
                  ▶ شاهد الشرح (${l.video.duration})
                </button>
                <button type="button" class="btn-theater" onclick="openTheater('${l.video.id}','${safeTitle}','${safeAuthor}')" title="فتح بوضع المسرح">
                  ⛶ تكبير
                </button>
                <label class="master-toggle">
                  <input type="checkbox" ${mastered ? 'checked' : ''} data-lid="${l.id}">
                  <span>${mastered ? 'أنجزته ✓' : 'تم الفهم'}</span>
                </label>
              </div>
            </div>
            <div class="inline-video-slot" id="vid-${l.id}"></div>
            <div class="lesson-body">
              ${(l.notes || []).map(n => `<div class="note-banner">📌 ملاحظة اختبار: ${n}</div>`).join('')}
              ${(l.concepts || []).map(c => `
                <div class="concept-box">
                  <h4>${c.title}</h4>
                  ${c.html ? c.html : `<p>${c.text}</p>`}
                </div>
              `).join('')}
              ${l.diagramKey && DIAGS[l.diagramKey] ? DIAGS[l.diagramKey] : ''}
              ${(l.examples || []).length ? `
                <div class="examples-grid">
                  ${l.examples.map(ex => `
                    <div class="ex-box">
                      <div class="ex-label">✍️ ${ex.label}</div>
                      <div class="ex-problem">${ex.problem}</div>
                      <ol class="ex-steps">
                        ${ex.steps.map(s => `<li>${s}</li>`).join('')}
                      </ol>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </article>
        `;
      });
    });

    container.innerHTML = html || `<div class="card" style="text-align:center;color:var(--text-muted)">لا توجد نتائج مطابقة للبحث.</div>`;
    container.querySelectorAll('.master-toggle input').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.lid;
        if (cb.checked) state.doneLessons.add(id); else state.doneLessons.delete(id);
        save(); updateStats();
        const card = document.getElementById('lesson-' + id);
        if (card) {
          card.classList.toggle('mastered', cb.checked);
          cb.nextElementSibling.textContent = cb.checked ? 'أنجزته ✓' : 'تم الفهم';
        }
      });
    });
    renderMath(container);
  }

  /* Cheat Sheet */
  function renderCheatSheet() {
    const grid = document.getElementById('cheatGrid');
    grid.innerHTML = DATA.cheatSheet.map(c => `
      <div class="cheat-card">
        <div class="cheat-head" style="background:${c.color}">${c.cat}</div>
        <div class="cheat-list">
          ${c.items.map(it => `
            <div class="cheat-row">
              <span class="cheat-k">${it.k}</span>
              <span class="cheat-v">${it.v}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
    renderMath(grid);
  }

  /* Mock Exam (30 MCQ + 10 T/F) */
  function startQuizTimer() {
    stopQuizTimer();
    if (state.quizMode !== 'exam' || state.quizSubmitted) {
      document.getElementById('quizTimer').textContent = 'وضع التدريب الفوري';
      return;
    }
    const tick = () => {
      const m = Math.floor(state.quizSecondsLeft / 60);
      const s = state.quizSecondsLeft % 60;
      document.getElementById('quizTimer').textContent = `⏱ ${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      if (state.quizSecondsLeft <= 0) {
        submitQuiz();
        return;
      }
      state.quizSecondsLeft--;
    };
    tick();
    state.timerHandle = setInterval(tick, 1000);
  }
  function stopQuizTimer() {
    if (state.timerHandle) { clearInterval(state.timerHandle); state.timerHandle = null; }
  }

  function resetQuiz(mode) {
    if (mode) state.quizMode = mode;
    state.quizAnswers = {};
    state.quizFlags = new Set();
    state.quizSubmitted = false;
    state.quizSecondsLeft = 60 * 60;
    document.getElementById('modeExamBtn').classList.toggle('active', state.quizMode === 'exam');
    document.getElementById('modePracticeBtn').classList.toggle('active', state.quizMode === 'practice');
    renderQuiz();
    startQuizTimer();
  }

  function submitQuiz() {
    state.quizSubmitted = true;
    stopQuizTimer();
    let score = 0;
    allQuiz.forEach(q => { if (state.quizAnswers[q.id] === q.answer) score++; });
    const prev = parseInt(localStorage.getItem(LS.bestScore) || '0', 10);
    if (score > prev) localStorage.setItem(LS.bestScore, String(score));
    updateStats();
    renderQuiz();
    window.scrollTo({ top: document.getElementById('view-quiz').offsetTop - 20, behavior: 'smooth' });
  }

  function renderQuiz() {
    const letters = ['أ', 'ب', 'ج', 'د'];
    let resultHtml = '';
    if (state.quizSubmitted) {
      let score = 0;
      const byUnit = { u1: [0,0], u2: [0,0], u3: [0,0], u4: [0,0] };
      allQuiz.forEach(q => {
        byUnit[q.unit][1]++;
        if (state.quizAnswers[q.id] === q.answer) { score++; byUnit[q.unit][0]++; }
      });
      const pct = Math.round((score / allQuiz.length) * 100);
      const msg = pct >= 90 ? 'أسطوري! جاهز تماماً للدرجة الكاملة 🌟'
        : pct >= 75 ? 'ممتاز جداً! راجع أخطاءك البسيطة وتضمن العلامة الكاملة 💪'
        : pct >= 55 ? 'جيد! ركّز على الوحدات الأقل وشاهد فيديوهات علي العنبري لها 🎯'
        : 'لا تشيل هم — هذه تجربة ممتازة تكشف لك نقاط التركيز، أعد المراجعة وجرب مرة ثانية 🔥';
      const uNames = { u1: 'الوحدة 1', u2: 'الوحدة 2', u3: 'الوحدة 3', u4: 'الوحدة 4' };
      resultHtml = `
        <div class="result-banner">
          <div style="font-size:.9rem;opacity:.9">نتيجتك في الاختبار التجريبي النهائي</div>
          <div class="result-score">${score} / 40 (${pct}%)</div>
          <p style="margin:6px 0 0;font-size:.96rem">${msg}</p>
          <div class="unit-breakdown">
            ${Object.keys(byUnit).map(k => `<div class="ub-card">${uNames[k]}<strong>${byUnit[k][0]} / ${byUnit[k][1]}</strong></div>`).join('')}
          </div>
          <div style="margin-top:14px">
            <button type="button" class="btn btn-gold" id="retakeBtnTop">🔄 إعادة الاختبار</button>
          </div>
        </div>
      `;
    }

    document.getElementById('quizResultSlot').innerHTML = resultHtml;
    const rt = document.getElementById('retakeBtnTop');
    if (rt) rt.addEventListener('click', () => resetQuiz());

    const listEl = document.getElementById('quizQuestions');
    let html = `<div class="card" style="padding:12px 18px;background:var(--primary-soft);border-color:var(--primary);font-weight:700">القسم الأول: أسئلة الاختيار من متعدد (30 سؤالاً)</div>`;
    allQuiz.forEach((q, idx) => {
      if (idx === 30) {
        html += `<div class="card" style="padding:12px 18px;background:var(--gold-soft);border-color:var(--gold);font-weight:700;margin-top:18px">القسم الثاني: أسئلة الصواب والخطأ (10 أسئلة)</div>`;
      }
      const userAns = state.quizAnswers[q.id];
      const reveal = state.quizSubmitted || (state.quizMode === 'practice' && userAns !== undefined);
      const isRight = userAns === q.answer;
      const flagged = state.quizFlags.has(q.id);
      const opts = q.type === 'mcq'
        ? q.options.map((o, oi) => ({ label: letters[oi], val: oi, html: o }))
        : [{ label: '✓', val: true, html: 'صواب (صح)' }, { label: '✗', val: false, html: 'خطأ' }];

      html += `
        <div class="q-card ${reveal ? (isRight ? 'correct' : 'wrong') : ''}" id="qcard-${q.id}">
          <div class="q-head">
            <span class="q-num">سؤال ${q.id} • درس ${q.lesson}</span>
            <button type="button" class="q-flag-btn ${flagged ? 'flagged' : ''}" data-flag="${q.id}">${flagged ? '🚩 معلّم للمراجعة' : 'علم للمراجعة'}</button>
          </div>
          <div class="q-text">${q.q}</div>
          <div class="opt-grid">
            ${opts.map(op => {
              let cls = 'opt-btn';
              if (reveal) {
                if (op.val === q.answer) cls += ' is-correct';
                else if (op.val === userAns && userAns !== q.answer) cls += ' is-wrong';
              } else if (op.val === userAns) cls += ' selected';
              return `
                <button type="button" class="${cls}" data-qid="${q.id}" data-val="${String(op.val)}" ${state.quizSubmitted ? 'disabled' : ''}>
                  <span class="opt-letter">${op.label}</span>
                  <span>${op.html}</span>
                </button>
              `;
            }).join('')}
          </div>
          ${reveal ? `<div class="q-exp"><strong>${isRight ? 'إجابة صحيحة! 🎉' : 'الشرح الصحيح:'}</strong> ${q.exp}</div>` : ''}
        </div>
      `;
    });
    listEl.innerHTML = html;

    const answeredCount = Object.keys(state.quizAnswers).length;
    document.getElementById('quizNavCount').textContent = `${answeredCount} / 40 تمت إجابتها`;
    document.getElementById('quizNavGrid').innerHTML = allQuiz.map(q => {
      const a = state.quizAnswers[q.id];
      const rev = state.quizSubmitted || (state.quizMode === 'practice' && a !== undefined);
      let cls = 'qn-dot';
      if (state.quizFlags.has(q.id)) cls += ' flagged';
      if (rev) cls += (a === q.answer ? ' ok' : ' bad');
      else if (a !== undefined) cls += ' answered';
      return `<button type="button" class="${cls}" data-jump="${q.id}">${q.id}</button>`;
    }).join('');

    listEl.querySelectorAll('.opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = parseInt(btn.dataset.qid, 10);
        const raw = btn.dataset.val;
        state.quizAnswers[qid] = raw === 'true' ? true : raw === 'false' ? false : parseInt(raw, 10);
        renderQuiz();
      });
    });
    listEl.querySelectorAll('.q-flag-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = parseInt(btn.dataset.flag, 10);
        if (state.quizFlags.has(qid)) state.quizFlags.delete(qid); else state.quizFlags.add(qid);
        renderQuiz();
      });
    });
    document.querySelectorAll('.qn-dot').forEach(btn => {
      btn.addEventListener('click', () => {
        const el = document.getElementById('qcard-' + btn.dataset.jump);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    document.getElementById('submitQuizBtn').style.display = state.quizSubmitted ? 'none' : 'inline-flex';
    renderMath(listEl);
  }

  /* Init */
  function init() {
    initTheme();
    initQuote();
    startCountdown();
    renderOverview();
    renderPlan();
    renderLessons();
    renderCheatSheet();
    renderQuiz();
    startQuizTimer();
    updateStats();

    document.body.setAttribute('data-view', 'overview');
    document.querySelectorAll('.nav-btn, .mtab').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
    document.querySelectorAll('[data-jump-view]').forEach(el => el.addEventListener('click', (e) => {
      if (el.tagName === 'A') e.preventDefault();
      switchView(el.dataset.jumpView);
    }));

    document.querySelectorAll('.chip').forEach(c => {
      c.addEventListener('click', () => {
        state.unitFilter = c.dataset.unit;
        document.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x === c));
        renderLessons();
      });
    });
    document.getElementById('lessonSearch').addEventListener('input', e => {
      state.search = e.target.value;
      renderLessons();
    });

    document.getElementById('modeExamBtn').addEventListener('click', () => resetQuiz('exam'));
    document.getElementById('modePracticeBtn').addEventListener('click', () => resetQuiz('practice'));
    document.getElementById('resetQuizBtn').addEventListener('click', () => resetQuiz());
    document.getElementById('submitQuizBtn').addEventListener('click', () => {
      const answered = Object.keys(state.quizAnswers).length;
      if (answered < 40 && !confirm(`أجبت عن ${answered} من 40 سؤالاً فقط. هل تريد تسليم الاختبار الآن؟`)) return;
      submitQuiz();
    });

    document.getElementById('closeModalBtn').addEventListener('click', closeTheater);
    document.getElementById('theaterModal').addEventListener('click', e => { if (e.target.id === 'theaterModal') closeTheater(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTheater(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
