import { Badge } from "@/components/ui/badge";
import {
  getHorairePeriodeCalendrier,
  horairePeriodeCalendrierLabel,
  type HorairePeriodeCalendrier,
} from "@/lib/horaire-periode-calendrier";

type Props =
  | { periode: HorairePeriodeCalendrier; className?: string }
  | { dateFinIso: string; className?: string };

export function HorairePeriodeBadge(props: Props) {
  const periode =
    "periode" in props ? props.periode : getHorairePeriodeCalendrier(props.dateFinIso);
  const label = horairePeriodeCalendrierLabel(periode);
  return (
    <Badge
      variant={periode === "actif" ? "success" : "secondary"}
      className={props.className}
    >
      {label}
    </Badge>
  );
}
