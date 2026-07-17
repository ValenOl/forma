import { notFound } from "next/navigation";
import { CalibrateTool } from "@/components/CalibrateTool";

export default function CalibratePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return <CalibrateTool />;
}
