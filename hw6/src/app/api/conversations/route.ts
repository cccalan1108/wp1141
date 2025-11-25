import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { ConversationModel } from '@/lib/db/conversation.model';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    
    // 取得查詢參數
    const searchParams = req.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const search = searchParams.get('search'); // 搜尋 topic 或 lineUserId
    
    // 建立查詢條件
    const query: any = {};
    
    if (userId) {
      query.lineUserId = { $regex: userId, $options: 'i' };
    }
    
    if (status && (status === 'active' || status === 'closed')) {
      query.status = status;
    }
    
    if (startDate || endDate) {
      query.updatedAt = {};
      if (startDate) {
        query.updatedAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.updatedAt.$lte = new Date(endDate);
      }
    }
    
    if (search) {
      query.$or = [
        { topic: { $regex: search, $options: 'i' } },
        { lineUserId: { $regex: search, $options: 'i' } }
      ];
    }
    
    const conversations = await ConversationModel.find(query)
      .sort({ updatedAt: -1 })
      .select('lineUserId topic status updatedAt createdAt') 
      .lean();

    return NextResponse.json({ data: conversations });
  } catch (error) {
    console.error('Fetch Conversations Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    );
  }
}