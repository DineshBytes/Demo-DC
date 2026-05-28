import { MenuItem } from './types';

export const MENU_ITEMS: MenuItem[] = [
  // --- APPETIZERS ---
  {
    id: 'app-bbq-pork',
    name: 'BBQ Pork',
    price: 16.50,
    description: 'Skewered pork marinated in savory soy sauce, garlic, kalamansi, and proprietary sweet spices, grilled over open coals.',
    category: 'Appetizers',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=400',
    popular: true
  },
  {
    id: 'app-bbq-chicken',
    name: 'BBQ Chicken',
    price: 16.50,
    description: 'Skewered tender chicken marinated in fresh lemongrass, citrus, ginger, and rich sunset-colored annatto oil glaze.',
    category: 'Appetizers',
    image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'app-empanada',
    name: 'Empanada',
    price: 11.50,
    description: 'Flaky baked golden pastry filled with minced lean chicken, sweet peas, diced carrots, and potatoes, served with homemade spicy aioli dipping sauce. (4 pieces)',
    category: 'Appetizers',
    image: 'https://images.unsplash.com/photo-1628102477381-80f4886653ea?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'app-lumpia',
    name: 'Lumpia',
    price: 12.50,
    description: 'Traditional crisp and golden spring rolls filled with seasoned pork or sautéed vegetables, perfectly paired with a sweet chili sauce dip.',
    category: 'Appetizers',
    image: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&q=80&w=400',
    popular: true
  },

  // --- MAIN DISHES ---
  {
    id: 'main-chicken-adobo',
    name: 'Chicken Adobo',
    price: 28.50,
    description: 'The unofficial national dish. Chicken slow-cooked in a master marinade of rich soy sauce, garlic, coconut vinegar, aromatic bay leaves, whole peppercorn, and rich coconut milk.',
    category: 'Main Dishes',
    image: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&q=80&w=400',
    popular: true
  },
  {
    id: 'main-chicken-afritada',
    name: 'Chicken Afritada',
    price: 26.50,
    description: 'Hearty pan-seared chicken stew cooked in a sweet tomato-garlic sauce base with tender potatoes, carrots, garlic, and colorful sweet bell peppers.',
    category: 'Main Dishes',
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'main-pork-giniling',
    name: 'Ginisang Pork Giniling',
    price: 25.50,
    description: 'Premium ground pork sautéed brilliantly with fresh minced onions, garlic, rich tomato broth, cooked potatoes, sweet green peas, bell peppers, and warm spices.',
    category: 'Main Dishes',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'main-lamb-chops',
    name: 'BBQ Lamb Chops',
    price: 29.50,
    description: 'Juicy loin lamb chops marinated in a fragrant, secret blend of Filipino vinegar, garlic, ginger, and grill-charred alongside organic sweet green zucchini.',
    category: 'Main Dishes',
    image: 'https://images.unsplash.com/photo-1514516345957-556ca7d90a29?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'main-adobong-pusit',
    name: 'Adobong Pusit',
    price: 28.50,
    description: 'Sautéed fresh baby tender squid stewed delicately in a classic rich adobo sauce, colored with squid ink, topped with sautéed ripe tomatoes and fried garlic.',
    category: 'Main Dishes',
    image: 'https://images.unsplash.com/photo-1534080391025-a77c48520bf1?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'main-beef-kaldereta',
    name: 'Beef Kaldereta',
    price: 27.50,
    description: 'Rich and slow-cooked tender chuck roast beef stew thickened with peanut spread and liver paté, seasoned brilliantly with tomato paste, bell pepper slices, and cheese.',
    category: 'Main Dishes',
    image: 'https://images.unsplash.com/photo-1547928500-300988185891?auto=format&fit=crop&q=80&w=400'
  },

  // --- DRINKS ---
  {
    id: 'drink-halo-halo',
    name: 'Halo-Halo',
    price: 8.50,
    description: 'Filipino masterpiece. A cooling layers of sweetened white beans, jellies, young coconut, and jackfruit chips, loaded under shaved ice and evaporated milk, crowned with slice of rich Leche Flan and violet Ube Ice Cream.',
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1505394033641-4cf2a690e6b1?auto=format&fit=crop&q=80&w=400',
    popular: true
  },
  {
    id: 'drink-calamansi',
    name: 'Calamansi Juice',
    price: 4.50,
    description: 'Freshly squeezed sweet and sour golden Calamansi lime citrus extract, chilled and sweetened slightly with pure sugarcane nectar.',
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'drink-guybano',
    name: 'Guybano Shake',
    price: 5.50,
    description: 'Fragrant and creamy soursop fruit pulp blended silky smooth with fresh condensed milk, natural sugars, crushed ice, and whipped mousse top.',
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1623065422902-30a2ad299bb4?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'drink-mango',
    name: 'Mango Smoothie',
    price: 4.50,
    description: 'Rich, thick smoothie made with tree-ripened golden sweet Manila mango puree, fresh whole milk, chilled and served in tall frosted glass.',
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&q=80&w=400',
    popular: true
  },
  {
    id: 'drink-pineapple',
    name: 'Pineapple Smoothie',
    price: 4.50,
    description: 'Tangy-sweet fresh cold-press pineapple nectar blended into a creamy frosted tropical crush that cools on hot days.',
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'drink-watermelon',
    name: 'Watermelon Smoothie',
    price: 4.50,
    description: 'Fresh seedless watermelon slices processed with ice and a touch of mint leaf syrup for an exceptionally light and refreshing drink.',
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1571244856037-463dfb3a0e38?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'drink-papaya',
    name: 'Papaya Smoothie',
    price: 4.50,
    description: 'Rich vitamin-filled fresh orange papaya chunks blended with honey, vanilla milk, and light ice for an authentic island refresher.',
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400'
  }
];
