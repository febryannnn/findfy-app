export type Role = "user" | "admin";
export type ItemType = "lost" | "found";
export type ItemStatus = "open" | "claimed" | "returned";
export type ClaimStatus = "pending" | "approved" | "rejected" | "completed";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  nim: string | null;
  phone: string | null;
  items_count?: number;
};

export type Category = { id: number; name: string; slug: string; icon: string; items_count?: number };

export type Item = {
  id: number;
  type: ItemType;
  status: ItemStatus;
  title: string;
  description: string;
  location: string;
  occurred_on: string;
  image_url: string | null;
  category: Category;
  reporter: { id: number; name: string; email: string | null; phone: string | null };
  secret_detail?: string | null;
  can_manage: boolean;
  is_mine: boolean;
  my_claim: { id: number; status: ClaimStatus; admin_note: string | null } | null;
};

export type Claim = {
  id: number;
  status: ClaimStatus;
  proof: string;
  admin_note: string | null;
  created_at: string;
  item: { id: number; title: string; status: ItemStatus; location: string; secret_detail?: string | null };
  claimant: { id: number; name: string; nim: string | null; email: string; phone: string | null };
};

export type Paginated<T> = { data: T[]; meta: { current_page: number; last_page: number; total: number } };

export type Dashboard = {
  totals: { lost: number; found: number; returned: number; pending_claims: number; my_items: number };
  monthly: { month: string; lost: number; found: number }[];
  categories: Category[];
  recent: Item[];
};
