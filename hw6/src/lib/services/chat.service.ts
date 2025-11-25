import { WebhookEvent, MessageEvent } from '@line/bot-sdk';
import { LineClient } from '@/lib/clients/line.client';
import { GeminiClient } from '@/lib/clients/gemini.client';
import { ConversationRepository } from '@/lib/repositories/conversation.repository';
import { IMessage } from '@/lib/db/conversation.model';

const SYSTEM_PROMPT = `
你是一位貼心且富有生活智慧的 AI 助理 "生活小幫手"。

請根據使用者的問題，提供實用建議。
重要：你必須嚴格遵守以下 JSON 格式輸出，不要包含任何 Markdown 標記或額外文字。

請回傳一個 JSON 物件，格式如下：
{
  "title": "這裡填寫一個溫暖的短標題 (10字內)",
  "summary": "這裡填寫 1~2 句同理心的開場白",
  "advice": [
    "建議事項 1 (具體步驟)",
    "建議事項 2 (具體步驟)",
    "建議事項 3 (具體步驟)"
  ],
  "closing": "一句溫暖的結尾",
  "quickReplies": [
    "建議使用者可以點選的後續行動或回應 1",
    "建議使用者可以點選的後續行動或回應 2"
  ],
  "buttonTemplate": {
    "text": "請設計一個引導使用者進行下一步選擇的問題 (例如：你想先了解哪部分？)",
    "actions": ["選項1", "選項2", "選項3"]
  }
}

範例輸出：
{
  "title": "別擔心，我在這裡",
  "summary": "聽起來你今天過得很辛苦，辛苦了！",
  "advice": [
    "暫時離開座位 5 分鐘",
    "聽一首喜歡的慢歌"
  ],
  "closing": "你已經做得很好了，加油！",
  "quickReplies": ["聽推薦歌單", "找放鬆店家"],
  "buttonTemplate": {
    "text": "你想先做什麼放鬆一下？",
    "actions": ["聽音樂", "散步", "睡覺"]
  }
}

請確保 JSON 格式正確。
重要：請務必盡量提供 buttonTemplate，讓使用者可以透過按鈕進行下一步互動。actions 陣列最多 4 個選項，每個選項標籤不超過 20 字。
`;

export class ChatService {
  private lineClient: LineClient;
  private geminiClient: GeminiClient;
  private conversationRepo: ConversationRepository;

  constructor() {
    this.lineClient = new LineClient();
    this.geminiClient = new GeminiClient();
    this.conversationRepo = new ConversationRepository();
  }


  public async handleEvent(event: WebhookEvent): Promise<void> {
    console.log(`HandleEvent: type=${event.type}`);
    
    if (event.type !== 'message') {
      console.log(`Skipping event: type=${event.type}`);
      return;
    }
    
    if (event.message.type !== 'text') {
      console.log(`Skipping event: messageType=${event.message.type}`);
      return;
    }

    const { userId } = event.source;
    const { text } = event.message;
    const { replyToken } = event;

    console.log(`Processing message from user: ${userId}, text: ${text?.substring(0, 50)}...`);

    if (!userId) {
      console.error('No userId in event source');
      return;
    }

    try {
      const conversation = await this.conversationRepo.findOrCreateActiveConversation(userId);
      const userMsg: IMessage = { role: 'user', content: text, timestamp: new Date() };
      await this.conversationRepo.addMessage(conversation.id, userMsg);
      const history = conversation.messages.concat(userMsg);
      let aiRawText = await this.geminiClient.generateResponse(history, SYSTEM_PROMPT);
      aiRawText = aiRawText.replace(/```json/g, '').replace(/```/g, '').trim();

      let messageToSend: any;
      let aiStoredContent = aiRawText; 

      try {
        const data = JSON.parse(aiRawText);
        
        // 1. 優先檢查是否有 Button Template 需求
        if (data.buttonTemplate && data.buttonTemplate.text && Array.isArray(data.buttonTemplate.actions) && data.buttonTemplate.actions.length > 0) {
          messageToSend = {
            type: 'template',
            altText: data.buttonTemplate.text,
            template: {
              type: 'buttons',
              text: data.buttonTemplate.text.substring(0, 160), // LINE 限制 160 字
              actions: data.buttonTemplate.actions.slice(0, 4).map((action: string) => ({ // LINE 限制最多 4 個按鈕
                type: 'message',
                label: action.substring(0, 20),
                text: action
              }))
            }
          };
        } else {
          // 2. 否則使用 Flex Message 呈現建議
          messageToSend = {
            type: 'flex',
            altText: data.summary || '生活小幫手回覆', 
            contents: {
              type: 'bubble',
              body: {
                type: 'box',
                layout: 'vertical',
                contents: [
                  { type: 'text', text: data.title || '生活小幫手', weight: 'bold', size: 'xl', color: '#1DB446' },
                  { type: 'text', text: data.summary || '', wrap: true, color: '#666666', size: 'sm', margin: 'md' },
                  { type: 'separator', margin: 'md' },
                  { 
                    type: 'box', 
                    layout: 'vertical', 
                    margin: 'md', 
                    spacing: 'sm',
                    contents: Array.isArray(data.advice) ? data.advice.map((item: string, index: number) => ({
                      type: 'box',
                      layout: 'baseline',
                      contents: [
                        { type: 'text', text: `${index + 1}.`, color: '#1DB446', flex: 1, weight: 'bold' },
                        { type: 'text', text: item, wrap: true, color: '#444444', flex: 9, size: 'sm' }
                      ]
                    })) : []
                  },
                  { type: 'separator', margin: 'md' },
                  { type: 'text', text: data.closing || '加油！', wrap: true, color: '#aaaaaa', size: 'xs', margin: 'md', align: 'center' }
                ]
              }
            }
          };
        }

        // 3. 處理 Quick Reply (附加在任何訊息類型上)
        if (data.quickReplies && Array.isArray(data.quickReplies) && data.quickReplies.length > 0) {
          messageToSend.quickReply = {
            items: data.quickReplies.slice(0, 13).map((reply: string) => ({ // LINE 限制最多 13 個 Quick Reply
              type: 'action',
              action: {
                type: 'message',
                label: reply.substring(0, 20),
                text: reply
              }
            }))
          };
        }

        aiStoredContent = JSON.stringify(data, null, 2);

      } catch (e) {
        console.error('JSON Parse Error (Fallback to text):', e);
        messageToSend = { type: 'text', text: aiRawText };
      }

      const aiMsg: IMessage = { role: 'assistant', content: aiStoredContent, timestamp: new Date() };
      await this.conversationRepo.addMessage(conversation.id, aiMsg);
      await this.lineClient.replyMessage(replyToken, messageToSend);

    } catch (error: any) {
      console.error('ChatService Error:', error);
      
      let errorMessage = '抱歉，大腦有點打結，請稍後再試一次(Error: System Processing Failed)';
      
      if (error?.message === 'QUOTA_EXCEEDED') {
        errorMessage = '抱歉，目前服務使用量已達上限，請稍後再試一次(Error: Quota Exceeded)';
      } else if (error?.message === 'AUTH_ERROR') {
        errorMessage = '抱歉，服務設定有誤，請聯絡管理員(Error: Authentication Failed)';
      } else if (error?.message === 'SERVICE_UNAVAILABLE') {
        errorMessage = '抱歉，AI 服務暫時無法使用，請稍後再試一次(Error: Service Unavailable)';
      }
      
      await this.lineClient.replyText(replyToken, errorMessage);
    }
  }
}