import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, FlatList, ActivityIndicator, Image } from 'react-native';
import { Plus, Clock } from 'lucide-react-native'; // Assumindo lucide-react-native para ícones
import { MotiView } from 'moti'; // Para animações, similar ao Framer Motion

// Placeholder para o serviço de API
// Em um aplicativo real, isso buscaria dados da sua API NestJS
const api = {
  getMenuCategories: async (tenantSlug: string) => {
    // Simula uma chamada de API
    return new Promise<Category[]>(resolve => setTimeout(() => {
      resolve([
        { id: 'cat1', name: 'Hambúrgueres', slug: 'hamburgueres' },
        { id: 'cat2', name: 'Acompanhamentos', slug: 'acompanhamentos' },
        { id: 'cat3', name: 'Bebidas', slug: 'bebidas' },
        { id: 'cat4', name: 'Sobremesas', slug: 'sobremesas' },
      ]);
    }, 500));
  },
  getProductsByCategory: async (tenantSlug: string, categoryId: string) => {
    // Simula uma chamada de API
    return new Promise<Product[]>(resolve => setTimeout(() => {
      const allProducts = [
        { id: 'prod1', name: 'X-Burger Clássico', description: 'Hambúrguer de carne, queijo, alface, tomate e molho especial.', price: 25.90, image: 'https://via.placeholder.com/150/FF5733/FFFFFF?text=X-Burger', categoryId: 'cat1' },
        { id: 'prod2', name: 'X-Salada Duplo', description: 'Dois hambúrgueres, queijo, bacon, alface, tomate e maionese da casa.', price: 35.50, image: 'https://via.placeholder.com/150/33FF57/FFFFFF?text=X-Salada', categoryId: 'cat1' },
        { id: 'prod3', name: 'Batata Frita Média', description: 'Porção de batatas fritas crocantes.', price: 12.00, image: 'https://via.placeholder.com/150/3357FF/FFFFFF?text=Batata', categoryId: 'cat2' },
        { id: 'prod4', name: 'Coca-Cola Lata', description: 'Refrigerante Coca-Cola, 350ml.', price: 7.00, image: 'https://via.placeholder.com/150/FF33F5/FFFFFF?text=Coca', categoryId: 'cat3' },
        { id: 'prod5', name: 'Milkshake de Chocolate', description: 'Milkshake cremoso de chocolate.', price: 18.00, image: 'https://via.placeholder.com/150/F5FF33/FFFFFF?text=Milkshake', categoryId: 'cat4' },
        { id: 'prod6', name: 'Onion Rings', description: 'Anéis de cebola empanados e fritos.', price: 15.00, image: 'https://via.placeholder.com/150/33FFFF/FFFFFF?text=Onion', categoryId: 'cat2' },
      ];
      resolve(allProducts.filter(p => p.categoryId === categoryId));
    }, 700));
  }
};

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: string;
}

// Componente de Card de Produto (adaptado para React Native)
function MenuProductCard({ product }: { product: Product }) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 500 }}
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mb-4 mx-2" // Adicionado margem para espaçamento do grid
    >
      <View className="relative h-32 w-full overflow-hidden">
        <Image
          source={{ uri: product.image || 'https://via.placeholder.com/150' }}
          className="w-full h-full object-cover"
        />
        <View className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold flex-row items-center shadow-sm">
          <Clock size={12} color="orange" />
          <Text className="ml-1 text-orange-500">15-25 min</Text>
        </View>
      </View>

      <View className="p-3 space-y-1">
        <View className="flex-row justify-between items-start">
          <Text className="font-bold text-base leading-tight flex-1 pr-2">{product.name}</Text>
          <Text className="text-primary-500 font-bold text-base">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
          </Text>
        </View>

        <Text className="text-gray-500 text-xs line-clamp-2 leading-relaxed">
          {product.description || "Descrição do produto não disponível."}
        </Text>

        <TouchableOpacity className="w-full mt-2 bg-primary-500 text-white py-2 rounded-xl font-semibold flex-row items-center justify-center gap-2 active:opacity-75">
          <Plus size={18} color="white" />
          <Text className="text-white font-semibold">Adicionar</Text>
        </TouchableOpacity>
      </View>
    </MotiView>
  );
}

export default function MenuScreen({ route }: { route: any }) {
  const { slug } = route.params; // Obtém o slug do tenant dos parâmetros de navegação
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    async function fetchCategories() {
      setLoadingCategories(true);
      const fetchedCategories = await api.getMenuCategories(slug);
      setCategories(fetchedCategories);
      if (fetchedCategories.length > 0) {
        setSelectedCategory(fetchedCategories[0].id); // Seleciona a primeira categoria por padrão
      }
      setLoadingCategories(false);
    }
    fetchCategories();
  }, [slug]);

  useEffect(() => {
    async function fetchProducts() {
      if (selectedCategory) {
        setLoadingProducts(true);
        const fetchedProducts = await api.getProductsByCategory(slug, selectedCategory);
        setProducts(fetchedProducts);
        setLoadingProducts(false);
      } else {
        setProducts([]);
      }
    }
    fetchProducts();
  }, [slug, selectedCategory]);

  return (
    <View className="flex-1 bg-background">
      {/* Cabeçalho (opcional, pode ser parte de um layout global) */}
      <View className="p-4 bg-white shadow-sm border-b border-gray-200">
        <Text className="text-2xl font-bold text-foreground">Cardápio {slug}</Text>
        <Text className="text-muted-foreground">Escolha seus favoritos!</Text>
      </View>

      {/* Categorias como abas horizontais */}
      {loadingCategories ? (
        <ActivityIndicator size="small" color="#0000ff" className="my-4" />
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="py-3 px-2 border-b border-gray-200 bg-white"
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              onPress={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full mx-1 ${
                selectedCategory === category.id ? 'bg-primary-500' : 'bg-gray-100'
              }`}
            >
              <Text
                className={`font-semibold ${
                  selectedCategory === category.id ? 'text-white' : 'text-gray-700'
                }`}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Grid de Produtos */}
      {loadingProducts ? (
        <ActivityIndicator size="large" color="#0000ff" className="flex-1 justify-center" />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2} // Duas colunas para um layout de grid
          renderItem={({ item }) => <MenuProductCard product={item} />}
          contentContainerStyle={{ paddingHorizontal: 8, paddingVertical: 16 }} // Ajusta o padding para o grid
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center p-8">
              <Text className="text-lg text-muted-foreground">Nenhum produto encontrado nesta categoria.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}