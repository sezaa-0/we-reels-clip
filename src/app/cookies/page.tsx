import { redirect } from "next/navigation";

/** Legacy path */
export default function CookiesRedirectPage() {
  redirect("/cookie-policy");
}
