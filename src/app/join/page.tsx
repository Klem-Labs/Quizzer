import React from "react";
import { redirect } from "next/navigation";
import { JoinForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export default async function JoinPage() {
  if (await getCurrentUser()) redirect("/");
  return <JoinForm />;
}
