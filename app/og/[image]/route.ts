import { shareImageResponse } from '@/lib/share-image/response';

// Rendered on request: the name and the professional label come from the API at runtime, never at build time.
export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ image: string }> }): Promise<Response> {
  const { image } = await params;
  return shareImageResponse(image, request);
}
