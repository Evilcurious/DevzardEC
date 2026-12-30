import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
      city?: string;
      currency?: string;
      subtotalPkr?: number;
      items?: unknown;
    };

    if (!body.name || !body.email || !body.phone || !body.address || !body.city) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const [row] = await db
      .insert(orders)
      .values({
        name: String(body.name),
        email: String(body.email),
        phone: String(body.phone),
        address: String(body.address),
        city: String(body.city),
        currency: String(body.currency ?? "PKR"),
        subtotalPkr: Number(body.subtotalPkr ?? 0),
        items: body.items ?? [],
        status: "confirmed",
      })
      .returning({ id: orders.id });

    return NextResponse.json({ ok: true, id: row?.id });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
