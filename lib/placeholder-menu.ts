import type { PublicMenu } from "@/lib/types";

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=480&q=80`;

export const placeholderMenu: PublicMenu = {
  bar: {
    id: "placeholder-bar",
    name: "La Casa",
    slug: "carta-principal",
    description: "Cocina de fuego, buenos platos y encuentros que se alargan.",
    logo_path: null,
    cover_path: null,
    cover_url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=2200&q=88",
    primary_color: "#a6422b",
    currency: "ARS",
    is_active: true,
    address: null,
    phone: null,
    instagram_url: null,
  },
  fontStyle: "editorial",
  categories: [
    {
      id: "placeholder-openers",
      name: "Para abrir",
      type: "food",
      description: "Algo rico para empezar.",
      display_order: 0,
      is_active: true,
      products: [
        { id: "placeholder-bravas", category_id: "placeholder-openers", name: "Papas bravas", description: "Papas doradas, alioli de ajo asado y pimentón ahumado.", price: 6800, image_path: null, image_url: photo("photo-1573080496219-bb080dd4f877"), is_available: true, is_featured: true, badge: "Favorito", display_order: 0 },
        { id: "placeholder-bunuelos", category_id: "placeholder-openers", name: "Buñuelos de acelga", description: "Verdes y livianos, con yogur de limón y menta.", price: 5900, image_path: null, image_url: photo("photo-1547592180-85f173990554"), is_available: true, is_featured: false, badge: null, display_order: 1 },
      ],
    },
    {
      id: "placeholder-kitchen",
      name: "De la cocina",
      type: "food",
      description: "Los platos de la casa.",
      display_order: 1,
      is_active: true,
      products: [
        { id: "placeholder-burger", category_id: "placeholder-kitchen", name: "La de la casa", description: "Doble medallón, cheddar, cebolla a la chapa y salsa de la casa, en pan de papa.", price: 12800, image_path: null, image_url: photo("photo-1568901346375-23c9450c58cd"), is_available: true, is_featured: true, badge: "Favorito", display_order: 0 },
        { id: "placeholder-pizza", category_id: "placeholder-kitchen", name: "Pizza de hongos", description: "Masa de fermentación lenta, mozzarella, portobellos y tomillo fresco.", price: 14600, image_path: null, image_url: photo("photo-1571407970349-bc81e7e96d47"), is_available: true, is_featured: false, badge: "Nuevo", display_order: 1 },
      ],
    },
    {
      id: "placeholder-beer",
      name: "Birra tirada",
      type: "drink",
      description: "Bien fría, recién servida.",
      display_order: 0,
      is_active: true,
      products: [
        { id: "placeholder-ipa", category_id: "placeholder-beer", name: "IPA del barrio", description: "Lúpulo cítrico, final seco. 473 ml.", price: 5500, image_path: null, image_url: photo("photo-1535958636474-b021ee887b13"), is_available: true, is_featured: true, badge: null, display_order: 0 },
        { id: "placeholder-lager", category_id: "placeholder-beer", name: "Rubia de la casa", description: "Dorada, fresca y sin vueltas. 473 ml.", price: 4800, image_path: null, image_url: photo("photo-1513558161293-cdaf765edfd47"), is_available: true, is_featured: false, badge: null, display_order: 1 },
      ],
    },
    {
      id: "placeholder-zero",
      name: "Sin alcohol",
      type: "drink",
      description: "Frescas y hechas acá.",
      display_order: 1,
      is_active: true,
      products: [
        { id: "placeholder-lemonade", category_id: "placeholder-zero", name: "Limonada de menta", description: "Limón exprimido, menta fresca y almíbar liviano.", price: 3900, image_path: null, image_url: photo("photo-1513558161293-cdaf765edfd47"), is_available: true, is_featured: false, badge: "De estación", display_order: 0 },
      ],
    },
  ],
};
