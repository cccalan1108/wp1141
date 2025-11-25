# HW#6 Line AI Chatbot

> **❗ Copyright and Ownership Notice**
> 
> 關於這個專案以及其包含的所有檔案（以下統稱「本專案」），其著作權與所有權是屬於台大電機系黃鐘揚教授以及其所開設的網路服務程式設計課程之所有助教（以下統稱「作者們」）所擁有。
> 
> 基於推廣技術與服務大眾之精神，本專案採取 MIT 授權，即任何人皆可因任何目的使用、複製、修改、發布、與再散佈本專案，包括商業用途。不需簽署協議，也不需支付授權費，惟任何的使用與散佈必須包含本著作權與所有權聲明。如有違反本著作權與所有權聲明，本專案之作者們仍保有相關的法律追朔權利。詳細關於 MIT 授權的規範請見 [OSI 官網](https://opensource.org/license/mit)。
> 
> 本專案之內容以「現狀」提供 (provided "as-is")，不附帶任何保證。對於本專案之內容如有任何疑問或是建議，請來信 [eewebprogramming@googlegroups.com](mailto:eewebprogramming@googlegroups.com).
> 
> ---
> 
> The copyright and ownership of this project and all files it contains (hereinafter referred to as "this project") belongs to Professor Chung-Yang Huang of Department of Electrical Engineering, National Taiwan University, and all teaching assistants of this Web Programming course that he teaches.
> 
> In the spirit of promoting technology and serving the public, this project adopts the MIT License, meaning anyone can use, copy, modify, publish, and redistribute this project for any purpose, including commercial use. No agreement needs to be signed, and no licensing fee needs to be paid, provided that any distribution must include this copyright and ownership notice. In case of violation of this copyright and ownership notice, the authors of this project still retain the relevant legal right to take retroactive action. For detailed regulations regarding the MIT License, please see the [OSI official website](https://opensource.org/license/mit).
> 
> The content of this project is provided "as-is", without any warranty. If you have any questions or suggestions regarding the content of this project, please email [eewebprogramming@googlegroups.com](mailto:eewebprogramming@googlegroups.com).

---

一個基於Next.js、MongoDB和Google Gemini開發的LINE聊天機器人系統。包含一個LINE Bot後端服務以及一個可視化的對話管理後台

# 功能特色
* LINE Messaging API串接：即時接收與回覆訊息
* Google Gemini AI：具備上下文理解能力的回應
* MongoDB資料庫：完整儲存對話紀錄
* Web 管理後台：可瀏覽對話列表與詳細內容
* TypeScript: 全專案使用TypeScript開發，確保型別安全

# 技術堆疊
* Framework: Next.js 15+ (App Router)
* Language: TypeScript
* Database: MongoDB Atlas (Mongoose ODM)
* AI Model: Google Gemini (`gemini-2.5-flash`)
* Styling: Tailwind CSS
* Deployment: Vercel

#環境設定

#1.安裝相依套件
npm install

#2.設定環境變數
在專案根目錄建立.env.local並填入需要變數

#3.本地開發 
啟動開發伺服器：npm run dev

#部署
本專案設定為部署至Vercel，將程式碼送到GitHub。在Vercel匯入專案，填入上述所有的環境變數後取得Vercel網址，至LINE Developers Console設定Webhook URL

#專案結構
src/
├── app/
│   ├── api/                #API Routes
│   └── page.tsx            #管理後台
├── lib/
│   ├── clients/            #外部服務
│   ├── db/                 #資料庫連線與Model
│   ├── repositories/       #資料存取層
│   └── services/           #業務邏輯層