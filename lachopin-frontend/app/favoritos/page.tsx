import { auth } from "@clerk/nextjs/server";
import { getFollowing } from "@/lib/api";
import FavoritesClient from "@/components/FavoritesClient";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const { userId, getToken } = await auth();

  let following: any[] = [];

  if (userId) {
    const token = await getToken();
    following = await getFollowing(token ?? undefined).catch(() => []);
  }

  return <FavoritesClient following={following} />;
}
