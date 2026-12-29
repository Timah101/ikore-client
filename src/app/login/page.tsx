import { Suspense } from "react";
import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1.25fr)_minmax(26rem,1fr)] lg:grid-rows-1">
    <section className="flex flex-col justify-between gap-6 overflow-hidden bg-[var(--forest-deep)] px-6 py-7 text-white sm:px-10 lg:p-12">
      <div className="brand-type text-3xl">Ikore</div>
      <p aria-hidden="true" className="brand-type hidden max-w-3xl text-[clamp(2.75rem,5.2vw,5.25rem)] leading-none text-[var(--sage)] lg:block">Ugwu, atarodo, tatase, plantain, ofada rice, honey beans, garri, stockfish, yam.</p>
      <p className="max-w-md text-lg leading-8 text-white/85">Foodstuff for restaurants, hotels and caterers. Order what your kitchen needs and follow it to your door.</p>
    </section>
    <section className="flex items-start px-6 py-10 sm:px-10 lg:items-center lg:px-16">
      <div className="w-full max-w-md">
        <h1 className="text-4xl">Sign in</h1>
        <p className="mt-2 leading-7 text-[var(--ink-soft)]">Use the login Ikore gave your business.</p>
        <Suspense><LoginForm /></Suspense>
      </div>
    </section>
  </main>;
}
