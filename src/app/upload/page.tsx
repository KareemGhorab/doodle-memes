import type { Metadata } from "next";
import { UploadPage } from "@/components/upload/upload-page";

export const metadata: Metadata = {
  title: "Add templates: Doodle Memes",
  description: "For the site owner: add pictures to the template list.",
};

export default function Upload() {
  return <UploadPage />;
}
