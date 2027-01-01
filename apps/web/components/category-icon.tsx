import {
  Briefcase,
  Code2,
  FileStack,
  FileText,
  Globe,
  Image as ImageIcon,
  Palette,
  Wrench,
} from "lucide-react";
import type { ToolCategory } from "@workspace/tool-registry";

export function CategoryIcon({
  iconName,
  className = "h-8 w-8 text-primary",
}: {
  iconName: ToolCategory["iconName"];
  className?: string;
}) {
  switch (iconName) {
    case "Code2":
      return <Code2 className={className} />;
    case "Globe":
      return <Globe className={className} />;
    case "FileStack":
      return <FileStack className={className} />;
    case "Briefcase":
      return <Briefcase className={className} />;
    case "Palette":
      return <Palette className={className} />;
    case "Image":
      return <ImageIcon className={className} />;
    case "FileText":
      return <FileText className={className} />;
    case "Wrench":
      return <Wrench className={className} />;
  }
}
