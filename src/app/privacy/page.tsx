import { redirect } from "next/navigation";

/** Legacy path */
export default function PrivacyRedirectPage() {
  redirect("/privacy-policy");
}
