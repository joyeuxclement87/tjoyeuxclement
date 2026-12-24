import { notFound } from "next/navigation";
import { getAdminUser } from "@/lib/supabase-server";
import ProjectEditor from "@/components/admin/ProjectEditor";
import type { ProjectRow } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await getAdminUser();
  if (!admin) return null;

  const { data, error } = await admin.supabase
    .from("projects")
    .select(
      "id,title,slug,category,short_description,description,client,project_year,role,tools,cover_image_path,cover_image_width,cover_image_height,video_url,display_size,featured,published,sort_order,created_at,project_media(id,media_path,media_type,alt_text,caption,sort_order,width,height,video_provider,video_id,thumbnail_path)"
    )
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
  }

  return <ProjectEditor initialProject={data as ProjectRow} />;
}
