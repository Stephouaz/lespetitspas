import { redirect } from "next/navigation";

// L'application commence toujours par la page de connexion
export default function Home() {
  redirect("/login");
}
