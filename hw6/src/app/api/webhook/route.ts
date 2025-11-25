import { NextRequest, NextResponse } from 'next/server';
import { validateSignature } from '@line/bot-sdk';
import connectDB from '@/lib/db/mongodb';
import { ChatService } from '@/lib/services/chat.service';

const channelSecret = process.env.LINE_CHANNEL_SECRET || '';
const chatService = new ChatService();

export async function POST(req: NextRequest) {
  try {
    console.log('Webhook received');
    await connectDB();
    console.log('Database connected');
    
    const body = await req.text();
    const signature = req.headers.get('x-line-signature') as string;
    
    if (!channelSecret) {
      console.error('LINE_CHANNEL_SECRET is not set');
      return NextResponse.json({ message: 'Channel secret not configured' }, { status: 500 });
    }
    
    if (!validateSignature(body, channelSecret, signature)) {
      console.error('Invalid signature');
      return NextResponse.json({ message: 'Invalid signature' }, { status: 401 });
    }

    const { events } = JSON.parse(body);
    console.log(`Processing ${events.length} event(s)`);

    await Promise.all(
      events.map((event: any) => {
        console.log(`Processing event type: ${event.type}`);
        return chatService.handleEvent(event);
      })
    );

    console.log('Webhook processed successfully');
    return NextResponse.json({ status: 'success' });

  } catch (error: any) {
    console.error('Webhook Error:', error);
    console.error('Error details:', error?.message, error?.stack);
    return NextResponse.json({ 
      status: 'error', 
      message: error?.message || 'Internal Server Error' 
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ status: 'alive', message: 'LINE Bot Webhook is running!' });
}