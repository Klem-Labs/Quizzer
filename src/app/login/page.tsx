import React from "react";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  return <SignInForm />;
}
