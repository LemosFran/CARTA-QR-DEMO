export type MenuType = "food" | "drink";
export type MemberRole = "owner" | "staff";

export type Bar = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_path: string | null;
  cover_path: string | null;
  logo_url?: string | null;
  cover_url?: string | null;
  primary_color: string;
  currency: string;
  is_active: boolean;
  address: string | null;
  phone: string | null;
  instagram_url: string | null;
};

export type Category = {
  id: string;
  name: string;
  type: MenuType;
  description: string | null;
  display_order: number;
  is_active: boolean;
};

export type Product = {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number;
  image_path: string | null;
  image_url?: string | null;
  is_available: boolean;
  is_featured: boolean;
  badge: string | null;
  display_order: number;
};

export type CategoryWithProducts = Category & { products: Product[] };
export type PublicMenu = { bar: Bar; categories: CategoryWithProducts[]; fontStyle: "editorial" | "quiet" };
