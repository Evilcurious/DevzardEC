import { redirect } from "next/navigation";
import { getAdminSession, isAdminConfigured } from "@/lib/admin-auth";
import { LoginForm } from "@/components/admin/AdminForms";

export const metadata = { title: "Sign in" };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getAdminSession();
  if (session) redirect("/admin");
  const { next } = await searchParams;
  const configured = isAdminConfigured();

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 shadow-sm">
        <p className="font-display text-center text-3xl tracking-[0.22em] text-navy">BEWELZ</p>
        <p className="mt-2 text-center text-xs tracking-[0.2em] text-muted">ADMIN PORTAL</p>
        {!configured ? (
          <p className="mt-6 text-sm text-red-800">
            Admin environment variables are missing. Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET.
          </p>
        ) : (
          <div className="mt-8">
            <LoginForm next={next && next.startsWith("/admin") ? next : "/admin"} />
          </div>
        )}
      </div>
    </div>
  );
}
