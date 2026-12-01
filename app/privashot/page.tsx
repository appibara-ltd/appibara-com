import UserApp from "./client";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "PrivaShot | Redact Screenshots with AI | Appibara",
  description:
    "PrivaShot automatically redacts sensitive information in screenshots with AI, or lets you draw redactions manually.",
  path: "/privashot",
});

export function generateStaticParams() {
  return [{ slug: [""] }];
}

export default function Page() {
  return <UserApp />;
}
