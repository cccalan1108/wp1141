import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const users = await prisma.user.findMany({
    select: { id: true, userId: true, email: true },
  })
  return NextResponse.json(users)
}
