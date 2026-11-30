import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/public/logo";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Staff Portal",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl?.startsWith("/admin") ? params.callbackUrl : "/admin";

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden overflow-hidden bg-navy-900 lg:block">
        <Image
          src="/images/reference/17.jpg"
          alt="Marine coating application during drydock maintenance"
          fill
          priority
          sizes="55vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/55 to-navy-950/20" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Logo variant="light" />
          <div className="max-w-md">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-safety">Operations control</p>
            <h1 className="mt-3 font-display text-[34px] font-bold leading-[1.1] tracking-[-0.02em] text-white">
              Materials, enquiries and dispatch — one accountable workspace.
            </h1>
            <p className="mt-4 text-[12.5px] leading-6 text-white/50">
              Catalogue governance, quotation routing, stock visibility and audit trails for the PASTECH supply desk.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-white/55">
              <span className="inline-flex items-center gap-1.5 border border-white/15 px-2.5 py-1.5"><ShieldCheck className="h-3 w-3 text-emerald-400" /> Role-based access</span>
              <span className="border border-white/15 px-2.5 py-1.5">Audit logged</span>
            </div>
          </div>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
            Building Material Line, Mile 3 · Port Harcourt, Nigeria
          </p>
        </div>
      </div>

      <div className="flex flex-col bg-white">
        <div className="flex items-center justify-between px-6 py-5 lg:px-10">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link href="/" className="ml-auto inline-flex items-center gap-1.5 text-[11.5px] font-medium text-ink-muted transition-colors hover:text-navy-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Public site
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-16 lg:px-10">
          <div className="w-full max-w-[380px]">
            <div className="flex h-9 w-9 items-center justify-center border border-line bg-canvas">
              <ShieldCheck className="h-4 w-4 text-navy-900" />
            </div>
            <p className="mt-5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-safety">Restricted access</p>
            <h2 className="mt-1.5 font-display text-[28px] font-bold tracking-tight text-navy-900">Staff portal sign-in</h2>
            <p className="mt-2 text-[12.5px] leading-5 text-ink-muted">
              Use your PASTECH credentials. Access is limited by your assigned role and permissions.
            </p>

            <div className="mt-7">
              <LoginForm callbackUrl={callbackUrl} />
            </div>

            <div className="mt-8 border-t border-line pt-4">
              <p className="text-[10.5px] leading-5 text-ink-faint">
                Access issues? Contact the system owner or operations administrator. All sign-in attempts are logged.
              </p>
              <p className="mt-2 text-[10.5px] text-ink-faint">
                Forgot your password? Ask an administrator to reissue secure credentials.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-line px-6 py-4 text-[10px] text-ink-faint lg:px-10">
          © {new Date().getFullYear()} PASTECH Global Technical Nig. Authorised personnel only.
        </div>
      </div>
    </div>
  );
}
