import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { DeleteButton } from "@/components/admin/AdminShell";
import { deleteMessage } from "@/lib/admin-actions";

export const metadata = { title: "Message" };

export default async function AdminMessageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const messageId = Number(id);
  if (!Number.isFinite(messageId)) notFound();
  const [message] = await db.select().from(messages).where(eq(messages.id, messageId)).limit(1);
  if (!message) notFound();

  return (
    <article className="max-w-2xl rounded-xl border border-line bg-white p-6">
      <Link href="/admin/messages" className="text-xs tracking-wider text-blue">
        BACK TO MESSAGES
      </Link>
      <h2 className="mt-4 text-xl text-navy">{message.subject}</h2>
      <p className="mt-2 text-sm text-muted">
        {message.name} · {message.email}
        <br />
        {message.createdAt.toLocaleString()}
      </p>
      <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-ink">{message.body}</p>
      <div className="mt-8">
        <DeleteButton action={deleteMessage.bind(null, message.id)} label="Delete message" />
      </div>
    </article>
  );
}
