import { redirect } from "next/navigation";

/** Haard's /keystatic path lands in the same private room. */
export default function KeystaticDoor() {
  redirect("/write");
}
