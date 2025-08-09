import { NextRequest } from 'next/server';
import { GrowthAgent } from '@/lib/agents/growthAgent';

const growthAgent = new GrowthAgent();

export async function GET(request: NextRequest) {
  return growthAgent.handle(request);
}

// Handle unsupported methods
export async function POST(request: NextRequest) {
  return Response.json(
    { error: 'METHOD_NOT_ALLOWED', message: 'Only GET requests are supported' },
    { status: 405 }
  );
}
