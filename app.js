/* Calm, Guided, Focus-First Logic for Math 3-1 Study Hub */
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

  const allLessons = [];
  DATA.units.forEach(u => u.lessons.forEach(l => {
    if (!l.deleted) allLessons.push({ ...l, unitId: u.id, unitColor: u.color });
  }));

  const state = {
    view: 'overview',
    unitFilter: 'all',
    search: '',
    openLessonId: null,     // Only 1 lesson open at a time!
    lessonSubTab: 'summary', // 'summary' | 'examples' | 'video'
    doneTasks: new Set(JSON.parse(localStorage.getItem(LS.tasks) || '[]')),
    doneLessons: new Set(JSON.parse(localStorage.getItem(LS.lessons) || '[]')),
    // Quiz
    quizUnit: 'all',
    quizMode: 'practice',
    quizList: [],
    quizIndex: 0,
    quizAnswers: {},
    quizSubmitted: false,
    quizSecondsLeft: 60 * 60,
    timerHandle: null
  };

  function getTodayDayIndex() {
    // 2026-12-26 = Day 0 (Saturday), 2026-12-30 = Day 4 (Wednesday)
    const now = new Date();
    const start = new Date('2026-12-26T00:00:00+03:00');
    const diffDays = Math.floor((now - start) / 86400000);
    return Math.max(0, Math.min(DATA.studyPlan.length - 1, diffDays));
  }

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
    document.getElementById('themeBtn').textContent =
      document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
  }

  /* Navigation */
  function switchView(name) {
    state.view = name;
    document.body.setAttribute('data-view', name);
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
    document.querySelectorAll('.nav-btn, .mtab').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.goToLesson = function (lessonId, subTab) {
    if (lessonId === 'QUIZ') { switchView('quiz'); return; }
    state.unitFilter = 'all';
    state.search = '';
    const si = document.getElementById('lessonSearch');
    if (si) si.value = '';
    document.querySelectorAll('#unitChips .chip').forEach(c => c.classList.toggle('active', c.dataset.unit === 'all'));
    state.openLessonId = lessonId;
    state.lessonSubTab = subTab || 'summary';
    renderLessons();
    switchView('lessons');
    setTimeout(() => {
      const el = document.getElementById('lesson-' + lessonId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 90);
  };

  /* Countdown (calm single line) */
  function startCountdown() {
    const target = new Date(DATA.meta.examIso).getTime();
    function tick() {
      const diff = target - Date.now();
      const el = document.getElementById('cdCompact');
      if (diff <= 0) { el.textContent = 'بالتوفيق في الاختبار 🤲'; return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      el.textContent = d > 0 ? `باقي ${d} يوم و ${h} ساعة` : `باقي ${h} ساعة و ${m} دقيقة`;
    }
    tick();
    setInterval(tick, 30000);
  }

  /* Overview (Calm Focus Hero + Today's Mission + Collapsible Info) */
  function updateHero() {
    const done = state.doneLessons.size;
    const total = allLessons.length;
    const pct = Math.round((done / total) * 100);
    document.getElementById('heroProgressLabel').textContent = `أنجزت ${done} من ${total} درساً`;
    document.getElementById('heroPct').textContent = pct + '%';
    document.getElementById('heroProgressBar').style.width = pct + '%';

    const next = allLessons.find(l => !state.doneLessons.has(l.id));
    const headline = document.getElementById('nextLessonHeadline');
    const sub = document.getElementById('nextLessonSub');
    const btnTxt = document.getElementById('continueBtnText');
    const btn = document.getElementById('continueBtn');

    if (next) {
      headline.textContent = done === 0 ? 'خذ نفساً عميقاً.. خطوة وحدة في كل مرة' : 'جاهز للخطوة التالية؟';
      sub.textContent = done === 0
        ? 'كل المنهج المحدد فقط (21 درساً • درس 3-5 محذوف) مرتّب بهدوء مع شرح علي العنبري داخل الصفحة.'
        : `تبقّى لك ${total - done} درساً فقط — ركّز على درس واحد الآن وانسَ الباقي.`;
      btnTxt.textContent = done === 0 ? `ابدأ الآن: درس ${next.id} ${next.title}` : `كمّل: درس ${next.id} ${next.title}`;
      btn.onclick = () => goToLesson(next.id, 'summary');
    } else {
      headline.textContent = 'ما شاء الله! ختمت جميع الدروس الـ 21 🌟';
      sub.textContent = 'الحين دور الاختبار التجريبي الهادئ عشان تثبّت كل معلومة وتضمن الدرجة الكاملة.';
      btnTxt.textContent = 'ابدأ الاختبار التجريبي (40 سؤال)';
      btn.onclick = () => switchView('quiz');
    }

    const best = localStorage.getItem(LS.bestScore);
    if (best) {
      document.getElementById('doorQuizSub').textContent = `أعلى درجة: ${best} من 40`;
    }
  }

  function renderTodayMission() {
    const idx = getTodayDayIndex();
    const day = DATA.studyPlan[idx];
    document.getElementById('todayTitle').textContent = `${day.dayTitle} — ${day.videoTotal} فيديو`;
    const wrap = document.getElementById('todayTasks');
    wrap.innerHTML = `<ul class="task-list">${day.tasks.map(t => {
      const ck = state.doneTasks.has(t.id);
      return `
        <li class="task-item ${ck ? 'checked' : ''}" data-tid="${t.id}">
          <input type="checkbox" ${ck ? 'checked' : ''} aria-label="${t.text}">
          <span class="task-txt">${t.text}</span>
          ${t.lessonRef ? `<button type="button" class="task-go" data-go="${t.lessonRef}">افتح</button>` : ''}
        </li>`;
    }).join('')}</ul>`;
    bindTaskList(wrap, () => { renderTodayMission(); renderPlan(); });
  }

  function bindTaskList(root, afterToggle) {
    root.querySelectorAll('.task-item').forEach(li => {
      li.addEventListener('click', e => {
        if (e.target.classList.contains('task-go')) { goToLesson(e.target.dataset.go, 'summary'); return; }
        const id = li.dataset.tid;
        const cb = li.querySelector('input');
        if (e.target !== cb) cb.checked = !cb.checked;
        if (cb.checked) state.doneTasks.add(id); else state.doneTasks.delete(id);
        save();
        afterToggle();
      });
    });
  }

  function renderOverviewExtras() {
    document.getElementById('goldenGrid').innerHTML = DATA.goldenPages.map(g => `
      <div class="golden-card" onclick="goToLesson('${g.lesson}','summary')">
        <div class="golden-top"><span class="golden-pg">${g.page}</span><span class="golden-ls">درس ${g.lesson}</span></div>
        <h4>${g.title}</h4>
        <p>${g.desc}</p>
      </div>
    `).join('');

    document.getElementById('scheduleBody').innerHTML = DATA.schedule.map(r => `
      <tr class="${r.highlight ? 'hl' : ''}">
        <td>${r.day}</td>
        <td>${r.hijri}</td>
        <td>${r.period1}</td>
        <td>${r.period2}</td>
      </tr>
    `).join('');

    document.getElementById('examRulesList').innerHTML = DATA.examRules.map(x => `<li>${x}</li>`).join('');
  }

  /* 5-Day Plan (Only today open by default!) */
  function renderPlan() {
    const todayIdx = getTodayDayIndex();
    const stack = document.getElementById('planStack');
    stack.innerHTML = DATA.studyPlan.map((day, idx) => {
      const done = day.tasks.filter(t => state.doneTasks.has(t.id)).length;
      const allDone = done === day.tasks.length;
      const isToday = idx === todayIdx;
      return `
        <details class="day-acc ${isToday ? 'is-today' : ''}" ${isToday ? 'open' : ''}>
          <summary>
            <div class="day-sum-main">
              <strong>${day.dayTitle}${isToday ? ' • اليوم' : ''}</strong>
              <small>${day.theme} • 🎥 ${day.videoTotal}</small>
            </div>
            <span class="day-pill ${allDone ? 'done' : ''}" dir="ltr">${done} / ${day.tasks.length}${allDone ? ' ✓' : ''}</span>
          </summary>
          <div class="day-acc-body">
            <ul class="task-list">
              ${day.tasks.map(t => {
                const ck = state.doneTasks.has(t.id);
                return `
                  <li class="task-item ${ck ? 'checked' : ''}" data-tid="${t.id}">
                    <input type="checkbox" ${ck ? 'checked' : ''} aria-label="${t.text}">
                    <span class="task-txt">${t.text}</span>
                    ${t.lessonRef ? `<button type="button" class="task-go" data-go="${t.lessonRef}">افتح</button>` : ''}
                  </li>`;
              }).join('')}
            </ul>
            <div class="day-tip">💡 ${day.tip}</div>
          </div>
        </details>`;
    }).join('');
    bindTaskList(stack, () => { renderPlan(); renderTodayMission(); });
  }

  /* Lessons: Calm Accordion Rows + 1 open at a time + Internal 3-Tab Switcher! */
  window.toggleLessonRow = function (lessonId) {
    if (state.openLessonId === lessonId) state.openLessonId = null;
    else { state.openLessonId = lessonId; state.lessonSubTab = 'summary'; }
    renderLessons();
    if (state.openLessonId) {
      setTimeout(() => {
        const el = document.getElementById('lesson-' + lessonId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  };

  window.switchLessonSubTab = function (lessonId, tab) {
    state.openLessonId = lessonId;
    state.lessonSubTab = tab;
    renderLessons();
  };

  window.completeAndNext = function (lessonId) {
    state.doneLessons.add(lessonId);
    save();
    updateHero();
    const idx = allLessons.findIndex(l => l.id === lessonId);
    const next = allLessons[idx + 1];
    if (next) {
      state.openLessonId = next.id;
      state.lessonSubTab = 'summary';
      state.unitFilter = 'all';
      renderLessons();
      setTimeout(() => {
        const el = document.getElementById('lesson-' + next.id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else {
      state.openLessonId = null;
      renderLessons();
      switchView('overview');
    }
  };

  window.openTheater = function (vid, title, author) {
    document.getElementById('modalTitle').textContent = `${title} (${author})`;
    document.getElementById('modalFrameWrap').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${vid}?rel=0&modestbranding=1&autoplay=1" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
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
      const list = u.lessons.filter(l => {
        if (!q) return true;
        return `${l.id} ${l.title} ${l.summary || ''} ${l.examplesTag || ''} ${(l.notes || []).join(' ')} ${l.goldenBadge || ''}`.toLowerCase().includes(q);
      });
      if (!list.length) return;

      const uDone = list.filter(l => !l.deleted && state.doneLessons.has(l.id)).length;
      const uTot = list.filter(l => !l.deleted).length;
      html += `<div class="unit-lbl"><span>الوحدة ${u.num}: ${u.title}</span><span dir="ltr">${uDone} / ${uTot}</span></div>`;

      list.forEach(l => {
        if (l.deleted) {
          html += `<div class="ls-row deleted" id="lesson-${l.id}">⛔ درس ${l.id}: ${l.title} — محذوف من الاختبار</div>`;
          return;
        }
        const isOpen = state.openLessonId === l.id;
        const mastered = state.doneLessons.has(l.id);
        const tab = isOpen ? state.lessonSubTab : 'summary';
        const hasEx = (l.examples || []).length > 0;
        const safeTitle = l.video.title.replace(/'/g, '');
        const safeAuthor = l.video.author.replace(/'/g, '');

        let tabContent = '';
        if (isOpen) {
          if (tab === 'summary') {
            tabContent = `
              ${(l.notes || []).map(n => `<div class="note-banner">✅ ${n}</div>`).join('')}
              ${(l.concepts || []).map(c => `<div class="concept-box"><h4>${c.title}</h4>${c.html ? c.html : `<p>${c.text}</p>`}</div>`).join('')}
              ${l.diagramKey && DIAGS[l.diagramKey] ? DIAGS[l.diagramKey] : ''}
            `;
          } else if (tab === 'examples') {
            tabContent = hasEx
              ? l.examples.map(ex => `
                  <div class="ex-box">
                    <div class="ex-label">✍️ ${ex.label}</div>
                    <div class="ex-problem">${ex.problem}</div>
                    <ol class="ex-steps">${ex.steps.map(s => `<li>${s}</li>`).join('')}</ol>
                  </div>`).join('')
              : `<div class="concept-box"><p>لا توجد أمثلة محددة لهذا الدرس — ركّز على المفهوم الأساسي في تبويب «الملخص» ✅</p></div>`;
          } else if (tab === 'video') {
            tabContent = `
              <div class="video-wrap">
                <div class="video-aspect">
                  <iframe src="https://www.youtube-nocookie.com/embed/${l.video.id}?rel=0&modestbranding=1" title="${safeTitle}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
                </div>
                <div class="video-meta-bar">
                  <span>${l.video.author} • ${l.video.duration}</span>
                  <div style="display:flex;gap:12px">
                    <button type="button" class="link-btn" onclick="openTheater('${l.video.id}','${safeTitle}','${safeAuthor}')">تكبير ⛶</button>
                    <a class="link-btn" href="https://www.youtube.com/watch?v=${l.video.id}" target="_blank" rel="noopener">يوتيوب ↗</a>
                  </div>
                </div>
              </div>
            `;
          }
        }

        html += `
          <article class="ls-row ${isOpen ? 'open' : ''} ${mastered ? 'mastered' : ''}" id="lesson-${l.id}">
            <button type="button" class="ls-trigger" onclick="toggleLessonRow('${l.id}')" aria-expanded="${isOpen}">
              <span class="ls-check">${mastered ? '✓' : ''}</span>
              <div class="ls-info">
                <strong>درس ${l.id}: ${l.title}</strong>
                <small>${l.pages} • ${l.video.duration} فيديو${l.goldenBadge ? ` • <span class="ls-gold-dot">★ مهمة</span>` : ''}</small>
              </div>
              <span class="ls-chev">⌄</span>
            </button>
            ${isOpen ? `
              <div class="ls-panel">
                <div class="sub-tabs">
                  <button type="button" class="sub-tab ${tab === 'summary' ? 'active' : ''}" onclick="switchLessonSubTab('${l.id}','summary')">📖 الملخص</button>
                  <button type="button" class="sub-tab ${tab === 'examples' ? 'active' : ''}" onclick="switchLessonSubTab('${l.id}','examples')">✍️ الأمثلة${hasEx ? ` (${l.examples.length})` : ''}</button>
                  <button type="button" class="sub-tab ${tab === 'video' ? 'active' : ''}" onclick="switchLessonSubTab('${l.id}','video')">🎥 الفيديو</button>
                </div>
                <div>${tabContent}</div>
                <div class="ls-footer">
                  <button type="button" class="btn ${mastered ? 'btn-outline' : 'btn-primary'} btn-done-next" onclick="completeAndNext('${l.id}')">
                    ${mastered ? '← الدرس التالي' : '✓ أنجزت الدرس — انتقل للتالي ←'}
                  </button>
                </div>
              </div>
            ` : ''}
          </article>
        `;
      });
    });

    container.innerHTML = html || `<div class="card" style="text-align:center;color:var(--text-muted)">لا توجد نتائج.</div>`;
    renderMath(container);
  }

  /* Cheat Sheet (Calm unit accordions — only 1st open by default) */
  function renderCheatSheet() {
    const stack = document.getElementById('cheatStack');
    stack.innerHTML = DATA.cheatSheet.map((c, i) => `
      <details class="cheat-acc" ${i === 0 ? 'open' : ''}>
        <summary>
          <span>${c.cat}</span>
          <span style="color:var(--text-muted)">⌄</span>
        </summary>
        <div class="cheat-list">
          ${c.items.map(it => `<div class="cheat-row"><span class="cheat-k">${it.k}</span><span class="cheat-v">${it.v}</span></div>`).join('')}
        </div>
      </details>
    `).join('');
    renderMath(stack);
  }

  /* Calm Focus Quiz (One Question at a Time!) */
  const allQuizPool = [
    ...QUIZ.mcq.map(q => ({ ...q, type: 'mcq' })),
    ...QUIZ.tf.map(q => ({ ...q, type: 'tf' }))
  ];

  function stopTimer() {
    if (state.timerHandle) { clearInterval(state.timerHandle); state.timerHandle = null; }
  }
  function startTimer() {
    stopTimer();
    const badge = document.getElementById('quizTimerBadge');
    if (state.quizMode !== 'exam') { badge.style.display = 'none'; return; }
    badge.style.display = 'inline-block';
    const tick = () => {
      const m = Math.floor(state.quizSecondsLeft / 60);
      const s = state.quizSecondsLeft % 60;
      badge.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      if (state.quizSecondsLeft <= 0) { finishQuiz(); return; }
      state.quizSecondsLeft--;
    };
    tick();
    state.timerHandle = setInterval(tick, 1000);
  }

  function startQuiz(mode) {
    state.quizMode = mode;
    state.quizList = state.quizUnit === 'all' ? allQuizPool : allQuizPool.filter(q => q.unit === state.quizUnit);
    state.quizIndex = 0;
    state.quizAnswers = {};
    state.quizSubmitted = false;
    state.quizSecondsLeft = state.quizList.length * 90; // 90s per question
    document.getElementById('quizStartScreen').style.display = 'none';
    document.getElementById('quizResultView').style.display = 'none';
    document.getElementById('quizRunner').style.display = 'block';
    document.getElementById('quizMapPanel').style.display = 'none';
    startTimer();
    renderCurrentQuestion();
  }

  function exitQuizToStart() {
    stopTimer();
    document.getElementById('quizRunner').style.display = 'none';
    document.getElementById('quizResultView').style.display = 'none';
    document.getElementById('quizStartScreen').style.display = 'block';
    const best = localStorage.getItem(LS.bestScore);
    document.getElementById('quizLastBest').textContent = best ? `أعلى درجة سابقة لك: ${best} / 40 🏆` : '';
  }

  function renderCurrentQuestion() {
    const letters = ['أ', 'ب', 'ج', 'د'];
    const total = state.quizList.length;
    const q = state.quizList[state.quizIndex];
    const userAns = state.quizAnswers[q.id];
    const reveal = state.quizMode === 'practice' && userAns !== undefined;
    const isRight = userAns === q.answer;

    document.getElementById('quizPosLabel').textContent = `سؤال ${state.quizIndex + 1} من ${total}`;
    const answeredCount = Object.keys(state.quizAnswers).length;
    document.getElementById('quizProgBar').style.width = Math.round((answeredCount / total) * 100) + '%';

    const opts = q.type === 'mcq'
      ? q.options.map((o, oi) => ({ label: letters[oi], val: oi, html: o }))
      : [{ label: '✓', val: true, html: 'صواب (صح)' }, { label: '✗', val: false, html: 'خطأ' }];

    const card = document.getElementById('quizActiveCard');
    card.innerHTML = `
      <div class="q-card">
        <div class="q-meta">${q.type === 'mcq' ? 'اختيار من متعدد' : 'صواب أو خطأ'} • درس ${q.lesson}</div>
        <div class="q-text">${q.q}</div>
        <div class="opt-grid">
          ${opts.map(op => {
            let cls = 'opt-btn';
            if (reveal) {
              if (op.val === q.answer) cls += ' is-correct';
              else if (op.val === userAns && !isRight) cls += ' is-wrong';
            } else if (op.val === userAns) cls += ' selected';
            return `<button type="button" class="${cls}" data-val="${String(op.val)}"><span class="opt-letter">${op.label}</span><span>${op.html}</span></button>`;
          }).join('')}
        </div>
        ${reveal ? `<div class="q-exp"><strong>${isRight ? 'إجابة صحيحة! 👏' : 'توضيح الإجابة الصحيحة:'}</strong> ${q.exp}</div>` : ''}
      </div>
    `;
    card.querySelectorAll('.opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = btn.dataset.val;
        state.quizAnswers[q.id] = raw === 'true' ? true : raw === 'false' ? false : parseInt(raw, 10);
        renderCurrentQuestion();
      });
    });

    document.getElementById('prevQBtn').disabled = state.quizIndex === 0;
    const isLast = state.quizIndex === total - 1;
    document.getElementById('nextQBtn').style.display = isLast ? 'none' : 'inline-flex';
    document.getElementById('finishQBtn').style.display = isLast ? 'inline-flex' : 'none';

    document.getElementById('quizNavGrid').innerHTML = state.quizList.map((item, i) => {
      const a = state.quizAnswers[item.id];
      let cls = 'qn-dot';
      if (i === state.quizIndex) cls += ' current';
      if (state.quizMode === 'practice' && a !== undefined) cls += (a === item.answer ? ' ok' : ' bad');
      else if (a !== undefined) cls += ' answered';
      return `<button type="button" class="${cls}" data-qi="${i}">${i + 1}</button>`;
    }).join('');
    document.querySelectorAll('#quizNavGrid .qn-dot').forEach(b => {
      b.addEventListener('click', () => {
        state.quizIndex = parseInt(b.dataset.qi, 10);
        document.getElementById('quizMapPanel').style.display = 'none';
        renderCurrentQuestion();
      });
    });

    renderMath(card);
  }

  function finishQuiz() {
    stopTimer();
    const total = state.quizList.length;
    let score = 0;
    const wrong = [];
    const byUnit = { u1: [0,0], u2: [0,0], u3: [0,0], u4: [0,0] };
    state.quizList.forEach(q => {
      byUnit[q.unit][1]++;
      if (state.quizAnswers[q.id] === q.answer) { score++; byUnit[q.unit][0]++; }
      else wrong.push(q);
    });
    if (state.quizUnit === 'all') {
      const prev = parseInt(localStorage.getItem(LS.bestScore) || '0', 10);
      if (score > prev) localStorage.setItem(LS.bestScore, String(score));
      updateHero();
    }
    const pct = Math.round((score / total) * 100);
    const msg = pct >= 90 ? 'أسطوري! جاهز للدرجة الكاملة 🌟'
      : pct >= 75 ? 'ممتاز جداً! راجع الأخطاء البسيطة وتضمنها 💪'
      : 'خطوة رائعة — راجع أخطاءك بهدوء وبتشوف فرق كبير 🎯';
    const uNames = { u1: 'وحدة 1', u2: 'وحدة 2', u3: 'وحدة 3', u4: 'وحدة 4' };
    const letters = ['أ', 'ب', 'ج', 'د'];

    document.getElementById('quizRunner').style.display = 'none';
    const rv = document.getElementById('quizResultView');
    rv.style.display = 'block';
    rv.innerHTML = `
      <div class="result-banner">
        <div style="opacity:.9;font-size:.9rem">نتيجتك</div>
        <div class="result-score">${score} / ${total} (${pct}%)</div>
        <p style="margin:6px 0 0">${msg}</p>
        <div class="unit-breakdown">
          ${Object.keys(byUnit).filter(k => byUnit[k][1] > 0).map(k => `<div class="ub-card">${uNames[k]}<strong>${byUnit[k][0]}/${byUnit[k][1]}</strong></div>`).join('')}
        </div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px">
          <button type="button" class="btn btn-gold" id="retryBtn">إعادة المحاولة</button>
          <button type="button" class="btn btn-outline" style="background:rgba(255,255,255,.15);color:#fff;border-color:rgba(255,255,255,.3)" id="backStartBtn">القائمة</button>
        </div>
      </div>
      ${wrong.length ? `
        <div class="card">
          <h3 style="margin:0 0 12px">راجع أخطاءك بهدوء (${wrong.length})</h3>
          ${wrong.map(q => `
            <div class="ex-box" style="border-right-color:var(--danger)">
              <div class="ex-label" style="color:var(--danger)">سؤال ${q.id} • درس ${q.lesson}</div>
              <div class="ex-problem">${q.q}</div>
              <div style="font-size:.86rem"><strong>الجواب الصحيح:</strong> ${q.type === 'mcq' ? `(${letters[q.answer]}) ${q.options[q.answer]}` : (q.answer ? 'صح ✓' : 'خطأ ✗')} — ${q.exp}</div>
            </div>
          `).join('')}
        </div>
      ` : `<div class="card" style="text-align:center;color:var(--ok);font-weight:700">ولا خطأ واحد! علامة كاملة 🎉</div>`}
    `;
    document.getElementById('retryBtn').addEventListener('click', () => startQuiz(state.quizMode));
    document.getElementById('backStartBtn').addEventListener('click', exitQuizToStart);
    renderMath(rv);
  }

  /* Init */
  function init() {
    initTheme();
    startCountdown();
    updateHero();
    renderTodayMission();
    renderOverviewExtras();
    renderPlan();
    renderLessons();
    renderCheatSheet();
    const best = localStorage.getItem(LS.bestScore);
    if (best) document.getElementById('quizLastBest').textContent = `أعلى درجة سابقة لك: ${best} / 40 🏆`;

    document.querySelectorAll('.nav-btn, .mtab').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
    document.querySelectorAll('[data-jump-view]').forEach(el => el.addEventListener('click', e => {
      if (el.tagName === 'A') e.preventDefault();
      switchView(el.dataset.jumpView);
    }));

    document.querySelectorAll('#unitChips .chip').forEach(c => {
      c.addEventListener('click', () => {
        state.unitFilter = c.dataset.unit;
        document.querySelectorAll('#unitChips .chip').forEach(x => x.classList.toggle('active', x === c));
        renderLessons();
      });
    });
    document.getElementById('lessonSearch').addEventListener('input', e => {
      state.search = e.target.value;
      if (state.search.trim()) {
        // Keep calm: clear openLessonId unless matches
        state.openLessonId = null;
      }
      renderLessons();
    });

    // Quiz bindings
    document.querySelectorAll('#quizUnitChips .chip').forEach(c => {
      c.addEventListener('click', () => {
        state.quizUnit = c.dataset.qunit;
        document.querySelectorAll('#quizUnitChips .chip').forEach(x => x.classList.toggle('active', x === c));
      });
    });
    document.getElementById('startPracticeBtn').addEventListener('click', () => startQuiz('practice'));
    document.getElementById('startExamBtn').addEventListener('click', () => startQuiz('exam'));
    document.getElementById('exitQuizBtn').addEventListener('click', exitQuizToStart);
    document.getElementById('toggleMapBtn').addEventListener('click', () => {
      const mp = document.getElementById('quizMapPanel');
      mp.style.display = mp.style.display === 'none' ? 'block' : 'none';
    });
    document.getElementById('prevQBtn').addEventListener('click', () => { if (state.quizIndex > 0) { state.quizIndex--; renderCurrentQuestion(); } });
    document.getElementById('nextQBtn').addEventListener('click', () => { if (state.quizIndex < state.quizList.length - 1) { state.quizIndex++; renderCurrentQuestion(); } });
    document.getElementById('finishQBtn').addEventListener('click', finishQuiz);

    // Modal
    document.getElementById('closeModalBtn').addEventListener('click', closeTheater);
    document.getElementById('theaterModal').addEventListener('click', e => { if (e.target.id === 'theaterModal') closeTheater(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTheater(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
