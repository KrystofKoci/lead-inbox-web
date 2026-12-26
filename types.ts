// A lead as returned by the database. phone is null when it is not filled in.
export type Lead = {
  name: string;
  email: string;
  // Only these three values, the same as the CHECK constraint in the database.
  status: "new" | "contacted" | "lost";
  phone?: string | null;
  id: number;
};
