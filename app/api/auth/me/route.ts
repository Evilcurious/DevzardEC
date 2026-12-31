import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getPublicPlatformConfig } from '@/lib/settings';
import { getAuthProviderAvailability } from '@/lib/supabase';
import { getPublicOAuthProviders } from '@/lib/oauth';
import { readDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getCurrentUser();
  const platformConfig = await getPublicPlatformConfig();
  const authProviders = await getAuthProviderAvailability();
  const oauthProviders = await getPublicOAuthProviders();

  if (!user) {
    return NextResponse.json({
      user: null,
      authProviders,
      oauthProviders,
      platformConfig,
      bookmarkedStoreIds: [],
      likedStoreIds: [],
      myStoreId: null,
      myStoreSubdomain: null,
    });
  }

  const db = await readDb();
  const bookmarkedStoreIds = db.bookmarks.filter((b) => b.userId === user.id).map((b) => b.storeId);
  const likedStoreIds = db.likes.filter((l) => l.userId === user.id).map((l) => l.storeId);
  const myStore = db.stores.find((s) => s.ownerId === user.id) || null;

  return NextResponse.json({
    user,
    authProviders,
    oauthProviders,
    platformConfig,
    bookmarkedStoreIds,
    likedStoreIds,
    myStoreId: myStore ? myStore.id : null,
    myStoreSubdomain: myStore ? myStore.subdomain : null,
  });
}
