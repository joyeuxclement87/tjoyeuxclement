import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/supabase-server";

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let slug: string | undefined;
  try {
    const body = await request.json();
    if (typeof body?.slug === "string" && body.slug.trim()) {
      slug = body.slug.trim();
    }
  } catch {
    // optional JSON body
  }

  revalidateTag("projects");
  revalidateTag("site-settings");
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/work/[slug]", "page");
  if (slug) {
    revalidatePath(`/work/${slug}`);
  }
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ revalidated: true });
}
