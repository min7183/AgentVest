import { NextRequest } from 'next/server';
import { ValueAgent } from '@/lib/agents/valueAgent';

const valueAgent = new ValueAgent();

export async function GET(request: NextRequest) {
  return valueAgent.handle(request);
}

// Handle unsupported methods
export async function POST(request: NextRequest) {
  return Response.json(
    { error: 'METHOD_NOT_ALLOWED', message: 'Only GET requests are supported' },
    { status: 405 }
  );
}
