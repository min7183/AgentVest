import { NextRequest } from 'next/server';
import { TechnicalAgent } from '@/lib/agents/technicalAgent';

const technicalAgent = new TechnicalAgent();

export async function GET(request: NextRequest) {
  return technicalAgent.handle(request);
}

// Handle unsupported methods
export async function POST(request: NextRequest) {
  return Response.json(
    { error: 'METHOD_NOT_ALLOWED', message: 'Only GET requests are supported' },
    { status: 405 }
  );
}
