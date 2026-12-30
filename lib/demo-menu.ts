import type { PublicMenu } from "@/lib/types";

const photo = (id: string, width = 720) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

export const demoMenu: PublicMenu = {
  fontStyle: "editorial",
  bar: {
    id: "preview", name: "Casa Brava", slug: "casa-brava", description: "Cocina de fuego, pan de la casa y buenos encuentros.",
    logo_path: null, cover_path: null, primary_color: "#a6422b", currency: "ARS", is_active: true,
    address: "Achával Rodríguez 244 · Güemes", phone: null, instagram_url: "https://instagram.com/",
  },
  categories: [
    { id: "entradas", name: "Para abrir", type: "food", description: "Para compartir, si querés.", display_order: 0, is_active: true, products: [
      { id: "brava-papas", category_id: "entradas", name: "Papas bravas", description: "Papas doradas, alioli de ajo asado y pimentón ahumado.", price: 6800, image_path: null, image_url: photo("photo-1573080496219-bb080dd4f877", 480), is_available: true, is_featured: true, badge: "Favorito", display_order: 0 },
      { id: "buñuelos", category_id: "entradas", name: "Buñuelos de acelga", description: "Verdes, livianos. Con yogur de limón y menta.", price: 5900, image_path: null, image_url: photo("photo-1547592180-85f173990554", 480), is_available: true, is_featured: false, badge: null, display_order: 1 },
    ] },
    { id: "principales", name: "De la cocina", type: "food", description: "Hecho acá, todos los días.", display_order: 1, is_active: true, products: [
      { id: "hamburguesa-brava", category_id: "principales", name: "La Brava", description: "Doble medallón, cheddar, cebolla a la chapa y salsa de la casa, en pan de papa.", price: 12800, image_path: null, image_url: photo("photo-1568901346375-23c9450c58cd", 480), is_available: true, is_featured: true, badge: "Favorito", display_order: 0 },
      { id: "pizza-hongos", category_id: "principales", name: "Pizza de hongos", description: "Masa de fermentación lenta, mozzarella, portobellos y tomillo fresco.", price: 14600, image_path: null, image_url: photo("photo-1571407970349-bc81e7e96d47", 480), is_available: true, is_featured: false, badge: "Nuevo", display_order: 1 },
    ] },
    { id: "cervezas", name: "Birra tirada", type: "drink", description: "Lúpulo local, tanque frío.", display_order: 0, is_active: true, products: [
      { id: "ipa", category_id: "cervezas", name: "IPA del barrio", description: "Lúpulo cítrico, final seco. 473 ml.", price: 5500, image_path: null, image_url: photo("photo-1535958636474-b021ee887b13", 480), is_available: true, is_featured: true, badge: null, display_order: 0 },
      { id: "lager", category_id: "cervezas", name: "Rubia de la casa", description: "Dorada, fresca y sin vueltas. 473 ml.", price: 4800, image_path: null, image_url: photo("photo-1513558161293-cdaf765edfd47", 480), is_available: true, is_featured: false, badge: null, display_order: 1 },
    ] },
    { id: "sin-alcohol", name: "Sin alcohol", type: "drink", description: "Algo fresco para bajar un cambio.", display_order: 1, is_active: true, products: [
      { id: "limonada", category_id: "sin-alcohol", name: "Limonada de menta", description: "Limón exprimido, menta de la huerta y almíbar liviano.", price: 3900, image_path: null, image_url: photo("photo-1513558161293-cdaf765edfd47", 480), is_available: true, is_featured: false, badge: "De estación", display_order: 0 },
    ] },
  ],
};
