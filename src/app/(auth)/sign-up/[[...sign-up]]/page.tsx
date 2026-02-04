// src/app/(auth)/sign-up/[[...sign-up]]/page.tsx
import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <SignUp 
      appearance={{
        elements: {
          formButtonPrimary: "bg-blue-500 hover:bg-blue-600 text-sm normal-case",
        }
      }}
    />
  );
}