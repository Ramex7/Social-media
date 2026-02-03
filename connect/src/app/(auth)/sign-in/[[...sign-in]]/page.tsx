// src/app/(auth)/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <SignIn 
      appearance={{
        elements: {
          formButtonPrimary: "bg-blue-500 hover:bg-blue-600 text-sm normal-case",
        }
      }}
    />
  );
}