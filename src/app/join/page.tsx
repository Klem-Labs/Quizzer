import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { JoinForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Join",
};

export default async function JoinPage() {
  if (await getCurrentUser()) redirect("/");
  return <JoinForm />;
}
