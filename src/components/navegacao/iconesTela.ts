import {
    ArrowDownRight,
    ArrowUpRight,
    Calendar,
    ChartNoAxesColumn,
    House,
    Settings,
    type LucideIcon,
} from "lucide-react";
import type { IconeTela } from "@/lib/utils/telas";

export const ICONES_TELA: Record<IconeTela, LucideIcon> = {
    inicio: House,
    receita: ArrowUpRight,
    despesa: ArrowDownRight,
    relatorio: ChartNoAxesColumn,
    calendario: Calendar,
    configuracao: Settings,
};
