import { revalidateTag } from 'next/cache';
import { signatureMatches } from '@/lib/buildlog/auth';
import { GITHUB_TAG } from '@/lib/buildlog/github';

export async function POST(request: Request) {
  const body = await request.text();
  if (!signatureMatches(body, request.headers.get('x-hub-signature-256'), process.env.GITHUB_WEBHOOK_SECRET))
    return new Response(null, { status: 401 });
  if (request.headers.get('x-github-event') === 'push') revalidateTag(GITHUB_TAG, { expire: 0 });
  return new Response(null, { status: 204 });
}
