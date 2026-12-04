"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

type LoginFormProps = {
  brandName: string;
  logoSrc: string;
  logoAlt: string;
};

export function LoginForm({ brandName, logoSrc, logoAlt }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <main className="bg-sand/50 flex min-h-dvh items-center justify-center px-5 py-12 font-sans">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <Image
            src={logoSrc}
            alt={logoAlt}
            width={48}
            height={48}
            className="rounded-full"
          />
          <div>
            <p className="font-display text-cocoa text-xl font-semibold">
              {brandName}
            </p>
            <p className="text-muted-foreground text-xs tracking-[0.2em] uppercase">
              Panel Admin
            </p>
          </div>
        </div>

        <div className="border-border bg-surface rounded-lg border p-6 shadow-md sm:p-8">
          <h1 className="text-cocoa text-2xl font-semibold">Masuk</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Gunakan akun admin yang diberikan pemilik toko.
          </p>

          <form action={formAction} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="admin@umkm.local"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>

            {state.error ? (
              <p
                role="alert"
                className="bg-danger/10 text-danger rounded-md px-3 py-2 text-sm font-medium"
              >
                {state.error}
              </p>
            ) : null}

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Memeriksa…" : "Masuk"}
            </Button>
          </form>

          <p className="text-muted-foreground mt-5 text-center text-xs">
            Kembali ke{" "}
            <Link href="/" className="text-link font-semibold hover:underline">
              website
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
