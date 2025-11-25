一個基於Next.js、MongoDB和Google Gemini開發的LINE聊天機器人系統。包含一個LINE Bot後端服務以及一個可視化的對話管理後台

# 功能特色
* LINE Messaging API串接：即時接收與回覆訊息
* Google Gemini AI：具備上下文理解能力的回應
* MongoDB資料庫：完整儲存對話紀錄
* Web 管理後台：可瀏覽對話列表與詳細內容
* TypeScript: 全專案使用TypeScript開發，確保型別安全

----------------------------------------------------

# 技術堆疊
* Framework: Next.js 15+ (App Router)
* Language: TypeScript
* Database: MongoDB Atlas (Mongoose ODM)
* AI Model: Google Gemini (`gemini-2.5-flash`)
* Styling: Tailwind CSS
* Deployment: Vercel

----------------------------------------------------

# 部署
本專案設定為部署至Vercel，將程式碼送到GitHub。在Vercel匯入專案，填入上述所有的環境變數後取得Vercel網址，至LINE Developers Console設定Webhook URL

----------------------------------------------------

# Vercel 
https://wp1141-eight-brown.vercel.app

----------------------------------------------------

# Line
* ID : @467vmfum
* 連結：https://lin.ee/bsv1TCv

----------------------------------------------------

# 環境設定

1.安裝相依套件

```
npm install
```

2.設定環境變數
在專案根目錄建立.env.local並填入需要變數

```
LINE_CHANNEL_ACCESS_TOKEN=""
LINE_CHANNEL_SECRET=""

MONGODB_URI="”

GEMINI_API_KEY=""
LLM_MODEL_NAME="gemini-2.5-flash" 

```

3.本地開發 
啟動開發伺服器：
```
npm run dev
```

----------------------------------------------------

# 專案結構
```
src/
├── app/
│   ├── api/                #API Routes
│   └── page.tsx            #管理後台
├── lib/
│   ├── clients/            #外部服務
│   ├── db/                 #資料庫連線與Model
│   ├── repositories/       #資料存取層
│   └── services/           #業務邏輯層

```
