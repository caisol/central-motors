import { permanentRedirect } from "next/navigation";

/** Old route: the parts page now lives at /parts. */
export default function GenuinePartsRedirect() {
  permanentRedirect("/parts");
}
