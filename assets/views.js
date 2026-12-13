/* 畫面：所有頁面的 HTML 產生器（無框架） */
window.Views = (function () {
  'use strict';
  const A = window.APP;
  const C = A.C;
  const R = window.RESOURCES || {};
  const LETTERS = ['A', 'B', 'C', 'D'];

  function pct(n) { return (n === null || n === undefined) ? '—' : n + '%'; }
  function barClass(domainId) {
    return { d1: '', d2: 'teal', d3: 'amber', d4: 'rose' }[domainId] || '';
  }
  function domainTag(domainId) {
    const d = A.domainsById[domainId];
    const cls = { d1: 'pill-brand', d2: 'pill-teal', d3: 'pill-amber', d4: 'pill-rose' }[domainId] || 'pill-soft';
    return '<span class="pill ' + cls + '">' + (d ? d.short : '') + '</span>';
  }
  function nav(hash, label, cls) {
    return '<a class="' + (cls || 'btn btn-outline btn-sm') + '" href="' + hash + '">' + label + '</a>';
  }
  function ringSVG(percent, label) {
    const r = 46, c = 2 * Math.PI * r;
    const off = c - (Math.max(0, Math.min(100, percent)) / 100) * c;
    return '' +
      '<div class="ring">' +
      '<svg width="110" height="110" viewBox="0 0 110 110">' +
      '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#4f6ef7"/><stop offset="100%" stop-color="#7c5cff"/>' +
      '</linearGradient></defs>' +
      '<circle class="ring-bg" cx="55" cy="55" r="' + r + '"/>' +
      '<circle class="ring-fg" cx="55" cy="55" r="' + r + '" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/>' +
      '</svg>' +
      '<div class="ring-label"><strong>' + percent + '%</strong><span>' + (label || '') + '</span></div>' +
      '</div>';
  }

  /* ==================== Dashboard ==================== */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function dashboard() {
    const st = A.get();
    const left = A.daysLeft();
    const ready = A.readiness();
    const unitP = A.overallUnitProgress();
    const acc = A.overallAccuracy();
    const best = A.examBest();
    const planInfo = A.plan();
    const totalDays = planInfo.days.length;
    const day = A.planDay();
    const plan = planInfo.days[day - 1];
    const name = (st.profileName || '').trim();
    const onboard = (unitP.done === 0 && A.planMode() === 'beginner') ?
      '<div class="card onboard mt16">' +
        '<div class="onboard-body">' +
          '<div><span class="pill pill-teal">第一次使用</span>' +
            '<h2 style="margin:10px 0 4px">從零開始？先花 30 分鐘暖身</h2>' +
            '<p class="small muted mb0">第 0 章用生活比喻講清楚「AI、模型、訓練、生成、幻覺」，不背名詞、不碰數學。讀完再進正式章節，會輕鬆很多。</p></div>' +
          '<div class="row" style="flex-shrink:0">' +
            nav('#/learn/c0/c0u1', '開始暖身 →', 'btn btn-primary') +
            '<button class="btn btn-outline" type="button" data-action="set-plan-mode" data-mode="sprint">我有基礎，走 14 天衝刺</button>' +
            nav('#/glossary', '先逛名詞典', 'btn btn-soft') +
          '</div>' +
        '</div>' +
      '</div>' : '';
    const weak = A.weakChapters(3).slice(0, 3);
    const lastUnit = st.lastUnit ? A.unitsById[st.lastUnit] : null;
    const cont = lastUnit || A.firstIncompleteUnit();
    const contCh = cont ? A.chaptersById[cont.chId] : null;
    const exams = st.exams.slice(0, 3);
    const streak = A.streak();
    const passed = left <= 0;

    let todayTasks = '';
    if (plan) {
      todayTasks = plan.tasks.map(function (t, i) {
        const on = A.isTaskDone(day, i);
        let title = '', sub = '', link = '';
        if (t.type === 'read') {
          const ch = A.chaptersById[t.ch];
          const us = t.units || ch.units.map(function (u) { return u.id; });
          const done = us.every(function (id) { return A.isUnitDone(id); });
          title = '閱讀：' + ch.title;
          sub = us.length + ' 個單元' + (done ? ' · 已全部讀完' : '');
          link = '<a class="task-link" href="#/learn/' + ch.id + '/' + us[0] + '">開始閱讀 →</a>';
        } else if (t.type === 'quiz') {
          const ch = A.chaptersById[t.ch];
          title = '練習：' + (ch ? ch.title : '全範圍') + ' · ' + t.n + ' 題';
          sub = '立即回饋，錯了馬上看到解析';
          link = '<a class="task-link" href="#/quiz?ch=' + t.ch + '&n=' + t.n + '">開始練習 →</a>';
        } else if (t.type === 'exam') {
          title = '全真模擬考：' + (t.n || 80) + ' 題 / 90 分鐘';
          sub = '計時作答，交卷後看章節分析';
          link = '<a class="task-link" href="#/exam">進入模擬考 →</a>';
        } else if (t.type === 'review') {
          title = '錯題複習與訂正';
          sub = '只讀錯的，確認每個選項錯在哪';
          link = '<a class="task-link" href="#/review">打開錯題本 →</a>';
        } else {
          title = t.text || '回想練習';
          sub = '不看筆記，用自己的話說一次';
        }
        return '<li>' +
          '<button class="check ' + (on ? 'on' : '') + '" data-action="plan-toggle" data-day="' + day + '" data-idx="' + i + '" aria-label="標記完成"></button>' +
          '<div class="task-body"><div class="task-title">' + title + '</div><div class="task-sub">' + sub + '</div>' +
          (link ? '<div class="mt8">' + link + '</div>' : '') + '</div></li>';
      }).join('');
    }

    return '' +
      '<section class="hero">' +
        '<div class="hero-eyebrow">III · Generative AI Certification</div>' +
        '<div class="hero-body">' +
          '<div style="min-width:0">' +
            '<h1>' + (passed ? '考試日已到，祝你順利！' : ((name ? '嗨，' + esc(name) + '，' : '') + '今天也往及格線前進一點')) + '</h1>' +
            '<p>就緒度 ' + ready.score + '% · 教材 ' + unitP.done + '/' + unitP.total + ' 單元 · ' + planInfo.short + ' · 連續學習 ' + streak + ' 天</p>' +
          '</div>' +
          '<div class="hero-count">' +
            '<strong>' + left + '</strong><span>天<br>後考試</span>' +
          '</div>' +
        '</div>' +
        '<div class="hero-meta">' +
          '<span>考試日 ' + A.fullDate(st.examDate) + '</span>' +
          '<span>80 題單選</span><span>90 分鐘</span><span>70 分及格</span>' +
        '</div>' +
      '</section>' +

      '<div class="grid grid-4 mt16">' +
        '<div class="card stat-card"><div class="stat-top"><span class="stat-label">就緒度</span><span class="stat-ico">◎</span></div>' +
          '<div class="stat-value">' + ready.score + '<small>%</small></div>' +
          '<div class="bar mt8"><i style="width:' + ready.score + '%"></i></div></div>' +
        '<div class="card stat-card"><div class="stat-top"><span class="stat-label">教材進度</span><span class="stat-ico">▤</span></div>' +
          '<div class="stat-value">' + unitP.done + '<small>/ ' + unitP.total + '</small></div>' +
          '<div class="bar mt8"><i style="width:' + unitP.pct + '%"></i></div></div>' +
        '<div class="card stat-card"><div class="stat-top"><span class="stat-label">題庫正確率</span><span class="stat-ico">✎</span></div>' +
          '<div class="stat-value">' + pct(acc.pct) + '</div>' +
          '<div class="stat-note">累計作答 ' + acc.total + ' 次</div></div>' +
        '<div class="card stat-card"><div class="stat-top"><span class="stat-label">模擬考最佳</span><span class="stat-ico">⏱</span></div>' +
          '<div class="stat-value">' + (best === null ? '—' : best) + '<small>' + (best === null ? '' : '分') + '</small></div>' +
          '<div class="stat-note">' + (best === null ? '尚未考過' : (best >= 70 ? '已達及格線' : '距及格還差 ' + (70 - best) + ' 分')) + '</div></div>' +
      '</div>' +

      onboard +

      '<div class="dash-grid mt16">' +
        '<div>' +
          '<div class="card">' +
            '<div class="card-head"><h2>今天的任務</h2><span class="pill pill-brand">Day ' + day + ' / ' + totalDays + '</span><span class="spacer"></span>' +
              '<span class="small muted">' + (plan ? plan.minutes + ' 分鐘' : '') + '</span></div>' +
            (plan ? '<h3 style="font-size:15px;margin-bottom:4px">' + plan.title + '</h3><p class="small muted" style="margin-bottom:12px">' + plan.focus + '</p>' : '') +
            '<ul class="today-list">' + (todayTasks || '<li class="muted">沒有安排任務，去自由練習吧。</li>') + '</ul>' +
            '<div class="row mt16">' + nav('#/plan', '查看完整計畫') + nav('#/quiz', '自由練習', 'btn btn-primary btn-sm') + '</div>' +
          '</div>' +

          '<div class="card mt16">' +
            '<div class="card-head"><h2>繼續上次的進度</h2></div>' +
            (cont ? '<div class="between" style="align-items:flex-start">' +
              '<div style="min-width:0">' +
                '<div class="small muted">' + contCh.title + ' · 第 ' + (contCh.units.findIndex(function (u) { return u.id === cont.id; }) + 1) + ' 單元</div>' +
                '<div style="font-weight:700;font-size:15px;margin:4px 0">' + cont.title + '</div>' +
                '<div class="small muted">' + contCh.intro.slice(0, 52) + '…</div>' +
              '</div>' +
              '<a class="btn btn-primary btn-sm" href="#/learn/' + cont.chId + '/' + cont.id + '">' + (lastUnit ? '繼續閱讀' : '從這裡開始') + ' →</a>' +
            '</div>' : '<div class="empty">教材載入中</div>') +
          '</div>' +

          '<div class="card mt16">' +
            '<div class="card-head"><h2>最近模擬考</h2><span class="spacer"></span>' + nav('#/exam', '再去考一次', 'btn btn-soft btn-sm') + '</div>' +
            (exams.length ? exams.map(function (e) {
              const cls = e.score >= 70 ? 'pill-green' : 'pill-red';
              return '<div class="recent-exam"><span class="small muted">' + A.fmtDate(e.date, true) + '</span>' +
                '<span class="pill ' + cls + '">' + (e.score >= 70 ? '及格' : '未達標') + '</span>' +
                '<span class="small muted">答對 ' + e.correct + '/' + e.total + '</span>' +
                '<span class="score">' + e.score + ' 分</span></div>';
            }).join('') : '<div class="empty"><span class="empty-ico">⏱</span>還沒有模擬考紀錄，建議完成教材後安排一次。</div>') +
          '</div>' +
        '</div>' +

        '<div>' +
          '<div class="card">' +
            '<div class="card-head"><h2>四大領域進度</h2></div>' +
            C.domains.map(function (d) {
              const p = A.domainProgress(d.id);
              return '<div class="bar-row"><span class="name">' + d.short + '</span>' +
                '<div class="bar ' + barClass(d.id) + '"><i style="width:' + p.pct + '%"></i></div>' +
                '<span class="val">' + p.pct + '%</span></div>';
            }).join('') +
            '<div class="divider"></div>' +
            '<div class="between"><span class="small muted">章節練習正確率</span><span class="small"><b>' + pct(acc.pct) + '</b></span></div>' +
            '<div class="bar mt8"><i style="width:' + (acc.pct || 0) + '%"></i></div>' +
          '</div>' +

          '<div class="card mt16">' +
            '<div class="card-head"><h2>弱點提醒</h2></div>' +
            (weak.length ? weak.map(function (w) {
              return '<div class="topic-row"><span class="badge-dot" style="background:' + A.domainsById[w.ch.domain].color + '"></span>' +
                '<span class="tname">' + w.ch.title + '</span>' +
                '<span class="tval">' + w.pct + '%</span>' +
                '<a class="small" href="#/quiz?ch=' + w.ch.id + '&n=10">補強</a></div>';
            }).join('') : '<p class="small muted mb0">累積 3 題以上練習後，這裡會自動找出正確率最低的章節。</p>') +
          '</div>' +

          '<div class="card mt16">' +
            '<div class="card-head"><h2>快速開始</h2></div>' +
            '<div class="stack">' +
              '<a class="btn btn-outline" href="#/quiz?ch=all&n=20">隨機 20 題練習</a>' +
              '<a class="btn btn-outline" href="#/exam">80 題全真模擬考</a>' +
              '<a class="btn btn-outline" href="#/review">打開錯題本</a>' +
            '</div>' +
            '<p class="tiny muted mt16 mb0">資料存在這台電腦的瀏覽器（localStorage），可在「考試資源」頁備份。</p>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ==================== Map ==================== */
  function map() {
    const total = A.overallUnitProgress();
    let html = '<div class="between" style="margin-bottom:18px">' +
      '<div><h1 style="margin-bottom:2px">學習地圖</h1>' +
      '<p class="muted small mb0">依官方四大評鑑主題拆成 ' + C.chapters.length + ' 章、' + total.total + ' 個單元。完成單元會自動計入進度。</p></div>' +
      '<div class="row">' + nav('#/learn', '打開教材') + nav('#/exam', '直接模擬考', 'btn btn-primary btn-sm') + '</div>' +
      '</div>';

    C.domains.forEach(function (d) {
      const p = A.domainProgress(d.id);
      const chs = A.chaptersByDomain(d.id);
      html += '<section class="domain-block">' +
        '<div class="domain-head">' +
          '<span class="badge-dot" style="background:' + d.color + ';width:10px;height:10px;flex-basis:10px"></span>' +
          '<h2>' + d.name + '</h2>' +
          '<span class="pill pill-soft">' + p.done + '/' + p.total + ' 單元</span>' +
          '<div class="d-bar bar ' + barClass(d.id) + '"><i style="width:' + p.pct + '%"></i></div>' +
        '</div>' +
        '<div class="chapter-grid">' +
        chs.map(function (ch) {
          const cp = A.chapterProgress(ch.id);
          const acc = A.chapterAccuracy(ch.id);
          return '<div class="chapter-card">' +
            '<div class="row" style="gap:9px">' +
              '<span class="ch-no">' + ch.no + '</span>' +
              '<span class="ch-title">' + ch.title + '</span>' +
              '<span class="pill pill-soft" style="margin-left:auto">' + cp.pct + '%</span>' +
            '</div>' +
            '<p class="ch-desc mb0">' + ch.intro + '</p>' +
            '<div class="row" style="gap:6px">' + ch.units.map(function (u) {
              return '<span class="unit-dot ' + (A.isUnitDone(u.id) ? 'on' : '') + '" title="' + u.title + '"></span>';
            }).join('') + '<span class="tiny muted" style="margin-left:4px">' + cp.done + '/' + cp.total + '</span>' +
            (acc.pct !== null ? '<span class="tiny muted" style="margin-left:auto">正確率 ' + acc.pct + '%</span>' : '') + '</div>' +
            '<div class="row" style="margin-top:2px">' +
              '<a class="btn btn-soft btn-sm" href="#/learn/' + ch.id + '">讀教材</a>' +
              (A.questionsOf(ch.id).length ? '<a class="btn btn-outline btn-sm" href="#/quiz?ch=' + ch.id + '&n=10">做 10 題</a>' : '') +
            '</div>' +
          '</div>';
        }).join('') +
        '</div></section>';
    });
    return html;
  }

  /* ==================== Learn ==================== */
  function learnList() {
    let rows = C.chapters.map(function (ch) {
      const p = A.chapterProgress(ch.id);
      return '<div class="card" style="padding:18px 20px">' +
        '<div class="between" style="align-items:flex-start">' +
          '<div style="flex:1;min-width:0">' +
            '<div class="row" style="gap:8px;margin-bottom:4px">' + domainTag(ch.domain) +
              '<span class="pill pill-soft">第 ' + ch.no + ' 章</span>' +
              '<span class="tiny muted">約 ' + ch.hours + ' 小時</span></div>' +
            '<h3 style="margin-bottom:4px">' + ch.title + '</h3>' +
            '<p class="small muted" style="margin-bottom:10px">' + ch.intro + '</p>' +
            '<div class="row" style="gap:10px"><div class="bar" style="flex:1;max-width:260px"><i style="width:' + p.pct + '%"></i></div>' +
            '<span class="tiny muted">' + p.done + '/' + p.total + ' 單元</span></div>' +
          '</div>' +
          '<div class="stack" style="align-items:flex-end;gap:8px">' +
            '<a class="btn btn-primary btn-sm" href="#/learn/' + ch.id + '">開始閱讀</a>' +
            (A.questionsOf(ch.id).length ? '<a class="btn btn-outline btn-sm" href="#/quiz?ch=' + ch.id + '&n=10">章節練習</a>' : '') +
          '</div>' +
        '</div></div>';
    }).join('');
    return '<div class="between" style="margin-bottom:16px"><div><h1 style="margin-bottom:2px">重點教材</h1>' +
      '<p class="muted small mb0">考試導向的重點整理：每單元附「考點」與「易錯提醒」，讀完可標記完成。</p></div>' +
      '<span class="pill pill-brand">' + A.overallUnitProgress().done + ' / ' + A.totalUnits() + ' 已完成</span></div>' +
      '<div class="stack">' + rows + '</div>';
  }

  function learnUnit(chId, unitId) {
    const ch = A.chaptersById[chId];
    if (!ch) return '<div class="empty">找不到章節</div>';
    const us = ch.units;
    let unit = us.find(function (u) { return u.id === unitId; });
    if (!unit) unit = us[0];
    const idx = us.findIndex(function (u) { return u.id === unit.id; });
    const done = A.isUnitDone(unit.id);
    const prev = idx > 0 ? us[idx - 1] : null;
    const next = idx < us.length - 1 ? us[idx + 1] : null;
    const cp = A.chapterProgress(ch.id);

    const list = us.map(function (u, i) {
      return '<a href="#/learn/' + ch.id + '/' + u.id + '" class="' + (u.id === unit.id ? 'active' : '') + ' ' + (A.isUnitDone(u.id) ? 'done' : '') + '">' +
        '<span class="n">' + (A.isUnitDone(u.id) ? '✓' : (i + 1)) + '</span><span>' + u.title + '</span></a>';
    }).join('');

    return '<div class="learn-layout">' +
      '<aside class="unit-list">' +
        '<div class="ul-title">第 ' + ch.no + ' 章 · ' + ch.title + '</div>' +
        list +
        '<div class="divider" style="margin:10px 4px"></div>' +
        '<div class="tiny muted" style="padding:0 8px 6px">' + cp.done + '/' + cp.total + ' 單元完成</div>' +
        (A.questionsOf(ch.id).length ? '<a class="btn btn-soft btn-sm" style="width:100%;margin-top:4px" href="#/quiz?ch=' + ch.id + '&n=10">測驗這一章</a>' : '') +
      '</aside>' +
      '<article class="unit-body">' +
        '<div class="chapter-eyebrow">' + A.domainsById[ch.domain].name + ' · 第 ' + ch.no + ' 章</div>' +
        '<div class="between" style="align-items:flex-start">' +
          '<h1>' + unit.title + '</h1><span class="tag tag-' + unit.tag + '">' + unit.tag + '</span>' +
        '</div>' +
        '<p class="tiny muted">單元 ' + (idx + 1) + ' / ' + us.length + ' · 約 ' + Math.max(5, Math.round(ch.hours * 60 / us.length)) + ' 分鐘</p>' +
        ((window.PLAIN && window.PLAIN[unit.id]) ? '<div class="plain-box"><b>白話先懂</b>' + window.PLAIN[unit.id] + '</div>' : '') +
        '<div class="unit-content">' + unit.detail + '</div>' +
        '<div class="focus-box"><b>考試重點</b>' + unit.exam + '</div>' +
        '<div class="trap-box"><b>易錯提醒</b>' + unit.trap + '</div>' +
        '<div class="unit-actions">' +
          '<button class="done-toggle" data-action="toggle-unit" data-unit="' + unit.id + '">' +
            '<span class="check ' + (done ? 'on' : '') + '"></span>' + (done ? '已完成' : '標記為已讀') +
          '</button>' +
          '<span class="spacer" style="flex:1"></span>' +
          (prev ? '<a class="btn btn-outline btn-sm" href="#/learn/' + ch.id + '/' + prev.id + '">← 上一單元</a>' : '') +
          (next ? '<a class="btn btn-primary btn-sm" href="#/learn/' + ch.id + '/' + next.id + '">下一單元 →</a>' :
            (A.questionsOf(ch.id).length ? '<a class="btn btn-primary btn-sm" href="#/quiz?ch=' + ch.id + '&n=10">完成，去測驗 →</a>' :
              '<a class="btn btn-primary btn-sm" href="#/learn">完成，回教材列表 →</a>')) +
        '</div>' +
      '</article></div>';
  }

  /* ==================== Glossary ==================== */
  function glossary() {
    const items = (window.GLOSSARY || []).slice();
    const order = {};
    C.chapters.forEach(function (ch) { order[ch.id] = ch.no; });
    items.sort(function (a, b) {
      const oa = order[a.ch] == null ? 99 : order[a.ch];
      const ob = order[b.ch] == null ? 99 : order[b.ch];
      const d = oa - ob;
      return d !== 0 ? d : a.t.localeCompare(b.t, 'zh-Hant');
    });
    return '<div class="between" style="margin-bottom:6px">' +
      '<div><h1 style="margin-bottom:2px">名詞典</h1>' +
      '<p class="muted small mb0">' + items.length + ' 個考試常見名詞，全部用一句話解釋。看不懂教材時，先來這裡查。</p></div>' +
      '<a class="btn btn-outline btn-sm" href="#/learn/c0/c0u1">回暖身章</a>' +
    '</div>' +
    '<div class="gloss-search"><input type="search" id="glossarySearch" placeholder="輸入中文或英文，例如：幻覺、RAG、Transformer" autocomplete="off"></div>' +
    '<div class="row small muted" style="margin-bottom:10px"><span id="glossCount">' + items.length + ' 個名詞</span>' +
      '<span class="spacer" style="flex:1"></span><span>依章節排序</span></div>' +
    '<div class="gloss-list" id="glossList">' +
      items.map(function (g) {
        const ch = A.chaptersById[g.ch];
        return '<div class="gloss-item" data-key="' + esc((g.t + ' ' + (g.en || '') + ' ' + g.d).toLowerCase()) + '">' +
          '<span class="pill pill-soft gc">第 ' + (ch ? ch.no : '?') + ' 章</span>' +
          '<div class="gt">' + esc(g.t) + (g.en ? '<span class="ge">' + esc(g.en) + '</span>' : '') + '</div>' +
          '<div class="gd">' + esc(g.d) + '</div>' +
        '</div>';
      }).join('') +
    '</div>' +
    '<div class="empty gloss-empty" id="glossEmpty"><span class="empty-ico">◈</span>找不到符合的名詞，換個關鍵字試試。</div>';
  }

  /* ==================== Quiz ==================== */
  function quizSetup() {
    const acc = A.overallAccuracy();
    const wrong = A.wrongQuestions(true);
    return '<div class="quiz-shell">' +
      '<h1 style="margin-bottom:2px">章節練習</h1>' +
      '<p class="muted small">選一章或全範圍，答題後立即看解析。題目隨機抽出，可重複練習。</p>' +
      '<div class="card mt16">' +
        '<div class="grid grid-2">' +
          '<div class="date-field"><label for="quizCh">範圍</label>' +
            '<select id="quizCh"><option value="all">全範圍（' + A.allQuestions().length + ' 題）</option>' +
            C.chapters.filter(function (ch) { return A.questionsOf(ch.id).length; }).map(function (ch) {
              const a = A.chapterAccuracy(ch.id);
              return '<option value="' + ch.id + '">第 ' + ch.no + ' 章 · ' + ch.title + (a.pct !== null ? '（正確率 ' + a.pct + '%）' : '') + '</option>';
            }).join('') + '</select></div>' +
          '<div class="date-field"><label for="quizN">題數</label>' +
            '<select id="quizN"><option value="5">5 題</option><option value="8">8 題</option><option value="10">10 題</option><option value="15">15 題</option><option value="20">20 題</option><option value="30">30 題</option><option value="40">40 題</option></select></div>' +
        '</div>' +
        '<div class="row mt16"><button class="btn btn-primary" data-action="start-quiz">開始練習</button>' +
        '<span class="small muted">目前累計正確率 ' + pct(acc.pct) + '（' + acc.total + ' 次作答）</span></div>' +
      '</div>' +
      '<div class="card mt16"><div class="card-head"><h2>只練錯題</h2><span class="pill pill-amber">' + wrong.length + ' 題</span></div>' +
        '<p class="small muted">從錯題本抽未訂正的題目重新作答，答對後可標記訂正。</p>' +
        '<button class="btn btn-outline" data-action="practice-wrong" ' + (wrong.length ? '' : 'disabled') + '>練習錯題（最多 20 題）</button>' +
      '</div>' +
      '<div class="note-box"><b>練習技巧</b>每題都要能說出「其他三個選項錯在哪」，比記住正確答案有效得多。</div>' +
    '</div>';
  }

  function quizRunner(quiz) {
    const q = quiz.questions[quiz.idx];
    if (!q) return '<div class="empty">沒有題目</div>';
    const answered = quiz.answers[quiz.idx] !== null && quiz.answers[quiz.idx] !== undefined;
    const chosen = quiz.answers[quiz.idx];
    const isLast = quiz.idx === quiz.questions.length - 1;
    const ch = A.chaptersById[q.ch];
    const stats = A.statsOf(q.id);

    const options = q.o.map(function (text, i) {
      let cls = 'option';
      if (answered) {
        if (i === q.a) cls += ' correct';
        else if (i === chosen) cls += ' wrong';
      } else if (chosen === i) cls += ' selected';
      return '<button class="' + cls + '" data-action="quiz-answer" data-idx="' + i + '" ' + (answered ? 'disabled' : '') + '>' +
        '<span class="key">' + LETTERS[i] + '</span><span>' + text + '</span></button>';
    }).join('');

    const progress = Math.round((quiz.idx + (answered ? 1 : 0)) / quiz.questions.length * 100);
    let footer = '';
    if (answered) {
      footer = '<div class="quiz-nav">' +
        '<span class="small muted">' + (chosen === q.a ? '答對！' : '答錯了，正確答案是 ' + LETTERS[q.a]) + '</span>' +
        '<span class="spacer"></span>' +
        '<button class="btn btn-primary" data-action="quiz-next">' + (isLast ? '看練習結果 →' : '下一題 →') + '</button></div>';
    } else {
      footer = '<div class="quiz-nav"><span class="small muted">選一個答案</span><span class="spacer"></span>' +
        '<button class="btn btn-outline btn-sm" data-action="quiz-skip">先跳過</button></div>';
    }

    return '<div class="quiz-shell">' +
      '<div class="row" style="margin-bottom:12px">' +
        '<a class="small" href="#/quiz">← 離開練習</a><span class="spacer" style="flex:1"></span>' +
        '<span class="pill pill-soft">' + quiz.title + '</span>' +
        '<span class="pill pill-brand">' + (quiz.idx + 1) + ' / ' + quiz.questions.length + '</span>' +
      '</div>' +
      '<div class="bar"><i style="width:' + progress + '%"></i></div>' +
      '<div class="card mt16">' +
        '<div class="qmeta"><span class="pill pill-soft">第 ' + ch.no + ' 章</span><span>' + ch.title + '</span>' +
          '<span class="spacer" style="flex:1"></span><span>歷史 ' + stats.right + ' 對 / ' + stats.wrong + ' 錯</span></div>' +
        '<div class="qtext">' + q.q + '</div>' +
        '<div class="options">' + options + '</div>' +
        (answered ? '<div class="explain"><div class="verdict ' + (chosen === q.a ? 'ok' : 'no') + '">' +
          (chosen === q.a ? '✓ 正確' : '✗ 正確答案：' + LETTERS[q.a]) + '</div>' + q.e + '</div>' : '') +
        footer +
      '</div>' +
    '</div>';
  }

  function quizResult(quiz) {
    const total = quiz.questions.length;
    const correct = quiz.answers.reduce(function (n, ans, i) {
      return n + (ans === quiz.questions[i].a ? 1 : 0);
    }, 0);
    const wrongList = quiz.questions.filter(function (q, i) { return quiz.answers[i] !== q.a; });
    const p = Math.round(correct / total * 100);
    let byCh = {};
    quiz.questions.forEach(function (q, i) {
      byCh[q.ch] = byCh[q.ch] || { right: 0, total: 0 };
      byCh[q.ch].total++;
      if (quiz.answers[i] === q.a) byCh[q.ch].right++;
    });
    return '<div class="quiz-shell">' +
      '<div class="card center">' +
        ringSVG(p, '正確率') +
        '<h2 class="mt16" style="margin-bottom:4px">練習完成</h2>' +
        '<p class="muted">共 ' + total + ' 題，答對 ' + correct + ' 題' + (wrongList.length ? '，錯了 ' + wrongList.length + ' 題' : '，全對！') + '</p>' +
        '<div class="row" style="justify-content:center">' +
          '<a class="btn btn-primary" href="#/quiz">再練一次</a>' +
          (wrongList.length ? '<button class="btn btn-outline" data-action="retry-wrong">重做本次錯題</button>' : '') +
          '<a class="btn btn-outline" href="#/review">到錯題本</a>' +
        '</div>' +
      '</div>' +
      '<div class="card mt16"><div class="card-head"><h2>章節表現</h2></div>' +
        Object.keys(byCh).map(function (chId) {
          const s = byCh[chId], ch = A.chaptersById[chId];
          const pctv = Math.round(s.right / s.total * 100);
          return '<div class="bar-row"><span class="name">第 ' + ch.no + ' 章</span><div class="bar"><i style="width:' + pctv + '%"></i></div>' +
            '<span class="val">' + s.right + '/' + s.total + '</span></div>';
        }).join('') +
      '</div>' +
      (wrongList.length ? '<div class="card mt16"><div class="card-head"><h2>本次錯題</h2><span class="pill pill-red">' + wrongList.length + '</span></div>' +
        wrongList.map(function (q) { return reviewItem(q, false); }).join('') + '</div>' : '') +
    '</div>';
  }

  /* ==================== Exam ==================== */
  function examIntro() {
    const st = A.get();
    const best = A.examBest();
    const last = st.exams[0];
    return '<div style="max-width:800px;margin:0 auto">' +
      '<h1 style="margin-bottom:2px">全真模擬考</h1>' +
      '<p class="muted small">依官方四大面向配題：80 題單選、90 分鐘、滿分 100、70 分及格。</p>' +
      '<div class="card mt16">' +
        '<div class="grid grid-3">' +
          '<div class="stat-card"><span class="stat-label">題數</span><span class="stat-value">80<small>題</small></span></div>' +
          '<div class="stat-card"><span class="stat-label">時間</span><span class="stat-value">90<small>分鐘</small></span></div>' +
          '<div class="stat-card"><span class="stat-label">及格</span><span class="stat-value">70<small>分</small></span></div>' +
        '</div>' +
        '<div class="divider"></div>' +
        '<ul class="small muted" style="margin-bottom:0">' +
          '<li>每題 1.25 分，答錯不倒扣；不確定也要猜。</li>' +
          '<li>可以標記題目、用右側題號盤跳題，交卷前會提醒未作答題數。</li>' +
          '<li>時間到會自動交卷。交卷後提供章節正確率與雷達圖。</li>' +
          '<li>這份模擬考僅供練習，非官方試題。</li>' +
        '</ul>' +
      '</div>' +
      (best !== null ? '<div class="note-box"><b>目前最佳</b>' + best + ' 分' + (last ? '（' + A.fmtDate(last.date, true) + '）' : '') + '，' + (best >= 80 ? '維持手感即可。' : '建議先補強弱章再考一次。') + '</div>' : '') +
      '<div class="row mt24"><button class="btn btn-primary btn-lg" data-action="start-exam">開始模擬考</button>' +
        '<a class="btn btn-outline" href="#/quiz">先做章節練習</a></div>' +
    '</div>';
  }

  function examRunner(exam) {
    const q = exam.questions[exam.idx];
    const ch = A.chaptersById[q.ch];
    const chosen = exam.answers[exam.idx];
    const options = q.o.map(function (text, i) {
      return '<button class="option ' + (chosen === i ? 'selected' : '') + '" data-action="exam-answer" data-idx="' + i + '">' +
        '<span class="key">' + LETTERS[i] + '</span><span>' + text + '</span></button>';
    }).join('');
    const answeredCount = exam.answers.filter(function (a) { return a !== null; }).length;
    const flagged = exam.flags[exam.idx];

    const palette = exam.questions.map(function (qq, i) {
      let cls = '';
      if (exam.answers[i] !== null) cls += ' answered';
      if (exam.flags[i]) cls += ' flagged';
      if (i === exam.idx) cls += ' current';
      return '<button class="' + cls + '" data-action="exam-jump" data-idx="' + i + '">' + (i + 1) + '</button>';
    }).join('');

    return '<div class="exam-layout" style="display:grid;grid-template-columns:minmax(0,1fr) 292px;gap:18px;align-items:start">' +
      '<div>' +
        '<div class="exam-bar">' +
          '<div><div class="tiny muted">剩餘時間</div><div class="exam-timer" id="examTimer">90:00</div></div>' +
          '<div><div class="tiny muted">已作答</div><div style="font-weight:800">' + answeredCount + ' / 80</div></div>' +
          '<span class="spacer" style="flex:1"></span>' +
          '<button class="btn btn-outline btn-sm" data-action="exam-flag">' + (flagged ? '★ 已標記' : '☆ 標記這題') + '</button>' +
          '<button class="btn btn-primary btn-sm" data-action="exam-submit">交卷</button>' +
        '</div>' +
        '<div class="card">' +
          '<div class="qmeta"><span class="pill pill-brand">第 ' + (exam.idx + 1) + ' 題</span><span class="pill pill-soft">第 ' + ch.no + ' 章</span>' +
            '<span class="spacer" style="flex:1"></span><span class="tiny muted">' + ch.title + '</span></div>' +
          '<div class="qtext">' + q.q + '</div>' +
          '<div class="options">' + options + '</div>' +
          '<div class="quiz-nav">' +
            '<button class="btn btn-outline btn-sm" data-action="exam-prev" ' + (exam.idx === 0 ? 'disabled' : '') + '>← 上一題</button>' +
            '<span class="spacer"></span>' +
            '<button class="btn btn-outline btn-sm" data-action="exam-clear" ' + (chosen === null ? 'disabled' : '') + '>清除作答</button>' +
            '<button class="btn btn-primary btn-sm" data-action="exam-next" ' + (exam.idx === exam.questions.length - 1 ? 'disabled' : '') + '>下一題 →</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<aside class="card" style="position:sticky;top:76px">' +
        '<div class="card-head"><h3>題號盤</h3></div>' +
        '<div class="palette">' + palette + '</div>' +
        '<div class="row tiny muted mt16" style="gap:12px">' +
          '<span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:rgba(79,110,247,.5)"></i> 已答</span>' +
          '<span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;box-shadow:inset 0 0 0 2px #e8930c"></i> 標記</span>' +
        '</div>' +
        '<p class="tiny muted mt16 mb0">作答會自動暫存；若重新整理頁面，本次考試會重新開始。</p>' +
      '</aside>' +
    '</div>';
  }

  function radarSVG(items) {
    const w = 320, h = 240, cx = 160, cy = 118, rad = 74;
    const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    function pt(i, ratio) {
      return [cx + Math.cos(angles[i]) * rad * ratio, cy + Math.sin(angles[i]) * rad * ratio];
    }
    let grid = '';
    [0.25, 0.5, 0.75, 1].forEach(function (r) {
      const pts = angles.map(function (_, i) { return pt(i, r).join(','); }).join(' ');
      grid += '<polygon points="' + pts + '" fill="none" stroke="var(--line)" stroke-width="1"/>';
    });
    const vals = items.map(function (it) { return Math.max(0.04, (it.pct || 0) / 100); });
    const poly = vals.map(function (v, i) { return pt(i, v).join(','); }).join(' ');
    const dots = vals.map(function (v, i) {
      const p = pt(i, v);
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="' + items[i].color + '"/>';
    }).join('');
    const labels = items.map(function (it, i) {
      const p = pt(i, 1.24);
      const anchor = i === 1 ? 'start' : i === 3 ? 'end' : 'middle';
      const dy = i === 0 ? -4 : i === 2 ? 12 : 4;
      return '<text x="' + p[0] + '" y="' + (p[1] + dy) + '" text-anchor="' + anchor + '" font-size="11" fill="var(--muted)" font-weight="600">' + it.short + '</text>' +
        '<text x="' + p[0] + '" y="' + (p[1] + dy + 14) + '" text-anchor="' + anchor + '" font-size="10" fill="' + it.color + '" font-weight="700">' + (it.pct === null ? '—' : it.pct + '%') + '</text>';
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="max-width:320px">' +
      grid +
      '<polygon points="' + poly + '" fill="rgba(79,110,247,.18)" stroke="#4f6ef7" stroke-width="2"/>' +
      dots + labels +
      '</svg>';
  }

  function examResult(result) {
    const pass = result.score >= 70;
    const items = C.domains.map(function (d) {
      const s = result.domainStats[d.id] || { right: 0, total: 0 };
      return { short: d.short, pct: s.total ? Math.round(s.right / s.total * 100) : null, color: d.color };
    });
    const chapterRows = C.chapters.map(function (ch) {
      const s = result.chapterStats[ch.id];
      if (!s || !s.total) return '';
      const p = Math.round(s.right / s.total * 100);
      return '<div class="bar-row"><span class="name">第 ' + ch.no + ' 章</span>' +
        '<div class="bar"><i style="width:' + p + '%"></i></div>' +
        '<span class="val">' + s.right + '/' + s.total + '</span></div>';
    }).join('');

    return '<div style="max-width:900px;margin:0 auto">' +
      '<div class="card">' +
        '<div class="result-hero">' +
          '<div>' +
            '<div class="result-score"><strong style="color:' + (pass ? 'var(--green)' : 'var(--red)') + '">' + result.score + '</strong><span>分 / 100</span></div>' +
            '<div class="row" style="margin-top:8px"><span class="pill ' + (pass ? 'pill-green' : 'pill-red') + '">' + (pass ? '通過（70 分及格）' : '未達及格線') + '</span>' +
            '<span class="small muted">答對 ' + result.correct + ' / ' + result.total + ' 題' +
              (result.skipped ? '（未作答 ' + result.skipped + ' 題，不列入錯題本）' : '') + '</span></div>' +
            '<p class="small muted mt8 mb0">用時 ' + Math.floor(result.duration / 60) + ' 分 ' + (result.duration % 60) + ' 秒 · 四大領域平均 ' +
              Math.round(items.reduce(function (n, x) { return n + (x.pct || 0); }, 0) / 4) + '%</p>' +
          '</div>' +
          '<div class="radar-wrap">' + radarSVG(items) + '</div>' +
        '</div>' +
        '<div class="row mt24" style="justify-content:center">' +
          '<button class="btn btn-primary" data-action="start-exam">再考一次</button>' +
          '<a class="btn btn-outline" href="#/review">複習錯題</a>' +
          '<a class="btn btn-outline" href="#/">回儀表板</a>' +
        '</div>' +
      '</div>' +
      '<div class="card mt16"><div class="card-head"><h2>章節正確率</h2></div>' + chapterRows + '</div>' +
      '<div class="card mt16"><div class="card-head"><h2>錯題檢討</h2><span class="pill pill-red">' + result.wrongs.length + ' 題</span>' +
        '<span class="spacer"></span><span class="tiny muted">已自動加入錯題本</span></div>' +
        (result.wrongs.length ? result.wrongs.map(function (q) {
          const chosen = result.answers[result.questions.indexOf(q)];
          return reviewItem(q, false, chosen);
        }).join('') : '<div class="empty">' + (result.skipped ? '沒有作答錯誤的題目；未作答 ' + result.skipped + ' 題不列入錯題本。' : '全對，太強了。') + '</div>') +
      '</div>' +
    '</div>';
  }

  /* ==================== Review ==================== */
  function reviewItem(q, fixed, chosen) {
    const ch = A.chaptersById[q.ch];
    const s = A.statsOf(q.id);
    const isFixed = fixed !== undefined ? fixed : !!s.fixedAt;
    return '<div class="review-item ' + (isFixed ? 'fixed' : '') + '">' +
      '<div class="between" style="align-items:flex-start"><div class="rq">' + q.q + '</div>' +
        '<span class="pill pill-soft">第 ' + (ch ? ch.no : '') + ' 章</span></div>' +
      q.o.map(function (o, i) {
        let mark = '';
        if (i === q.a) mark = ' ✓';
        if (chosen !== undefined && chosen === i && i !== q.a) mark = ' ✗（你的答案）';
        return '<div class="ro" style="' + (i === q.a ? 'color:var(--green);font-weight:600' : '') + '">' + LETTERS[i] + '. ' + o + mark + '</div>';
      }).join('') +
      '<div class="explain" style="margin-top:10px"><b>解析：</b>' + q.e + '</div>' +
      '<div class="row mt8"><span class="tiny muted">錯 ' + (s.wrong || 0) + ' 次</span><span class="spacer" style="flex:1"></span>' +
        (s.fixedAt ? '<span class="pill pill-green">已訂正</span>' :
          '<button class="btn btn-success btn-sm" data-action="fix-question" data-qid="' + q.id + '">標記已訂正</button>') +
      '</div>' +
    '</div>';
  }

  function review() {
    const all = A.wrongQuestions(false);
    const unfixed = all.filter(function (q) { return !A.statsOf(q.id).fixedAt; });
    const byCh = {};
    all.forEach(function (q) { (byCh[q.ch] = byCh[q.ch] || []).push(q); });
    const totalWrong = all.reduce(function (n, q) { return n + A.statsOf(q.id).wrong; }, 0);

    let body = '';
    if (!all.length) {
      body = '<div class="empty"><span class="empty-ico">✓</span>目前沒有錯題。做幾回練習或模擬考，錯的題目會自動收進來。</div>';
    } else {
      body = C.chapters.filter(function (ch) { return byCh[ch.id]; }).map(function (ch) {
        const list = byCh[ch.id];
        return '<div class="card mt16"><div class="card-head"><h3>第 ' + ch.no + ' 章 · ' + ch.title + '</h3>' +
          '<span class="pill pill-soft">' + list.length + ' 題</span></div>' +
          list.map(function (q) { return reviewItem(q); }).join('') + '</div>';
      }).join('');
    }

    return '<div class="between" style="margin-bottom:8px"><div><h1 style="margin-bottom:2px">錯題本</h1>' +
      '<p class="muted small mb0">答錯的題目會自動記錄；複習後標記「已訂正」，弱點分析會同步更新。</p></div>' +
      '<a class="btn btn-outline btn-sm" href="#/quiz">回練習</a></div>' +
      '<div class="grid grid-3 mt16">' +
        '<div class="card stat-card"><span class="stat-label">未訂正</span><span class="stat-value">' + unfixed.length + '<small>題</small></span></div>' +
        '<div class="card stat-card"><span class="stat-label">累計錯題</span><span class="stat-value">' + all.length + '<small>題</small></span></div>' +
        '<div class="card stat-card"><span class="stat-label">錯誤次數</span><span class="stat-value">' + totalWrong + '<small>次</small></span></div>' +
      '</div>' +
      '<div class="row mt16"><button class="btn btn-primary" data-action="practice-wrong" ' + (unfixed.length ? '' : 'disabled') + '>練習未訂正錯題</button>' +
        '<a class="btn btn-outline" href="#/exam">模擬考找新弱點</a></div>' +
      body +
      (all.length ? '<div class="row mt16" style="justify-content:center"><button class="btn btn-soft btn-sm" data-action="clear-fixed">清除已訂正的紀錄</button></div>' : '');
  }

  /* ==================== Plan ==================== */
  function plan() {
    const st = A.get();
    const left = A.daysLeft();
    const mode = A.planMode();
    const p = A.plan();
    const today = A.planDay();
    const totalDays = p.days.length;
    let doneTasks = 0, allTasks = 0;
    const days = p.days.map(function (d) {
      const date = A.planDate(d.day);
      const isActive = d.day === today;
      d.tasks.forEach(function (t, i) {
        allTasks++;
        if (A.isTaskDone(d.day, i)) doneTasks++;
      });
      const allDone = d.tasks.every(function (t, i) { return A.isTaskDone(d.day, i); });
      const tasks = d.tasks.map(function (t, i) {
        let label = '', link = '';
        if (t.type === 'read') {
          const ch = A.chaptersById[t.ch];
          const us = t.units || ch.units.map(function (u) { return u.id; });
          label = '閱讀第 ' + ch.no + ' 章：' + ch.title + '（' + us.length + ' 單元）';
          link = '<a href="#/learn/' + ch.id + '/' + us[0] + '">開啟</a>';
        } else if (t.type === 'quiz') {
          const ch = A.chaptersById[t.ch];
          label = (ch ? '練習第 ' + ch.no + ' 章 ' : '全範圍練習 ') + t.n + ' 題';
          link = '<a href="#/quiz?ch=' + t.ch + '&n=' + t.n + '">開始</a>';
        } else if (t.type === 'exam') {
          label = '全真模擬考 ' + (t.n || 80) + ' 題';
          link = '<a href="#/exam">開始</a>';
        } else if (t.type === 'review') {
          label = '錯題複習與訂正';
          link = '<a href="#/review">開啟</a>';
        } else {
          label = t.text;
        }
        return '<li><button class="check ' + (A.isTaskDone(d.day, i) ? 'on' : '') + '" data-action="plan-toggle" data-day="' + d.day + '" data-idx="' + i + '" aria-label="標記完成"></button>' +
          '<span style="flex:1">' + label + (link ? ' <span class="small">' + link + '</span>' : '') + '</span></li>';
      }).join('');
      return '<div class="tl-day ' + (isActive ? 'active' : '') + ' ' + (allDone ? 'done' : '') + '">' +
        '<div class="tl-dot"></div>' +
        '<div class="tl-card">' +
          '<div class="tl-head"><h3>Day ' + d.day + ' · ' + d.title + '</h3>' +
            '<span class="tl-date">' + A.fmtDate(date, true) + '</span>' +
            (isActive ? '<span class="pill pill-brand">今天</span>' : '') +
            (allDone ? '<span class="pill pill-green">完成</span>' : '') +
            '<span class="pill pill-soft" style="margin-left:auto">' + d.minutes + ' 分</span>' +
          '</div>' +
          '<div class="tl-focus">' + d.focus + '</div>' +
          '<ul class="tl-tasks">' + tasks + '</ul>' +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="between" style="align-items:flex-end;margin-bottom:16px">' +
      '<div><h1 style="margin-bottom:2px">' + totalDays + ' 天讀書計畫</h1>' +
        '<p class="muted small mb0">' + p.desc + '勾選會自動保存。</p></div>' +
      '<div class="date-field"><label for="examDateInput">考試日期</label>' +
        '<div class="row"><input type="date" id="examDateInput" value="' + st.examDate + '">' +
        '<button class="btn btn-primary btn-sm" data-action="save-exam-date">更新</button></div></div>' +
    '</div>' +
    '<div class="plan-tabs">' +
      '<button type="button" class="plan-tab ' + (mode === 'beginner' ? 'active' : '') + '" data-action="set-plan-mode" data-mode="beginner">' +
        '<b>21 天零基礎</b><span>沒學過 AI，每天 45–70 分鐘</span></button>' +
      '<button type="button" class="plan-tab ' + (mode === 'sprint' ? 'active' : '') + '" data-action="set-plan-mode" data-mode="sprint">' +
        '<b>14 天衝刺</b><span>有 AI 基礎，每天 75–120 分鐘</span></button>' +
    '</div>' +
    '<div class="grid grid-3 mt16">' +
      '<div class="card stat-card"><span class="stat-label">距離考試</span><span class="stat-value">' + left + '<small>天</small></span></div>' +
      '<div class="card stat-card"><span class="stat-label">目前進度</span><span class="stat-value">Day ' + today + '<small>/ ' + totalDays + '</small></span></div>' +
      '<div class="card stat-card"><span class="stat-label">任務完成</span><span class="stat-value">' + doneTasks + '<small>/ ' + allTasks + '</small></span></div>' +
    '</div>' +
    (left <= 0 ? '<div class="note-box"><b>考試日已到或已過</b>記得到「考試資源」頁確認場次；若已考完，可以把考試日期更新到下一梯次。</div>' : '') +
    (today > 1 ? '<div class="note-box"><b>計畫已壓縮</b>以你設定的考試日回推，今天是第 ' + today + ' 天。如果是現在才開始，建議把考試日期往後設定，或切換成「14 天衝刺」。</div>' : '') +
    '<div class="timeline mt24">' + days + '</div>' +
    '<div class="card mt16"><div class="card-head"><h2>計畫使用說明</h2></div><ul class="small muted mb0">' +
      p.tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') +
      '</ul></div>';
  }

  /* ==================== Resources ==================== */
  function resources() {
    const st = A.get();
    return '<div class="between" style="margin-bottom:16px"><div><h1 style="margin-bottom:2px">考試資源</h1>' +
      '<p class="muted small mb0">官方資訊、免費學習資源、考前檢查清單與常見問題。</p></div>' +
      '<a class="btn btn-primary btn-sm" href="' + C.exam.url + '" target="_blank" rel="noopener">官方報名頁 ↗</a></div>' +

      '<div class="card"><div class="card-head"><h2>考試資訊</h2><span class="spacer"></span><span class="pill pill-soft">2026 查證</span></div>' +
        '<table class="info"><tbody>' + R.examFacts.map(function (r) {
          return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>';
        }).join('') + '</tbody></table>' +
        '<p class="tiny muted mt8 mb0">費用以官方公告為準；報名前請重新確認簡章版本。</p>' +
      '</div>' +

      '<div class="card mt16"><div class="card-head"><h2>分享給朋友</h2></div>' +
        '<div class="share-box">' +
          '<img class="qr-img" src="assets/qr-code.png" alt="學習站 QR Code" width="168" height="168">' +
          '<div class="share-info">' +
            '<p class="small muted" style="margin-bottom:8px">用手機相機掃描，或直接把網址傳給朋友。教材與題庫相同，學習進度各自存在自己的裝置。</p>' +
            '<div class="share-url">https://genai-cert-study.vercel.app</div>' +
            '<div class="row mt8"><button class="btn btn-primary btn-sm" data-action="copy-url">複製網址</button>' +
            '<a class="btn btn-outline btn-sm" href="assets/qr-code.png" download="genai-cert-study-qr.png">下載 QR Code</a></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card mt16"><div class="card-head"><h2>官方連結</h2></div><div class="res-list">' +
        R.official.map(function (r) {
          return '<a class="res-item" href="' + r.url + '" target="_blank" rel="noopener"><div class="res-body">' +
            '<div class="res-name">' + r.name + '</div><div class="res-note">' + r.note + '</div></div><span class="res-arrow">↗</span></a>';
        }).join('') + '</div></div>' +

      '<div class="card mt16"><div class="card-head"><h2>免費學習資源</h2></div><div class="res-list">' +
        R.free.map(function (r) {
          return '<a class="res-item" href="' + r.url + '" target="_blank" rel="noopener"><div class="res-body">' +
            '<div class="res-name">' + r.name + '</div><div class="res-note">' + r.note + '</div></div><span class="res-arrow">↗</span></a>';
        }).join('') + '</div></div>' +

      '<div class="grid grid-2 mt16">' +
        '<div class="card"><div class="card-head"><h2>考前檢查清單</h2></div><ol class="small" style="padding-left:1.2em;margin-bottom:0">' +
          R.testDay.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol></div>' +
        '<div class="card"><div class="card-head"><h2>進度資料</h2></div>' +
          '<p class="small muted">進度只存在這台電腦的瀏覽器。換電腦或重裝前，先匯出備份。</p>' +
          '<div class="row"><button class="btn btn-outline btn-sm" data-action="export-data">匯出 JSON</button>' +
            '<button class="btn btn-outline btn-sm" data-action="import-trigger">匯入 JSON</button>' +
            '<button class="btn btn-danger btn-sm" data-action="reset-data">重設全部</button></div>' +
          '<input type="file" id="importFile" accept="application/json" class="hide">' +
          '<p class="tiny muted mt16 mb0">建立於 ' + (st.createdAt ? A.fmtDate(new Date(st.createdAt).toISOString().slice(0, 10)) : '—') + ' · 完成單元 ' + A.overallUnitProgress().done + ' 個 · 模擬考 ' + st.exams.length + ' 次</p>' +
        '</div>' +
      '</div>' +

      '<div class="card mt16"><div class="card-head"><h2>使用者名稱</h2></div>' +
        '<p class="small muted">你和朋友可以共用同一個網址，但<b>進度各自存在自己的瀏覽器</b>。填名字只是讓儀表板顯示「嗨，某某」，不會上傳任何資料。</p>' +
        '<div class="row"><input type="text" id="profileNameInput" maxlength="20" placeholder="例如：小明" value="' + esc(st.profileName || '') + '">' +
        '<button class="btn btn-primary btn-sm" data-action="save-profile">儲存名字</button>' +
        '<span class="tiny muted">存在這台裝置的 localStorage</span></div>' +
      '</div>' +

      '<div class="card mt16"><div class="card-head"><h2>常見問題</h2></div>' +
        R.faq.map(function (f) {
          return '<details class="faq-item"><summary>' + f.q + '</summary><p>' + f.a + '</p></details>';
        }).join('') +
      '</div>' +

      '<div class="card mt16"><div class="card-head"><h2>資料來源與聲明</h2></div>' +
        '<ul class="small muted">' + R.sources.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
        '<p class="tiny muted mb0">本站為個人備考整理，非資策會官方教材；題目為依考綱自行編寫的練習題，不代表實際試題。官方資訊請以 <a href="' + C.exam.url + '" target="_blank" rel="noopener">人才驗證服務網</a> 公告為準。</p>' +
      '</div>';
  }

  return {
    dashboard: dashboard,
    map: map,
    learnList: learnList,
    learnUnit: learnUnit,
    glossary: glossary,
    quizSetup: quizSetup,
    quizRunner: quizRunner,
    quizResult: quizResult,
    examIntro: examIntro,
    examRunner: examRunner,
    examResult: examResult,
    review: review,
    reviewItem: reviewItem,
    plan: plan,
    resources: resources,
    ringSVG: ringSVG,
    radarSVG: radarSVG
  };
})();
