/* 路由、事件與作答流程 */
(function () {
  'use strict';
  const A = window.APP;
  const V = window.Views;

  A.load();
  A.applyTheme();

  const viewEl = document.getElementById('view');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('backdrop');
  const runtime = { quiz: null, exam: null, timer: null, result: null, lastWrongIds: [] };

  const TITLES = {
    dashboard: '儀表板',
    map: '學習地圖',
    learn: '重點教材',
    glossary: '名詞典',
    quiz: '章節練習',
    exam: '全真模擬考',
    review: '錯題本',
    plan: '讀書計畫',
    resources: '考試資源'
  };

  /* ---------- helpers ---------- */
  function go(hash, force) {
    if (location.hash === hash) {
      if (force) render();
    } else {
      location.hash = hash;
    }
  }

  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    const qIdx = raw.indexOf('?');
    const path = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
    const query = new URLSearchParams(qIdx >= 0 ? raw.slice(qIdx + 1) : '');
    const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
    return {
      name: parts[0] || 'dashboard',
      parts: parts,
      query: query
    };
  }

  function setChrome(name) {
    document.querySelectorAll('#nav a').forEach(function (a) {
      const route = a.getAttribute('data-route');
      const on = route === name || (name === 'learn' && route === 'learn') ||
        (name === 'quiz' && route === 'quiz') || (name === 'exam' && route === 'exam');
      a.classList.toggle('active', on);
    });
    const title = TITLES[name] || '學習站';
    document.getElementById('topbarTitle').textContent = title;
    document.title = title + ' · 生成式 AI 能力認證';

    const left = A.daysLeft();
    const pill = document.getElementById('topbarExam');
    pill.textContent = '考試 ' + A.fmtDate(A.get().examDate) + ' · ' + left + ' 天';
    const mini = document.getElementById('miniCountdown');
    if (mini) {
      mini.innerHTML = '<span class="mini-label">距離考試</span><strong>' + left +
        '<small>天</small></strong><span class="tiny muted">' + A.fullDate(A.get().examDate) + '</span>';
    }
  }

  function closeMenu() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('show');
  }

  /* ---------- quiz ---------- */
  function startQuiz(opts) {
    let questions = [];
    if (opts.ids && opts.ids.length) {
      questions = opts.ids.map(A.questionById).filter(Boolean);
    } else if (opts.ch === 'all') {
      questions = A.sampleQuestions('all', opts.n || 10);
    } else {
      questions = A.sampleQuestions(opts.ch, opts.n || 10);
    }
    if (!questions.length) { A.toast('這個範圍目前沒有題目'); return; }
    runtime.quiz = {
      questions: questions,
      idx: 0,
      answers: questions.map(function () { return null; }),
      ch: opts.ch || 'all',
      title: opts.title || (opts.ch === 'all' ? '全範圍' : (A.chaptersById[opts.ch] ? '第 ' + A.chaptersById[opts.ch].no + ' 章' : '練習')),
      startTs: Date.now(),
      finished: false
    };
    A.markActive();
    go('#/quiz/run', true);
  }

  function currentQuiz() { return runtime.quiz; }

  function answerQuiz(idx) {
    const quiz = currentQuiz();
    if (!quiz || quiz.finished) return;
    if (quiz.answers[quiz.idx] !== null) return;
    const q = quiz.questions[quiz.idx];
    if (idx < 0 || idx > 3) return;
    quiz.answers[quiz.idx] = idx;
    A.recordAnswer(q.id, idx === q.a);
    A.save();
    render();
  }

  function skipQuiz() {
    const quiz = currentQuiz();
    if (!quiz) return;
    const q = quiz.questions[quiz.idx];
    quiz.answers[quiz.idx] = -1;
    A.recordAnswer(q.id, false);
    A.save();
    if (quiz.idx >= quiz.questions.length - 1) finishQuiz();
    else { quiz.idx += 1; render(); }
  }

  function nextQuiz() {
    const quiz = currentQuiz();
    if (!quiz) return;
    if (quiz.idx >= quiz.questions.length - 1) { finishQuiz(); return; }
    quiz.idx += 1;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function finishQuiz() {
    const quiz = currentQuiz();
    if (!quiz) return;
    quiz.finished = true;
    const correct = quiz.questions.reduce(function (n, q, i) {
      return n + (quiz.answers[i] === q.a ? 1 : 0);
    }, 0);
    A.logSession({
      type: 'quiz', ch: quiz.ch, total: quiz.questions.length, correct: correct,
      date: A.todayStr(), at: Date.now()
    });
    A.markActive();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- exam ---------- */
  function startExam() {
    const qs = A.buildExam(80);
    runtime.exam = {
      questions: qs,
      idx: 0,
      answers: qs.map(function () { return null; }),
      flags: qs.map(function () { return false; }),
      startTs: Date.now(),
      endTime: Date.now() + 90 * 60 * 1000
    };
    runtime.result = null;
    A.markActive();
    go('#/exam/run', true);
    window.scrollTo(0, 0);
  }

  function tickTimer() {
    const exam = runtime.exam;
    const el = document.getElementById('examTimer');
    if (!exam || !el) return;
    const ms = exam.endTime - Date.now();
    if (ms <= 0) {
      clearInterval(runtime.timer);
      runtime.timer = null;
      el.textContent = '00:00';
      submitExam(true);
      return;
    }
    const sec = Math.ceil(ms / 1000);
    const m = Math.floor(sec / 60), s = sec % 60;
    el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    el.classList.toggle('warn', sec <= 300 && sec > 60);
    el.classList.toggle('danger', sec <= 60);
  }

  function startTimer() {
    if (runtime.timer) clearInterval(runtime.timer);
    runtime.timer = setInterval(tickTimer, 1000);
    tickTimer();
  }

  function stopTimer() {
    if (runtime.timer) clearInterval(runtime.timer);
    runtime.timer = null;
  }

  function submitExam(auto) {
    const exam = runtime.exam;
    if (!exam) return;
    const unanswered = exam.answers.filter(function (a) { return a === null; }).length;
    if (!auto && unanswered > 0) {
      if (!window.confirm('還有 ' + unanswered + ' 題未作答，確定交卷？')) return;
    }
    stopTimer();
    const total = exam.questions.length;
    let correct = 0;
    let skipped = 0;
    const chapterStats = {};
    const domainStats = {};
    const wrongs = [];
    exam.questions.forEach(function (q, i) {
      const ch = A.chaptersById[q.ch];
      chapterStats[q.ch] = chapterStats[q.ch] || { right: 0, total: 0 };
      chapterStats[q.ch].total += 1;
      domainStats[ch.domain] = domainStats[ch.domain] || { right: 0, total: 0 };
      domainStats[ch.domain].total += 1;
      const answered = exam.answers[i] !== null;
      if (!answered) skipped++;
      const ok = exam.answers[i] === q.a;
      if (ok) {
        correct++;
        chapterStats[q.ch].right += 1;
        domainStats[ch.domain].right += 1;
      } else if (answered) {
        wrongs.push(q);
      }
      if (answered) A.recordAnswer(q.id, ok);
    });
    const score = Math.round(correct * C_POINT(total) * 10) / 10;
    const duration = Math.min(5400, Math.round((Date.now() - exam.startTs) / 1000));
    const st = A.get();
    st.exams.unshift({
      date: A.todayStr(), at: Date.now(), score: score, correct: correct,
      total: total, duration: duration, chapterStats: chapterStats, domainStats: domainStats
    });
    st.exams = st.exams.slice(0, 30);
    A.save();
    A.logSession({ type: 'exam', total: total, correct: correct, score: score, date: A.todayStr(), at: Date.now() });
    runtime.result = {
      score: score, correct: correct, total: total, duration: duration, skipped: skipped,
      answers: exam.answers.slice(), questions: exam.questions.slice(),
      chapterStats: chapterStats, domainStats: domainStats, wrongs: wrongs, auto: !!auto
    };
    runtime.exam = null;
    A.markActive();
    go('#/exam/result', true);
    window.scrollTo(0, 0);
  }

  function C_POINT(total) { return 100 / total; }

  /* ---------- render ---------- */
  function render() {
    const route = parseRoute();
    const name = route.name;
    let html = '';
    let after = null;

    stopTimer();

    switch (name) {
      case 'dashboard':
        html = V.dashboard();
        break;
      case 'map':
        html = V.map();
        break;
      case 'learn': {
        if (route.parts[1]) {
          html = V.learnUnit(route.parts[1], route.parts[2]);
          const chId = route.parts[1], unitId = route.parts[2];
          if (chId && unitId && A.unitsById[unitId]) {
            A.get().lastUnit = unitId;
            A.save();
          }
        } else {
          html = V.learnList();
        }
        break;
      }
      case 'glossary':
        html = V.glossary();
        break;
      case 'quiz': {
        if (route.parts[1] === 'run') {
          const quiz = currentQuiz();
          if (!quiz) { html = V.quizSetup(); break; }
          html = quiz.finished ? V.quizResult(quiz) : V.quizRunner(quiz);
        } else {
          html = V.quizSetup();
          const ch = route.query.get('ch');
          const n = route.query.get('n');
          after = function () {
            if (ch) {
              const sel = document.getElementById('quizCh');
              if (sel) sel.value = ch;
            }
            if (n) {
              const sel = document.getElementById('quizN');
              if (sel) sel.value = n;
            }
          };
        }
        break;
      }
      case 'exam': {
        if (route.parts[1] === 'run') {
          const exam = runtime.exam;
          if (!exam) { html = V.examIntro(); break; }
          html = V.examRunner(exam);
          after = function () { startTimer(); };
        } else if (route.parts[1] === 'result') {
          if (!runtime.result) {
            html = '<div class="empty">找不到這次的成績（可能已重新整理）。成績已存到儀表板，或重新考一次。</div>' +
              '<div class="row mt16" style="justify-content:center"><a class="btn btn-primary" href="#/exam">回模擬考</a><a class="btn btn-outline" href="#/">回儀表板</a></div>';
          } else {
            html = V.examResult(runtime.result);
          }
        } else {
          html = V.examIntro();
        }
        break;
      }
      case 'review':
        html = V.review();
        break;
      case 'plan':
        html = V.plan();
        break;
      case 'resources':
        html = V.resources();
        break;
      default:
        html = '<div class="empty">頁面不存在。<a href="#/">回首頁</a></div>';
    }

    viewEl.innerHTML = html;
    setChrome(name);
    if (after) after();
    viewEl.focus({ preventScroll: true });
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    const link = e.target.closest('#nav a, .sidebar a');
    if (link) closeMenu();

    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.getAttribute('data-action');

    switch (action) {
      case 'toggle-theme':
        A.toggleTheme();
        break;
      case 'toggle-menu':
        sidebar.classList.add('open');
        backdrop.classList.add('show');
        break;
      case 'close-menu':
        closeMenu();
        break;
      case 'export-data':
        A.exportData();
        A.toast('已匯出進度備份');
        break;

      case 'copy-url': {
        const url = 'https://genai-cert-study.vercel.app';
        function done() { A.toast('已複製網址'); }
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(url).then(done, function () { A.toast('請手動複製上方網址'); });
        } else {
          const ta = document.createElement('textarea');
          ta.value = url;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { A.toast('請手動複製上方網址'); }
          document.body.removeChild(ta);
        }
        break;
      }

      case 'toggle-unit': {
        const id = el.getAttribute('data-unit');
        const done = !A.isUnitDone(id);
        A.setUnitDone(id, done);
        A.markActive();
        render();
        A.toast(done ? '已標記完成' : '已取消完成');
        if (done) {
          const unit = A.unitsById[id];
          if (unit) {
            const next = A.nextUnitId(unit.chId, id);
            if (!next) A.toast('這一章讀完了，去測驗吧！');
          }
        }
        break;
      }

      case 'plan-toggle': {
        const day = Number(el.getAttribute('data-day'));
        const idx = Number(el.getAttribute('data-idx'));
        A.toggleTask(day, idx);
        A.markActive();
        render();
        break;
      }

      case 'set-plan-mode': {
        const mode = el.getAttribute('data-mode');
        A.setPlanMode(mode);
        A.toast(mode === 'sprint' ? '已切換成 14 天衝刺計畫' : '已切換成 21 天零基礎計畫');
        render();
        break;
      }

      case 'save-profile': {
        const input = document.getElementById('profileNameInput');
        if (!input) break;
        A.get().profileName = input.value.trim().slice(0, 20);
        A.save();
        render();
        A.toast('名字已儲存');
        break;
      }

      case 'start-quiz': {
        const chEl = document.getElementById('quizCh');
        const nEl = document.getElementById('quizN');
        const ch = chEl ? chEl.value : 'all';
        const n = nEl ? Number(nEl.value) : 10;
        startQuiz({ ch: ch, n: n });
        break;
      }

      case 'practice-wrong': {
        const wrong = A.wrongQuestions(true);
        if (!wrong.length) { A.toast('目前沒有未訂正的錯題'); break; }
        startQuiz({ ids: A.shuffle(wrong.map(function (q) { return q.id; })).slice(0, 20), title: '錯題練習' });
        break;
      }

      case 'quiz-answer':
        answerQuiz(Number(el.getAttribute('data-idx')));
        break;

      case 'quiz-next':
        nextQuiz();
        break;

      case 'quiz-skip':
        skipQuiz();
        break;

      case 'retry-wrong': {
        const quiz = currentQuiz();
        if (!quiz) break;
        const ids = quiz.questions.filter(function (q, i) { return quiz.answers[i] !== q.a; })
          .map(function (q) { return q.id; });
        if (!ids.length) { A.toast('這次沒有錯題'); break; }
        startQuiz({ ids: A.shuffle(ids), title: '本次錯題' });
        break;
      }

      case 'start-exam':
        if (window.confirm('開始 80 題 / 90 分鐘模擬考？計時會立即開始。')) startExam();
        break;

      case 'exam-answer': {
        const exam = runtime.exam;
        if (!exam) break;
        exam.answers[exam.idx] = Number(el.getAttribute('data-idx'));
        render();
        break;
      }
      case 'exam-prev': {
        const exam = runtime.exam;
        if (!exam) break;
        if (exam.idx > 0) { exam.idx--; render(); window.scrollTo(0, 0); }
        break;
      }
      case 'exam-next': {
        const exam = runtime.exam;
        if (!exam) break;
        if (exam.idx < exam.questions.length - 1) { exam.idx++; render(); window.scrollTo(0, 0); }
        break;
      }
      case 'exam-jump': {
        const exam = runtime.exam;
        if (!exam) break;
        exam.idx = Number(el.getAttribute('data-idx'));
        render();
        window.scrollTo(0, 0);
        break;
      }
      case 'exam-flag': {
        const exam = runtime.exam;
        if (!exam) break;
        exam.flags[exam.idx] = !exam.flags[exam.idx];
        render();
        break;
      }
      case 'exam-clear': {
        const exam = runtime.exam;
        if (!exam) break;
        exam.answers[exam.idx] = null;
        render();
        break;
      }
      case 'exam-submit':
        submitExam(false);
        break;

      case 'fix-question': {
        const qid = el.getAttribute('data-qid');
        A.fixQuestion(qid);
        render();
        A.toast('已標記訂正');
        break;
      }

      case 'clear-fixed': {
        if (!window.confirm('清除所有「已訂正」標記？錯題紀錄會保留。')) break;
        const st = A.get();
        Object.keys(st.stats).forEach(function (id) {
          if (st.stats[id].fixedAt) delete st.stats[id].fixedAt;
        });
        A.save();
        render();
        A.toast('已清除訂正標記');
        break;
      }

      case 'save-exam-date': {
        const input = document.getElementById('examDateInput');
        if (!input || !input.value) break;
        A.get().examDate = input.value;
        A.save();
        render();
        A.toast('考試日期已更新，計畫已重新排列');
        break;
      }

      case 'import-trigger': {
        const f = document.getElementById('importFile');
        if (f) f.click();
        break;
      }

      case 'reset-data':
        if (!window.confirm('確定要清除所有學習進度與成績嗎？此操作無法復原。')) break;
        A.resetAll();
        runtime.quiz = null; runtime.exam = null; runtime.result = null;
        go('#/', true);
        A.toast('已重設');
        break;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'glossarySearch') {
      const q = e.target.value.trim().toLowerCase();
      const items = document.querySelectorAll('#glossList .gloss-item');
      let shown = 0;
      items.forEach(function (it) {
        const key = it.getAttribute('data-key') || '';
        const hit = !q || key.indexOf(q) >= 0;
        it.style.display = hit ? '' : 'none';
        if (hit) shown++;
      });
      const count = document.getElementById('glossCount');
      if (count) count.textContent = q ? '找到 ' + shown + ' 個名詞' : items.length + ' 個名詞';
      const empty = document.getElementById('glossEmpty');
      if (empty) empty.classList.toggle('show', shown === 0);
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'importFile') {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const obj = JSON.parse(reader.result);
          if (A.importData(obj)) {
            A.applyTheme();
            go('#/', true);
            A.toast('已匯入進度');
          } else {
            A.toast('檔案格式不正確');
          }
        } catch (err) {
          A.toast('無法解析 JSON 檔案');
        }
      };
      reader.readAsText(file);
    }
  });

  window.addEventListener('hashchange', function () {
    render();
    window.scrollTo(0, 0);
  });

  window.addEventListener('beforeunload', function () {
    stopTimer();
  });

  if (!location.hash) {
    location.replace('#/');
  }
  render();
})();
