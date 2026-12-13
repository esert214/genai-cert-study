/* 核心：資料索引、狀態存取、統計與工具函式 */
window.APP = (function () {
  'use strict';

  const KEY = 'genai-cert-v1';
  const C = window.CURRICULUM;
  const Q = window.QUESTIONS || [];

  const chaptersById = {};
  const unitsById = {};
  const unitOrder = [];
  C.chapters.forEach(function (ch) {
    chaptersById[ch.id] = ch;
    ch.units.forEach(function (u) {
      u.chId = ch.id;
      unitsById[u.id] = u;
      unitOrder.push(u.id);
    });
  });
  const domainsById = {};
  C.domains.forEach(function (d) { domainsById[d.id] = d; });

  const questionsByCh = {};
  Q.forEach(function (q) {
    (questionsByCh[q.ch] = questionsByCh[q.ch] || []).push(q);
  });

  /* ---------- date ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function parseDate(s) {
    if (!s) return null;
    const p = String(s).split('-').map(Number);
    if (p.length !== 3 || !p[0]) return null;
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function addDays(s, n) {
    const d = parseDate(s);
    if (!d) return s;
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function diffDays(from, to) {
    const a = parseDate(from), b = parseDate(to);
    if (!a || !b) return 0;
    return Math.round((b - a) / 86400000);
  }
  const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  function fmtDate(s, withWeek) {
    const d = parseDate(s);
    if (!d) return s || '—';
    const base = (d.getMonth() + 1) + '/' + d.getDate();
    return withWeek ? base + '（' + WEEK[d.getDay()] + '）' : base;
  }
  function fullDate(s) {
    const d = parseDate(s);
    if (!d) return s || '—';
    return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + '（' + WEEK[d.getDay()] + '）';
  }

  /* ---------- state ---------- */
  function defaultState() {
    return {
      examDate: addDays(todayStr(), 21),
      units: {},
      stats: {},
      exams: [],
      quizSessions: [],
      planDone: {},
      activeDays: {},
      lastUnit: null,
      settings: { theme: 'light' },
      planMode: 'beginner',
      profileName: '',
      createdAt: Date.now()
    };
  }

  let state = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) { state = defaultState(); save(); return state; }
      const s = JSON.parse(raw);
      const base = defaultState();
      state = Object.assign(base, s);
      state.settings = Object.assign(base.settings, s.settings || {});
      state.units = s.units || {};
      state.stats = s.stats || {};
      state.exams = s.exams || [];
      state.quizSessions = s.quizSessions || [];
      state.planDone = s.planDone || {};
      state.activeDays = s.activeDays || {};
    } catch (e) {
      state = defaultState();
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('無法儲存進度', e);
    }
  }

  function get() { return state; }

  function markActive() {
    state.activeDays[todayStr()] = true;
    save();
  }

  /* ---------- curriculum ---------- */
  function allUnits() { return unitOrder.map(function (id) { return unitsById[id]; }); }
  function totalUnits() { return unitOrder.length; }
  function isUnitDone(id) { return !!(state.units[id] && state.units[id].done); }
  function setUnitDone(id, done) {
    if (done) state.units[id] = { done: true, at: Date.now() };
    else delete state.units[id];
    save();
  }
  function chapterUnits(chId) {
    const ch = chaptersById[chId];
    return ch ? ch.units : [];
  }
  function chapterProgress(chId) {
    const us = chapterUnits(chId);
    const done = us.filter(function (u) { return isUnitDone(u.id); }).length;
    return { done: done, total: us.length, pct: us.length ? Math.round(done / us.length * 100) : 0 };
  }
  function domainProgress(dId) {
    const chs = C.chapters.filter(function (c) { return c.domain === dId; });
    let done = 0, total = 0;
    chs.forEach(function (c) {
      const p = chapterProgress(c.id);
      done += p.done; total += p.total;
    });
    return { done: done, total: total, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function overallUnitProgress() {
    const done = allUnits().filter(function (u) { return isUnitDone(u.id); }).length;
    const total = totalUnits();
    return { done: done, total: total, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function firstIncompleteUnit() {
    const us = allUnits();
    for (let i = 0; i < us.length; i++) {
      if (!isUnitDone(us[i].id)) return us[i];
    }
    return us[us.length - 1];
  }
  function nextUnitId(chId, unitId) {
    const us = chapterUnits(chId);
    const idx = us.findIndex(function (u) { return u.id === unitId; });
    if (idx >= 0 && idx < us.length - 1) return us[idx + 1].id;
    return null;
  }
  function prevUnitId(chId, unitId) {
    const us = chapterUnits(chId);
    const idx = us.findIndex(function (u) { return u.id === unitId; });
    if (idx > 0) return us[idx - 1].id;
    return null;
  }
  function chaptersByDomain(dId) {
    return C.chapters.filter(function (c) { return c.domain === dId; });
  }

  /* ---------- questions ---------- */
  function allQuestions() { return Q; }
  function questionById(id) { return Q.find(function (q) { return q.id === id; }); }
  function questionsOf(chId) { return questionsByCh[chId] || []; }

  function statsOf(qid) {
    return state.stats[qid] || { seen: 0, right: 0, wrong: 0, lastWrong: 0, fixedAt: 0 };
  }
  function recordAnswer(qid, correct) {
    const s = statsOf(qid);
    s.seen += 1;
    if (correct) s.right += 1;
    else { s.wrong += 1; s.lastWrong = Date.now(); s.fixedAt = 0; }
    state.stats[qid] = s;
  }
  function fixQuestion(qid) {
    const s = statsOf(qid);
    s.fixedAt = Date.now();
    state.stats[qid] = s;
    save();
  }
  function wrongQuestions(onlyUnfixed) {
    return Q.filter(function (q) {
      const s = state.stats[q.id];
      if (!s || !s.wrong) return false;
      if (onlyUnfixed && s.fixedAt) return false;
      return true;
    });
  }
  function chapterAccuracy(chId) {
    let right = 0, total = 0;
    questionsOf(chId).forEach(function (q) {
      const s = state.stats[q.id];
      if (!s) return;
      right += s.right; total += s.right + s.wrong;
    });
    return { right: right, total: total, pct: total ? Math.round(right / total * 100) : null };
  }
  function overallAccuracy() {
    let right = 0, total = 0;
    Object.keys(state.stats).forEach(function (id) {
      const s = state.stats[id];
      right += s.right || 0;
      total += (s.right || 0) + (s.wrong || 0);
    });
    return { right: right, total: total, pct: total ? Math.round(right / total * 100) : null };
  }
  function weakChapters(minAttempts) {
    const out = [];
    C.chapters.forEach(function (ch) {
      const a = chapterAccuracy(ch.id);
      if (a.total >= (minAttempts || 3) && a.pct !== null) {
        out.push({ ch: ch, pct: a.pct, total: a.total });
      }
    });
    out.sort(function (x, y) { return x.pct - y.pct; });
    return out;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function sampleQuestions(chId, n) {
    const pool = chId === 'all' ? Q.slice() : questionsOf(chId).slice();
    return shuffle(pool).slice(0, Math.min(n, pool.length));
  }

  /* 模擬考 80 題：依官方四大面向的章節配題 */
  function buildExam(total) {
    const blueprint = C.blueprint || {};
    const target = total || 80;
    const picked = [];
    C.chapters.forEach(function (ch) {
      const want = blueprint[ch.id] || 0;
      const pool = shuffle(questionsOf(ch.id));
      picked.push.apply(picked, pool.slice(0, want));
    });
    let rest = shuffle(picked);
    if (rest.length > target) rest = rest.slice(0, target);
    // 若題庫不足，補其他章節
    if (rest.length < target) {
      const used = {};
      rest.forEach(function (q) { used[q.id] = true; });
      const extra = shuffle(Q.filter(function (q) { return !used[q.id]; }));
      rest = rest.concat(extra.slice(0, target - rest.length));
    }
    return shuffle(rest);
  }

  /* ---------- exam / readiness ---------- */
  function examBest() {
    if (!state.exams.length) return null;
    return state.exams.reduce(function (m, e) { return Math.max(m, e.score); }, 0);
  }
  function readiness() {
    const u = overallUnitProgress().pct;
    const a = overallAccuracy().pct;
    const e = examBest();
    const score = Math.round(u * 0.4 + (a || 0) * 0.3 + (e || 0) * 0.3);
    return { score: Math.min(100, score), unit: u, acc: a, exam: e };
  }
  function daysLeft() {
    return Math.max(0, diffDays(todayStr(), state.examDate));
  }
  function planMode() {
    return state.planMode === 'sprint' ? 'sprint' : 'beginner';
  }
  function plan() {
    const plans = window.STUDY_PLANS || {};
    return plans[planMode()] || plans.sprint || { days: [], tips: [] };
  }
  function planLength() {
    return plan().days.length || 14;
  }
  function planDay() {
    const len = planLength();
    return Math.min(len, Math.max(1, len + 1 - daysLeft()));
  }
  function planDate(day) {
    return addDays(state.examDate, -(planLength() + 1 - day));
  }
  function setPlanMode(mode) {
    state.planMode = mode === 'sprint' ? 'sprint' : 'beginner';
    save();
  }
  function planDoneKey(day, idx) { return planMode() + '-d' + day + '-t' + idx; }
  function isTaskDone(day, idx) { return !!state.planDone[planDoneKey(day, idx)]; }
  function toggleTask(day, idx) {
    const k = planDoneKey(day, idx);
    if (state.planDone[k]) delete state.planDone[k];
    else state.planDone[k] = Date.now();
    save();
  }

  function streak() {
    let n = 0;
    let d = todayStr();
    if (!state.activeDays[d]) d = addDays(d, -1);
    while (state.activeDays[d]) { n++; d = addDays(d, -1); }
    return n;
  }

  function logSession(session) {
    state.quizSessions.unshift(session);
    state.quizSessions = state.quizSessions.slice(0, 60);
    save();
  }

  /* ---------- misc ---------- */
  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  function applyTheme() {
    const t = state.settings.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
  }
  function toggleTheme() {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    save(); applyTheme();
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'genai-cert-progress-' + todayStr() + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function importData(obj) {
    if (!obj || typeof obj !== 'object') return false;
    const base = defaultState();
    state = Object.assign(base, obj);
    save();
    return true;
  }

  function resetAll() {
    state = defaultState();
    save();
  }

  return {
    KEY: KEY,
    C: C,
    chaptersById: chaptersById,
    unitsById: unitsById,
    domainsById: domainsById,
    allUnits: allUnits,
    totalUnits: totalUnits,
    isUnitDone: isUnitDone,
    setUnitDone: setUnitDone,
    chapterUnits: chapterUnits,
    chapterProgress: chapterProgress,
    domainProgress: domainProgress,
    overallUnitProgress: overallUnitProgress,
    firstIncompleteUnit: firstIncompleteUnit,
    nextUnitId: nextUnitId,
    prevUnitId: prevUnitId,
    chaptersByDomain: chaptersByDomain,
    allQuestions: allQuestions,
    questionById: questionById,
    questionsOf: questionsOf,
    statsOf: statsOf,
    recordAnswer: recordAnswer,
    fixQuestion: fixQuestion,
    wrongQuestions: wrongQuestions,
    chapterAccuracy: chapterAccuracy,
    overallAccuracy: overallAccuracy,
    weakChapters: weakChapters,
    shuffle: shuffle,
    sampleQuestions: sampleQuestions,
    buildExam: buildExam,
    examBest: examBest,
    readiness: readiness,
    daysLeft: daysLeft,
    plan: plan,
    planMode: planMode,
    planLength: planLength,
    setPlanMode: setPlanMode,
    planDay: planDay,
    planDate: planDate,
    isTaskDone: isTaskDone,
    toggleTask: toggleTask,
    streak: streak,
    logSession: logSession,
    load: load,
    save: save,
    get: get,
    markActive: markActive,
    toast: toast,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    exportData: exportData,
    importData: importData,
    resetAll: resetAll,
    todayStr: todayStr,
    addDays: addDays,
    diffDays: diffDays,
    fmtDate: fmtDate,
    fullDate: fullDate
  };
})();
