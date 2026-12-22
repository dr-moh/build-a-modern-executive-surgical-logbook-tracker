import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  type ConsolidationSheet,
  INVOLVEMENT_LEVELS,
  type RoleColumn,
  roleColumnsFromLegend,
} from "./consolidation";

/**
 * The Operation Consolidation Sheet table: Operation (Procedure Group) rows
 * with involvement columns derived from the active role coding, a bold row
 * total, and a bold grand total row. Tally logic lives in
 * `buildConsolidationSheet`; this component only presents it.
 */
export function ConsolidationTable({
  sheet,
  caption,
  roleLegend,
}: {
  sheet: ConsolidationSheet;
  caption: string;
  /** Active institution's role legend; drives the column headers. */
  roleLegend?: string;
}) {
  const columns: RoleColumn[] = roleColumnsFromLegend(roleLegend);

  return (
    <Table className="nums-tabular" data-ocid="consolidation.table">
      <TableHeader>
        <TableRow className="border-border hover:bg-transparent">
          <TableHead className="w-[40%] pl-4 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Operation (Procedure Group)
          </TableHead>
          {columns.map((column) => (
            <TableHead
              key={column.level}
              className="w-[12%] px-2 text-center align-bottom"
            >
              <span className="flex flex-col items-center gap-1">
                <span className="font-mono text-sm font-semibold leading-none text-foreground">
                  {column.code}
                </span>
                <span className="max-w-[7rem] truncate text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {column.label}
                </span>
              </span>
            </TableHead>
          ))}
          <TableHead className="w-[12%] pr-4 text-right text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-primary">
            Total
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sheet.rows.map((row, index) => (
          <TableRow
            key={row.group}
            data-ocid={`consolidation.row.${index + 1}`}
            className="border-border/60 transition-smooth hover:bg-muted/40"
          >
            <TableCell className="pl-4 font-medium text-foreground">
              {row.group}
            </TableCell>
            {INVOLVEMENT_LEVELS.map((level) => (
              <TableCell
                key={level}
                className={cn(
                  "px-2 text-center font-mono",
                  row.counts[level] === 0
                    ? "text-muted-foreground/40"
                    : "text-foreground",
                )}
              >
                {row.counts[level] === 0 ? "·" : formatCount(row.counts[level])}
              </TableCell>
            ))}
            <TableCell className="pr-4 text-right font-mono font-semibold text-foreground">
              {formatCount(row.total)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter className="border-t border-primary/40 bg-primary/5">
        <TableRow className="hover:bg-transparent">
          <TableCell className="pl-4 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-foreground">
            Grand Total
          </TableCell>
          {INVOLVEMENT_LEVELS.map((level) => (
            <TableCell
              key={level}
              className="px-2 text-center font-mono font-semibold text-foreground"
            >
              {formatCount(sheet.columnTotals[level])}
            </TableCell>
          ))}
          <TableCell className="pr-4 text-right font-mono text-base font-bold text-primary">
            {formatCount(sheet.grandTotal)}
          </TableCell>
        </TableRow>
      </TableFooter>
      <caption className="sr-only">{caption}</caption>
    </Table>
  );
}
