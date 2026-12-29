import snapshot from "../../activity.json";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const r = await fetch(
      "https://api.github.com/users/ABDELARAHMENE-TABOUCHI/repos?sort=pushed&per_page=3",
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) },
    );
    if (r.ok)
      return Response.json(
        (await r.json()).map((p: { name: string; pushed_at: string }) => ({
          name: p.name,
          date: p.pushed_at.slice(0, 10),
        })),
        { headers: { "Cache-Control": "public, max-age=3600" } },
      );
  } catch {}
  return Response.json(snapshot);
}
