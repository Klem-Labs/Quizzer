import { redirect } from "next/navigation";

/** Legacy placeholder path now redirects cleanly to interview setup. */
export default function LegacyInterviewSessionPage() {
  redirect("/interview");
}
