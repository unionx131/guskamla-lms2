import { LuAward, LuBookOpen, LuCompass, LuFlag, LuMessagesSquare, LuShip, LuStar, LuTarget } from "react-icons/lu";
import { cn } from "@/lib/utils";

const map = { flag: LuFlag, book: LuBookOpen, compass: LuCompass, star: LuStar, target: LuTarget, ship: LuShip, chat: LuMessagesSquare, award: LuAward } as const;

export function BadgeIcon({ icon, earned, className }: { icon: keyof typeof map | string; earned: boolean; className?: string }) {
  const I = map[icon as keyof typeof map] ?? LuStar;
  return (
    <span className={cn("relative grid place-items-center rounded-2xl", earned ? "bg-gradient-to-br from-gold-300 via-gold to-gold-700 text-navy shadow-soft" : "bg-muted text-muted-foreground/60", className)}>
      <I className="size-1/2" />
      {earned && <span className="absolute inset-0 rounded-2xl ring-2 ring-white/40 ring-inset" />}
    </span>
  );
}
