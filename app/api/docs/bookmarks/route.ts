import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resourceDomain } from "@/lib/resource-search";

export const dynamic = "force-dynamic";

export async function GET() {
  const bookmarks = await prisma.docBookmark.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(bookmarks);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { name, url, description, category } = body ?? {};

  if (typeof name !== "string" || !name.trim() ||
      typeof url !== "string" || !resourceDomain(url) ||
      (description != null && typeof description !== "string") ||
      (category != null && typeof category !== "string")) {
    return NextResponse.json(
      { error: "Provide a name and a valid HTTP or HTTPS URL." },
      { status: 400 },
    );
  }

  // upsert — safe to call even if already bookmarked
  const bookmark = await prisma.docBookmark.upsert({
    where: { url },
    update: {
      name,
      description: description ?? null,
      category: category ?? null,
    },
    create: {
      name,
      url,
      description: description ?? null,
      category: category ?? null,
    },
  });

  return NextResponse.json(bookmark, { status: 201 });
}
