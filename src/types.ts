export type MenuCategory = 'All' | 'Appetizers' | 'Main Dishes' | 'Drinks';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  category: MenuCategory;
  image: string;
  spicy?: boolean;
  popular?: boolean;
}

export interface CartItem {
  id: string; // unique identification for cart entries, e.g. menu_id + special notes key
  item: MenuItem;
  quantity: number;
  notes: string;
}

export interface OrderDetails {
  customerName: string;
  tableNumber: string;
  notes: string;
  items: CartItem[];
  total: number;
}
