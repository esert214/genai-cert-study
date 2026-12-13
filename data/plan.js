/* 兩套讀書計畫：21 天零基礎、14 天衝刺（以考試日回推） */
window.STUDY_PLANS = {
  beginner: {
    id: 'beginner',
    name: '21 天零基礎',
    short: '新手 21 天',
    desc: '沒接觸過 AI 也能跟。每天 45–70 分鐘，先白話理解、再記考試名詞。',
    days: [
      {
        day: 1, title: '先認識戰場：這張證照在考什麼', minutes: 45,
        focus: '今天不背東西，只要知道考試長相、四個領域，以及「AI 不是魔法」。',
        tasks: [
          { type: 'read', ch: 'c0', units: ['c0u1', 'c0u2', 'c0u3'] },
          { type: 'recap', text: '用自己的話說一次：AI、機器學習、深度學習、生成式 AI 的關係。' }
        ]
      },
      {
        day: 2, title: 'AI 怎麼生成？怎麼出錯？', minutes: 55,
        focus: '用「自動選字」理解生成原理；用「很會掰的實習生」理解幻覺。',
        tasks: [
          { type: 'read', ch: 'c0', units: ['c0u4', 'c0u5', 'c0u6'] },
          { type: 'quiz', ch: 'c1', n: 5 },
          { type: 'recap', text: '不看筆記，解釋「為什麼 AI 會一本正經說錯話」。' }
        ]
      },
      {
        day: 3, title: 'AI 發展史與生成式 AI 的定義', minutes: 60,
        focus: '四個發展階段、生成式 vs 傳統 AI 的四格比較，這是必考送分題。',
        tasks: [
          { type: 'read', ch: 'c1', units: ['c1u1', 'c1u2', 'c1u3'] },
          { type: 'quiz', ch: 'c1', n: 8 },
          { type: 'recap', text: '畫出「傳統 AI vs 生成式 AI」四格表（成本、任務廣度、用途、訓練方式）。' }
        ]
      },
      {
        day: 4, title: '判別式、生成式與多模態', minutes: 55,
        focus: '看到一個應用，能判斷是「判斷型」還是「創造型」。',
        tasks: [
          { type: 'read', ch: 'c1', units: ['c1u4', 'c1u5', 'c1u6'] },
          { type: 'quiz', ch: 'c1', n: 8 },
          { type: 'recap', text: '各舉兩個例子：判別式 AI、生成式 AI、多模態 AI。' }
        ]
      },
      {
        day: 5, title: '機器學習的三種學法', minutes: 60,
        focus: '有答案叫監督、沒答案叫非監督、靠獎勵叫強化、自己出題叫自監督。',
        tasks: [
          { type: 'read', ch: 'c2', units: ['c2u1', 'c2u2'] },
          { type: 'quiz', ch: 'c2', n: 8 },
          { type: 'recap', text: '用生活例子說明四種學習方式，各一句話。' }
        ]
      },
      {
        day: 6, title: '神經網路、損失與反向傳播', minutes: 65,
        focus: '不用會算，只要知道「猜答案 → 算差距 → 往回調整」這個循環。',
        tasks: [
          { type: 'read', ch: 'c2', units: ['c2u3', 'c2u4', 'c2u5'] },
          { type: 'quiz', ch: 'c2', n: 8 },
          { type: 'recap', text: '用「考試訂正」比喻說明反向傳播。' }
        ]
      },
      {
        day: 7, title: '第一週複習日', minutes: 50,
        focus: '不讀新東西。把第 0–2 章做過的錯題再看一次，確認名詞都認得。',
        tasks: [
          { type: 'quiz', ch: 'c1', n: 10 },
          { type: 'review' },
          { type: 'recap', text: '打開名詞典，隨機抽 10 個名詞，說得出意思再往下。' }
        ]
      },
      {
        day: 8, title: 'RNN、LSTM、GRU：有記憶的網路', minutes: 70,
        focus: '記住「RNN 會忘、LSTM 三門、GRU 兩門」，其餘理解即可。',
        tasks: [
          { type: 'read', ch: 'c2', units: ['c2u6', 'c2u7', 'c2u8'] },
          { type: 'quiz', ch: 'c2', n: 10 },
          { type: 'recap', text: '默寫 LSTM 三門與 GRU 兩門的名稱。' }
        ]
      },
      {
        day: 9, title: 'GAN、VAE、擴散模型', minutes: 70,
        focus: '一個用「對抗」、一個用「壓縮再還原」、一個用「加噪再去噪」。',
        tasks: [
          { type: 'read', ch: 'c3', units: ['c3u1', 'c3u2', 'c3u3'] },
          { type: 'quiz', ch: 'c3', n: 8 },
          { type: 'recap', text: '用三個比喻分別說明 GAN、VAE、擴散模型怎麼生成。' }
        ]
      },
      {
        day: 10, title: '自回歸、CNN 與模型總比較', minutes: 60,
        focus: 'GPT 一次猜一個字；CNN 用濾波器看圖；把五個模型整理成一張表。',
        tasks: [
          { type: 'read', ch: 'c3', units: ['c3u4', 'c3u5', 'c3u6'] },
          { type: 'quiz', ch: 'c3', n: 8 },
          { type: 'recap', text: '不看筆記，說出五種模型各自「怎麼生成」。' }
        ]
      },
      {
        day: 11, title: 'NLP 與 BERT、GPT', minutes: 65,
        focus: 'BERT 是「雙向填空」，GPT 是「往後接話」，兩個不要搞反。',
        tasks: [
          { type: 'read', ch: 'c4', units: ['c4u1', 'c4u2', 'c4u3'] },
          { type: 'quiz', ch: 'c4', n: 8 },
          { type: 'recap', text: '用一句話分別說明 BERT 與 GPT 的訓練方式。' }
        ]
      },
      {
        day: 12, title: 'LLM 生態、RAG 與 AI Agent', minutes: 65,
        focus: 'RAG 是「先查資料再回答」，微調是「重新練個性」，Agent 是「會用工具」。',
        tasks: [
          { type: 'read', ch: 'c4', units: ['c4u4', 'c4u5', 'c4u6', 'c4u7'] },
          { type: 'quiz', ch: 'c4', n: 10 },
          { type: 'recap', text: '向朋友解釋：什麼時候用 RAG、什麼時候用微調？' }
        ]
      },
      {
        day: 13, title: '提示工程：把話說清楚', minutes: 60,
        focus: '角色、任務、背景、格式四要素；給範例比給形容詞有效。',
        tasks: [
          { type: 'read', ch: 'c5', units: ['c5u1', 'c5u2', 'c5u3'] },
          { type: 'quiz', ch: 'c5', n: 8 },
          { type: 'recap', text: '把一句「幫我寫得更好」改寫成包含四要素的提示。' }
        ]
      },
      {
        day: 14, title: '參數、提示注入與幻覺防治', minutes: 55,
        focus: '溫度低＝穩定、溫度高＝有創意；外部文件裡的指令不能照做。',
        tasks: [
          { type: 'read', ch: 'c5', units: ['c5u4', 'c5u5', 'c5u6'] },
          { type: 'quiz', ch: 'c5', n: 8 },
          { type: 'recap', text: '寫下三種降低幻覺的方法。' }
        ]
      },
      {
        day: 15, title: '文字、圖像、影音與程式應用', minutes: 65,
        focus: '工具與場景配對：哪個工具做什麼、圖像提示缺哪個元素。',
        tasks: [
          { type: 'read', ch: 'c6', units: ['c6u1', 'c6u2', 'c6u3', 'c6u4'] },
          { type: 'quiz', ch: 'c6', n: 8 },
          { type: 'recap', text: '為「產品宣傳短片」排出一個 AI 工作流。' }
        ]
      },
      {
        day: 16, title: '辦公整合、API 與企業導入', minutes: 55,
        focus: 'token 成本、導入五步、哪些場景一定要人工覆核。',
        tasks: [
          { type: 'read', ch: 'c6', units: ['c6u5', 'c6u6', 'c6u7'] },
          { type: 'quiz', ch: 'c6', n: 8 },
          { type: 'recap', text: '列出企業導入 AI 前要問的五個問題。' }
        ]
      },
      {
        day: 17, title: '倫理與法律（一）：偏見、透明、隱私', minutes: 60,
        focus: '情境題起手式：先問「有沒有傷到人、有沒有說清楚、有沒有外洩資料」。',
        tasks: [
          { type: 'read', ch: 'c7', units: ['c7u1', 'c7u2', 'c7u3', 'c7u4'] },
          { type: 'quiz', ch: 'c7', n: 8 },
          { type: 'recap', text: '把「偏見、透明、隱私、著作權」各寫一個台灣情境。' }
        ]
      },
      {
        day: 18, title: '倫理與法律（二）：資安、法規、治理', minutes: 60,
        focus: '提示注入、深偽、EU AI Act 四級、行政院指引的禁止事項。',
        tasks: [
          { type: 'read', ch: 'c7', units: ['c7u5', 'c7u6', 'c7u7', 'c7u8'] },
          { type: 'quiz', ch: 'c7', n: 8 },
          { type: 'recap', text: '不看筆記，說出 EU AI Act 的四個風險等級。' }
        ]
      },
      {
        day: 19, title: '第一次全真模擬考', minutes: 120,
        focus: '計時 90 分鐘做完 80 題。考完只檢討錯題與「猜對但不確定」的題目。',
        tasks: [
          { type: 'exam', n: 80 },
          { type: 'review' },
          { type: 'recap', text: '把錯題依章節分類，找出最弱的兩章。' }
        ]
      },
      {
        day: 20, title: '弱點補強日', minutes: 90,
        focus: '只讀最弱的兩章、只做錯題。今天不讀已經熟的章節。',
        tasks: [
          { type: 'review' },
          { type: 'quiz', ch: 'all', n: 20 },
          { type: 'recap', text: '把最弱的兩個觀念，各用三句話講給朋友聽。' }
        ]
      },
      {
        day: 21, title: '第二次模擬考與考前檢查', minutes: 120,
        focus: '再考一次確認穩定度；檢查證件、考場、報到時間，早點睡。',
        tasks: [
          { type: 'exam', n: 80 },
          { type: 'recap', text: '整理考前小抄：只看比較表、數字、倫理四原則。' }
        ]
      }
    ],
    tips: [
      '先看「白話先懂」再看正式內容，不懂的專有名詞立刻查「名詞典」。',
      '每天 45 分鐘就夠，寧可每天一點，不要週末補五小時。',
      '第一次讀不求全部記住，只要知道「這個詞在講什麼」；第二次再記細節。',
      '每章讀完做 8 題，錯的題目隔天再做一次，比一直讀新內容有效。',
      '考前只看看錯題本與比較表，不要開新章節。'
    ]
  },

  sprint: {
    id: 'sprint',
    name: '14 天衝刺',
    short: '衝刺 14 天',
    desc: '有 AI 使用經驗、想兩週內考上。每天 75–120 分鐘，直接攻考點。',
    days: [
      {
        day: 1, title: '建立地圖：AI 與生成式 AI 基礎', minutes: 75,
        focus: '把 AI/ML/DL/生成式 AI 的關係與四個差異記牢，這是送分題。',
        tasks: [
          { type: 'read', ch: 'c1', units: ['c1u1', 'c1u2', 'c1u3', 'c1u4', 'c1u5', 'c1u6'] },
          { type: 'quiz', ch: 'c1', n: 8 },
          { type: 'recap', text: '用自己的話寫下「生成式 vs 傳統 AI」四格比較，不看筆記。' }
        ]
      },
      {
        day: 2, title: '機器學習三型與資料觀念', minutes: 80,
        focus: '監督／非監督／強化／自監督的辨別，以及過擬合、資料洩漏。',
        tasks: [
          { type: 'read', ch: 'c2', units: ['c2u1', 'c2u2', 'c2u3'] },
          { type: 'quiz', ch: 'c2', n: 8 },
          { type: 'recap', text: '各舉一個生活例子說明四種學習方式。' }
        ]
      },
      {
        day: 3, title: '損失函數、梯度下降與反向傳播', minutes: 80,
        focus: '理解訓練流程順序：前向 → 損失 → 反向算梯度 → 優化器更新。',
        tasks: [
          { type: 'read', ch: 'c2', units: ['c2u4', 'c2u5', 'c2u6'] },
          { type: 'quiz', ch: 'c2', n: 8 },
          { type: 'recap', text: '不看筆記畫出「前向／反向傳播」流程圖。' }
        ]
      },
      {
        day: 4, title: 'RNN 家族與 Transformer', minutes: 90,
        focus: 'LSTM 三門、GRU 兩門、梯度消失與爆炸的對策、自注意力與位置編碼。',
        tasks: [
          { type: 'read', ch: 'c2', units: ['c2u7', 'c2u8'] },
          { type: 'quiz', ch: 'c2', n: 10 },
          { type: 'recap', text: '默寫 LSTM 三門與 GRU 兩門，並說明 Transformer 為何能平行。' }
        ]
      },
      {
        day: 5, title: 'GAN、VAE 與擴散模型', minutes: 85,
        focus: '三個模型的機制、損失、優缺點與代表工具，最容易混淆。',
        tasks: [
          { type: 'read', ch: 'c3', units: ['c3u1', 'c3u2', 'c3u3'] },
          { type: 'quiz', ch: 'c3', n: 8 },
          { type: 'recap', text: '用一張表比較 GAN／VAE／擴散的「怎麼生成、優點、缺點」。' }
        ]
      },
      {
        day: 6, title: '自回歸、CNN 與模型比較', minutes: 75,
        focus: 'GPT 為何是自回歸、CNN 各層功能、五模型比較表。',
        tasks: [
          { type: 'read', ch: 'c3', units: ['c3u4', 'c3u5', 'c3u6'] },
          { type: 'quiz', ch: 'c3', n: 8 },
          { type: 'recap', text: '把五個模型和「代表工具」連起來。' }
        ]
      },
      {
        day: 7, title: 'NLP 基礎與 BERT／GPT 架構', minutes: 85,
        focus: 'Encoder-only／Decoder-only／Encoder-Decoder 的配對，MLM 與 NSP。',
        tasks: [
          { type: 'read', ch: 'c4', units: ['c4u1', 'c4u2', 'c4u3'] },
          { type: 'quiz', ch: 'c4', n: 8 },
          { type: 'quiz', ch: 'c1', n: 6 },
          { type: 'recap', text: '列出 BERT 與 GPT 的五個差異。' }
        ]
      },
      {
        day: 8, title: 'LLM 生態、RAG 與 Agent', minutes: 85,
        focus: 'RAG vs 微調的選擇、Agent 與工具呼叫、MCP。',
        tasks: [
          { type: 'read', ch: 'c4', units: ['c4u4', 'c4u5', 'c4u6', 'c4u7'] },
          { type: 'quiz', ch: 'c4', n: 10 },
          { type: 'recap', text: '向朋友解釋「什麼時候用 RAG、什麼時候用微調」。' }
        ]
      },
      {
        day: 9, title: '提示工程與能力強化', minutes: 90,
        focus: 'R-T-C-F、Few-shot、CoT、迭代回饋、參數與提示注入。',
        tasks: [
          { type: 'read', ch: 'c5', units: ['c5u1', 'c5u2', 'c5u3', 'c5u4', 'c5u5', 'c5u6'] },
          { type: 'quiz', ch: 'c5', n: 10 },
          { type: 'recap', text: '把一則爛提示改寫成含角色、任務、背景、格式的好提示。' }
        ]
      },
      {
        day: 10, title: '文字、圖像與影音應用', minutes: 80,
        focus: '工具與場景配對：哪個工具做什麼、提示詞缺什麼。',
        tasks: [
          { type: 'read', ch: 'c6', units: ['c6u1', 'c6u2', 'c6u3', 'c6u4'] },
          { type: 'quiz', ch: 'c6', n: 8 },
          { type: 'recap', text: '為「產品宣傳短片」設計一條完整工作流（腳本→圖→影片→配音）。' }
        ]
      },
      {
        day: 11, title: '辦公整合、API 與企業導入', minutes: 75,
        focus: '成本估算、導入五步、高風險流程的人工覆核。',
        tasks: [
          { type: 'read', ch: 'c6', units: ['c6u5', 'c6u6', 'c6u7'] },
          { type: 'quiz', ch: 'c6', n: 8 },
          { type: 'recap', text: '列出企業導入 AI 前要問的五個問題。' }
        ]
      },
      {
        day: 12, title: '倫理、法律與治理（情境題）', minutes: 95,
        focus: '十大倫理面向、著作權、個資、EU AI Act、行政院指引。',
        tasks: [
          { type: 'read', ch: 'c7', units: ['c7u1', 'c7u2', 'c7u3', 'c7u4', 'c7u5', 'c7u6', 'c7u7', 'c7u8'] },
          { type: 'quiz', ch: 'c7', n: 10 },
          { type: 'recap', text: '把十個倫理面向各寫一個台灣情境例子。' }
        ]
      },
      {
        day: 13, title: '第一次全真模擬考與弱點盤點', minutes: 120,
        focus: '計時 90 分鐘做完 80 題，交卷後只檢討錯題與不確定的題目。',
        tasks: [
          { type: 'exam', n: 80 },
          { type: 'review' },
          { type: 'recap', text: '把錯題依章節分類，找出最弱的兩章。' }
        ]
      },
      {
        day: 14, title: '錯題回補＋第二次模擬考', minutes: 120,
        focus: '只讀弱章、只刷錯題，再做一次模擬考確認穩定度。',
        tasks: [
          { type: 'review' },
          { type: 'exam', n: 80 },
          { type: 'recap', text: '考前檢查：證件、考場、報到時間；當天不再學新東西。' }
        ]
      }
    ],
    tips: [
      '每天先做 5 分鐘回想（不看筆記），再開始讀新內容，記憶效果最好。',
      '錯題不要只背答案，要能說出「其他三個選項錯在哪」。',
      '模擬考一定要計時，練習 67 秒／題的節奏；不確定的題目標記後跳過。',
      '考前一天只看錯題本與比較表，早點睡。'
    ]
  }
};

/* 舊版相容 */
window.STUDY_PLAN = window.STUDY_PLANS.sprint;
