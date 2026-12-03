export type SampleDataTagProps = {
  label?: string;
};

/** Marks fake prices, orders and passes so nobody mistakes them for real Boyne data. */
export function SampleDataTag({ label = "Sample data" }: SampleDataTagProps) {
  return (
    <span className="inline-flex w-fit items-center rounded-badge border border-status-warning-strong bg-status-warning-subtle px-component-sm font-badge text-badge-xs uppercase text-status-warning-strong">
      {label}
    </span>
  );
}
