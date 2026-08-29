import {
  Binary,
  FileLock2,
  KeyRound,
  Radar,
  ScanSearch,
  ShieldAlert,
  type LucideProps,
} from "lucide-react";
import type { ToolId } from "@/lib/tools-data";

const ICONS: Record<ToolId, React.ComponentType<LucideProps>> = {
  "port-scanner": Radar,
  "jwt-analyzer": KeyRound,
  osint: ScanSearch,
  "dep-scanner": ShieldAlert,
  "totp-simulator": Binary,
  "file-encryptor": FileLock2,
};

export function ToolIcon({ id, ...props }: { id: ToolId } & LucideProps) {
  const Icon = ICONS[id];
  return <Icon {...props} />;
}
