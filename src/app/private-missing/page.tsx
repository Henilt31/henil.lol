import { notFound } from "next/navigation";

/** Used when a visitor hits an owner-only URL. They get the normal 404, not the sign-in form. */
export default function PrivateMissing() {
  notFound();
}
