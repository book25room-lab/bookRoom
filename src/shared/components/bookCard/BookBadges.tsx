import { Badge } from "@shared/ui/badge";
import { cn } from "@shared/utils";

export type BadgeType = "Бестселлер" | "Новинка" | "Акція" | "Ексклюзив";

export type BookBadgesProps = {
  badges?: BadgeType[];
  oldPrice?: number;
  className?: string;
};

const badgeStyles: Record<BadgeType, string> = {
  Бестселлер: "bg-orange-500 hover:bg-orange-500",
  Новинка: "bg-blue-500 hover:bg-blue-500",
  Акція: "bg-red-500 hover:bg-red-500",
  Ексклюзив: "bg-purple-500 hover:bg-purple-500",
};

export function BookBadges({
  badges = [],
  oldPrice,
  className,
}: BookBadgesProps) {
  const hasDiscount = !!oldPrice;

  const finalBadges: BadgeType[] = hasDiscount
    ? Array.from(new Set<BadgeType>([...badges, "Акція"]))
    : badges;

  if (!finalBadges.length) return null;

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {finalBadges.map((badge) => (
        <Badge
          key={badge}
          className={`w-fit rounded-full px-3 py-1 text-[11px] font-semibold text-white ${badgeStyles[badge]}`}
        >
          {badge}
        </Badge>
      ))}
    </div>
  );
}
