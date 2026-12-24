import { getBuildLog } from '@/lib/buildlog/log';

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json(await getBuildLog(), {
    // Ten seconds at the edge: a crowd of open tabs costs one store read, not hundreds.
    headers: { 'Cache-Control': 'public, max-age=0, s-maxage=10' },
  });
}
