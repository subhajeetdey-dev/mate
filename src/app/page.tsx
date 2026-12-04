import { redirect } from "next/navigation";

// TODO(feat/auth-session): send signed-in users to the app instead.
export default function Home() {
  redirect("/login");
}
