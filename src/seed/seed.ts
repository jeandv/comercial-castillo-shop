import bcryptjs from 'bcryptjs';


interface SeedProduct {
  description: string;
  images: string[];
  inStock: number;
  price: number;
  slug: string;
  tags: string[];
  title: string;
  type: string; // Se usará para mapear a la categoría
  attributes: Record<string, string[]>;
}

interface SeedUser {
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'user'
}



// Tipos de ropa removidos para generalización

interface SeedData {
  users: SeedUser[];
  categories: string[];
  products: SeedProduct[];
}




export const initialData: SeedData = {
  users: [
    {
      email: 'jrondon@admin.com',
      name: 'Jean Rondon',
      password: bcryptjs.hashSync('30004187'),
      role: 'admin'
    },
    {
      email: 'carlod@admin.com',
      name: 'Admin',
      password: bcryptjs.hashSync('123456'),
      role: 'admin'
    },
  ],
  categories: [
    'Pack Escolar', 'Cuadernos', 'Colores', 'Cartucheras', 'Pinturas', 'Dibujo Tecnico', 'Quimica'
  ],
  products: []
};