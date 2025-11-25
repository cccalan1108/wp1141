import { NextRequest, NextResponse } from 'next/server';
import { validateSignature } from '@line/bot-sdk';
import connectDB from '@/lib/db/mongodb';
import { ChatService } from '@/lib/services/chat.service';

const channelSecret = process.env.LINE_CHANNEL_SECRET || '';
const chatService = new ChatService();

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.text();
    const signature = req.headers.get('x-line-signature') as string;
    if (!channelSecret || !validateSignature(body, channelSecret, signature)) {
      console.error('Invalid signature');
      return NextResponse.json({ message: 'Invalid signature' }, { status: 401 });
    }

    const { events } = JSON.parse(body);

    await Promise.all(
      events.map((event: any) => chatService.handleEvent(event))
    );

    return NextResponse.json({ status: 'success' });

  } catch (error) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ status: 'error', message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ status: 'alive', message: 'LINE Bot Webhook is running!' });
}