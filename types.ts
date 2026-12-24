export type Lead = {
  name: string;
  email: string;
  status: "new" | "contacted" | "lost";
  phone?: string;
};

