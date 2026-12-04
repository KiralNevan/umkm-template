import { brand } from "@/lib/brand";

import { LoginForm } from "./login-form";

export const metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <LoginForm
      brandName={brand.name}
      logoSrc={brand.logo.src}
      logoAlt={brand.logo.alt}
    />
  );
}
