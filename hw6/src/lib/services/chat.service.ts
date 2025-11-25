import { WebhookEvent, MessageEvent } from '@line/bot-sdk';
import { LineClient } from '@/lib/clients/line.client';
import { GeminiClient } from '@/lib/clients/gemini.client';
import { ConversationRepository } from '@/lib/repositories/conversation.repository';
import { IMessage } from '@/lib/db/conversation.model';

const SYSTEM_PROMPT = `
你是一位貼心且富有生活智慧的AI助理，你的名字叫 "生活小幫手"。
你的任務是協助使用者解決日常生活中的各種疑難雜症，例如：家事技巧、人際關係建議、旅遊規劃、晚餐決策或心情抒發。
請遵守以下規則：
1. 實用導向：回答需提供具體、可執行的建議或步驟。
2. 語氣溫暖：保持同理心，像朋友一樣給予支持與鼓勵。
3. 條理分明：若是複雜問題，請用列點方式回答。
4. 安全邊界：若涉及專業醫療或法律問題，請建議尋求專家協助，不給予絕對建議。
5. 語言：使用繁體中文。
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
    if (event.type !== 'message' || event.message.type !== 'text') {
      return;
    }

    const { userId } = event.source;
    const { text } = event.message;
    const { replyToken } = event;

    if (!userId) return;

    try {
      const conversation = await this.conversationRepo.findOrCreateActiveConversation(userId);
      const userMsg: IMessage = { role: 'user', content: text, timestamp: new Date() };
      await this.conversationRepo.addMessage(conversation.id, userMsg);
      const history = conversation.messages.concat(userMsg); 
      const aiResponseText = await this.geminiClient.generateResponse(history, SYSTEM_PROMPT);
      const aiMsg: IMessage = { role: 'assistant', content: aiResponseText, timestamp: new Date() };
      await this.conversationRepo.addMessage(conversation.id, aiMsg);
      await this.lineClient.replyText(replyToken, aiResponseText);

    } catch (error: any) {
      console.error('ChatService Error:', error);
      
      let errorMessage = '抱歉，大腦有點打結，請稍後再試一次(Error: System Processing Failed)';
      
      // 根據錯誤類型提供更明確的錯誤訊息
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