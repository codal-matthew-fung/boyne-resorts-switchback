/**
 * Sample account data for the POC. Nothing here comes from Axess; it is always labelled
 * "Sample data" on the page.
 */

export type SampleOrder = {
  number: string;
  placedOn: string;
  status: "Completed" | "Upcoming";
  items: string;
  totalCents: number;
};

export type SamplePass = {
  name: string;
  holder: string;
  validThrough: string;
  status: "Active" | "Expired";
};

export const SAMPLE_ORDERS: readonly SampleOrder[] = [
  {
    number: "SAMPLE-1042",
    placedOn: "2026-10-18",
    status: "Completed",
    items: "SkyLift + Ripley's Combo × 2",
    totalCents: 10990,
  },
  {
    number: "SAMPLE-1077",
    placedOn: "2026-11-29",
    status: "Upcoming",
    items: "Gatlinburg New Year's Eve Event × 2",
    totalCents: 11800,
  },
];

export const SAMPLE_PASSES: readonly SamplePass[] = [
  {
    name: "SkyPark Annual Pass",
    holder: "Account holder",
    validThrough: "2027-10-31",
    status: "Active",
  },
];

/** "Jordan Rivers" -> "Jordan". Falls back to the whole value, or "there" when empty. */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "there";
}
