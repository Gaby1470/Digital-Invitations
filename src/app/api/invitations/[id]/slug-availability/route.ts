import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { finalizeSlug, getSlugProblem } from '@/lib/slug';

// GET /api/invitations/:id/slug-availability?slug=... — live check for the editor's link field.
// Saving still relies on the unique constraint, since RLS may hide other users' drafts here.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createClient(cookies());

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  }

  const slug = finalizeSlug(new URL(request.url).searchParams.get('slug') || '');
  const problem = getSlugProblem(slug);
  if (problem) {
    return NextResponse.json({ slug, available: false, reason: problem });
  }

  const { data, error } = await supabase
    .from('invitations')
    .select('id')
    .eq('slug', slug)
    .neq('id', id)
    .limit(1);

  if (error) {
    return NextResponse.json({ error: 'No se pudo verificar el enlace.' }, { status: 500 });
  }

  const taken = (data?.length ?? 0) > 0;
  return NextResponse.json({ slug, available: !taken, reason: taken ? 'taken' : null });
}
