import { redirect } from "next/navigation"

export default function RootPage() {
  // Fallback if middleware/config redirect fails
  redirect("/public")
}
