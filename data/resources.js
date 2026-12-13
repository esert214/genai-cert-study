/* 考試資源與 FAQ */
window.RESOURCES = {
  official: [
    { name: '認證官方頁面（考試資訊／場次報名）', url: 'https://www.iiiedu.org.tw/certifications/exam/6', note: '費用、場次、簡章下載都以這裡為準' },
    { name: '官方考試簡章 PDF', url: 'https://www.iiiedu.org.tw/download/certifications/%E7%94%9F%E6%88%90%E5%BC%8FAI%E8%83%BD%E5%8A%9B%E8%AA%8D%E8%AD%89%E7%B0%A1%E7%AB%A0.pdf', note: '評鑑主題、成績與證書規範' },
    { name: '藏題閣（官方付費模擬題庫）', url: 'https://www.iiiedu.org.tw/certifications/questionBank/6', note: 'NT$390／90 天，開通最多 7 個工作日，建議考前 2 週購買' },
    { name: '資策會人才驗證服務網', url: 'https://www.iiiedu.org.tw/', note: '報名、成績查詢、電子證書下載' }
  ],
  free: [
    { name: '台大李宏毅 · 生成式 AI 導論', url: 'https://speech.ee.ntu.edu.tw/~hylee/genai/2024-spring.php', note: '中文，觀念最扎實，適合補 ML/DL 原理' },
    { name: 'Google · Generative AI Learning Path', url: 'https://www.cloudskillsboost.google/paths/118', note: '英文，涵蓋 LLM、提示工程、負責任 AI' },
    { name: 'Microsoft Learn · AI 學習路徑', url: 'https://learn.microsoft.com/zh-tw/training/paths/ai-fundamentals/', note: '有繁中，適合建立基礎名詞' },
    { name: '行政院及所屬機關使用生成式 AI 參考指引', url: 'https://www.ey.gov.tw/Page/448DE008087A1971', note: '倫理法律章節必讀（可搜尋最新版）' },
    { name: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', note: 'Govern / Map / Measure / Manage 出題來源' },
    { name: 'EU AI Act 官方摘要', url: 'https://artificialintelligenceact.eu/', note: '風險分級：不可接受／高／有限／最小' }
  ],
  examFacts: [
    ['主辦單位', '財團法人資訊工業策進會（資策會）'],
    ['認證名稱', '生成式 AI 能力認證'],
    ['題型', '單選題 80 題（四選一）'],
    ['時間', '90 分鐘（平均 67 秒／題）'],
    ['計分', '滿分 100 分，每題 1.25 分，答錯不倒扣'],
    ['及格', '70 分（含）以上'],
    ['報名費', 'NT$1,300'],
    ['加購', '紙本證書 NT$500、能力分析雷達圖 NT$399（電子證書免費）'],
    ['證書效期', '2 年'],
    ['考試方式', '電腦應試，須攜帶有照片的身分證件正本'],
    ['評鑑主題', '生成式 AI 基礎知識、能力強化、應用技能、倫理法律'],
    ['場次', '全台每月多場，依官網公告']
  ],
  testDay: [
    '身分證件正本（身分證／駕照／護照／健保卡擇一，須有照片）',
    '考前 5 個工作日會收到考前通知信，先確認考場與報到時間',
    '提前 15–20 分鐘報到，遲到可能不得入場',
    '手機等電子用品關機並放置指定位置',
    '每題 67 秒：先掃過一輪，不確定的標記後回頭，不要卡在同一題',
    '答錯不倒扣，不確定也要猜一個答案'
  ],
  faq: [
    {
      q: '這張證照難嗎？要準備多久？',
      a: '屬初階、通識型認證，考概念理解與情境判斷，不考程式實作。有 AI 工具使用經驗者約 1–2 週；完全新手建議 3–4 週，每天 1–2 小時。'
    },
    {
      q: '需要補習嗎？',
      a: '不一定要。官方簡章＋本網站六大章節＋題庫，再搭配官方「藏題閣」刷題，通常足以覆盖考點。重點是理解名詞差異，不要死背答案。'
    },
    {
      q: '考題會有很多技術細節嗎？',
      a: '會考 RNN/LSTM/GRU 的門、Transformer 與自注意力、GAN/VAE/擴散的機制，但都是「觀念辨識」等級，不需要推導數學。'
    },
    {
      q: '倫理法律要背法條嗎？',
      a: '不用背條號。要記的是原則與情境判斷：偏見、透明、隱私、著作權、深偽、EU AI Act 風險分級、行政院指引的禁止事項。'
    },
    {
      q: '模擬考幾分才代表準備好了？',
      a: '建議連續兩次計時模擬考都達 80 分以上，且四大領域沒有明顯低於 60% 的區塊，再去報名比較穩。'
    },
    {
      q: '沒過怎麼辦？',
      a: '沒有獨立的補考機制，就是重新報名下一梯次（同樣 NT$1,300）。先看弱點分析補強，通常兩週內可再戰。'
    }
  ],
  sources: [
    '資策會人才驗證服務網 — 生成式 AI 能力認證頁面與考試簡章',
    '資策會官方學習資源清單（依評鑑主題整理）',
    '行政院及所屬機關（構）使用生成式 AI 參考指引（2023）',
    'EU AI Act 風險分級、NIST AI RMF',
    '公開考生心得與考點整理（僅作交叉參考，非官方試題）'
  ]
};
