# 🏡 築家手札 · 部署指南

你的 PWA 應用已經建好了！跟著下面的步驟，10 分鐘內就能在手機上開始用。

---

## 📋 你拿到的檔案結構

```
home-journal-pwa/
├── src/              ← App 的程式碼
├── public/           ← Icon 和靜態檔案
├── package.json      ← 專案設定
├── .env              ← 你的 Supabase 金鑰（已填好）
└── ...
```

---

## 🚀 部署流程（總共 3 大步驟）

### 【步驟 1】註冊 GitHub 並上傳專案

GitHub 是程式碼的雲端倉庫，Netlify 會從這裡自動抓你的程式碼。

#### 1.1 註冊 GitHub

前往 https://github.com，點 **Sign up**，用 email 註冊（免費）。

#### 1.2 安裝 GitHub Desktop（推薦新手用）

不用學指令，用視覺化工具就好：

👉 下載 https://desktop.github.com/

下載後安裝、打開、用你剛註冊的帳號登入。

#### 1.3 把專案上傳到 GitHub

1. 打開 GitHub Desktop
2. 點 **File → Add Local Repository**
3. 選擇你解壓縮後的 `home-journal-pwa` 資料夾
4. 如果出現「這不是一個 Git Repository」，點 **Create a Repository**
5. 點 **Publish Repository**（右上角）
6. **取消勾選** "Keep this code private"（設為公開，Netlify 才能讀到）
7. 點 **Publish Repository**

✅ 完成後，你的程式碼已經在 GitHub 上了！

---

### 【步驟 2】部署到 Netlify

#### 2.1 註冊 Netlify

前往 https://www.netlify.com，點 **Sign up**，選 **Sign up with GitHub**（用 GitHub 帳號登入，省麻煩）。

#### 2.2 連接專案

登入後：

1. 點 **Add new site → Import an existing project**
2. 選 **Deploy with GitHub**
3. 授權 Netlify 讀取你的 GitHub
4. 選 `home-journal-pwa` 這個 repository
5. 設定頁面保持**預設值**即可：
   - Branch: `main`
   - Build command: `npm run build`（應該自動偵測）
   - Publish directory: `dist`

#### 2.3 ⚠️ 重要：設定環境變數

點進去網站後：**Site configuration → Environment variables → Add a variable**

加入這兩個：

| Key | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://ubzyfgvndbicdyttwjiw.supabase.co` |
| `VITE_SUPABASE_KEY` | `sb_publishable_SW2yZHZNEngZlke2mt9-vQ_cQ5cBCtF` |

設定完成後，到 **Deploys** 頁面 → 點 **Trigger deploy → Deploy site** 重新部署。

#### 2.4 拿到你的網址

等 1-2 分鐘部署完成，畫面最上方會顯示你的網址，長這樣：

```
https://random-name-12345.netlify.app
```

（可以在 Site settings → Change site name 改成好記的名字，例如 `my-home-journal`）

---

### 【步驟 3】設定 Supabase 讓登入能用

⚠️ 這一步**很重要**，不做會無法登入。

#### 3.1 回到 Supabase Dashboard

1. 打開你的 Supabase 專案
2. 左邊選單 **Authentication → URL Configuration**
3. 把你的 Netlify 網址加到 **Site URL**
   - 例如：`https://my-home-journal.netlify.app`
4. 在 **Redirect URLs** 加入：
   - `https://my-home-journal.netlify.app/**`
5. 點 **Save**

#### 3.2（選用）關閉 Email 驗證簡化測試

第一次用時，Supabase 預設會寄驗證信，可能會跑到垃圾郵件。想快速測試的話：

1. **Authentication → Providers → Email**
2. 關閉 **Confirm email** 選項
3. Save

這樣註冊完就能直接登入，不用等驗證信。

---

## 📱 在手機上安裝成 App

### iPhone (Safari)

1. 用 Safari 打開你的 Netlify 網址
2. 點下方的 **分享按鈕** 📤
3. 捲動找到 **加入主畫面**
4. 點 **加入** ✅

### Android (Chrome)

1. 用 Chrome 打開你的 Netlify 網址
2. 右上角點 **⋮** 選單
3. 選 **加入主畫面** 或 **安裝應用程式**

### 打開後就像真的 App 🎉

- 有自己的 icon
- 全螢幕（沒有網址列）
- 可以用麥克風、相機
- 關掉網路也能打開（但同步需要網路）

---

## 👥 邀請朋友一起用

1. 在 App 裡點左下角的「成員與邀請」
2. 輸入朋友的 Email，點邀請
3. 把你的 Netlify 網址傳給朋友
4. 朋友用被邀請的 Email 註冊 / 登入
5. 登入後自動看到「有人邀請你加入」，點接受就好 ✨

---

## 🆘 常見問題

### Q: 網頁打開一片空白 / 看到錯誤訊息

**A:** 最常見的原因是環境變數沒設定好。
- 回去 Netlify 檢查 Environment variables
- 確定名稱完全是 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_KEY`（大小寫、底線都要對）
- 改完後要到 Deploys 點 Trigger deploy → Deploy site

### Q: 註冊後沒收到驗證信

**A:** 檢查垃圾郵件。或者照上面步驟 3.2 關閉 Email 驗證。

### Q: 登入後看不到資料 / 重新整理就登出

**A:** Supabase 的 Redirect URLs 沒設對。回到步驟 3.1 確認。

### Q: 怎麼更新 App？

**A:** 用 GitHub Desktop：
1. 改完程式碼後
2. GitHub Desktop 會顯示變更
3. 寫一句提交訊息 → 點 **Commit to main** → 點 **Push origin**
4. Netlify 自動偵測並重新部署 🚀

### Q: AI 摘要功能呢？

**A:** 目前是 placeholder（會顯示提示文字）。等 App 部署完穩定用一陣子後，再跟我說要啟用，我幫你加上 Claude API 整合（需要 Anthropic Console 拿一把 API key）。

---

## 💰 費用說明

**所有服務都有免費額度，以你自己跟朋友用來說，完全不會收費。**

| 服務 | 免費額度 | 你會用到 |
|---|---|---|
| Supabase | 資料庫 500MB、圖片 1GB、每月 50,000 次登入 | <1% |
| Netlify | 每月 100GB 流量、無限部署 | <1% |
| GitHub | 公開 repo 免費無限 | <1% |

---

## 🎊 恭喜！

你已經擁有一個：
- ✅ 可以在手機安裝的 App
- ✅ 資料保存在雲端
- ✅ 可以和朋友/設計師同步
- ✅ 有自己的網址可以分享

**未來想新增功能**（例如：施工進度追蹤、廠商通訊錄、3D 模型預覽等），隨時回來跟我說！
