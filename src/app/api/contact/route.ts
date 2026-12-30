import { NextResponse } from "next/server";
import { db } from "@/db";
import { messages } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
    };
    if (!body.name || !body.email || !body.subject || !body.message) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    await db.insert(messages).values({
      name: String(body.name),
      email: String(body.email),
      subject: String(body.subject),
      body: String(body.message),
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
