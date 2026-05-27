import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, TextInput, Image,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../src/lib/api';
import { useCartStore } from '../../src/store/cart.store';

export default function MenuScreen() {
  const { tenantSlug } = useLocalSearchParams<{ tenantSlug: string }>();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const addItem = useCartStore((s) => s.addItem);
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  const { data: tenant } = useQuery({
    queryKey: ['tenant', tenantSlug],
    queryFn: () => api.get(`/tenants/slug/${tenantSlug}`).then((r) => r.data),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products-public', tenant?.id],
    queryFn: () => api.get(`/products/public/${tenant.id}`).then((r) => r.data),
    enabled: !!tenant?.id,
  });

  const categories = [...new Set(products.map((p: any) => p.category?.name).filter(Boolean))];

  const filtered = products.filter(
    (p: any) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (!selectedCategory || p.category?.name === selectedCategory),
  );

  const primaryColor = tenant?.branding?.primaryColor ?? '#FF6B35';

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { backgroundColor: primaryColor }]}>
        {tenant?.branding?.logoUrl ? (
          <Image source={{ uri: tenant.branding.logoUrl }} style={styles.logo} />
        ) : (
          <Text style={styles.logoEmoji}>🍔</Text>
        )}
        <Text style={styles.storeName}>{tenant?.name ?? 'Carregando...'}</Text>
        {tenant?.branding?.welcomeMessage ? (
          <Text style={styles.welcome}>{tenant.branding.welcomeMessage}</Text>
        ) : null}
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar no cardápio..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#9ca3af"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
        <TouchableOpacity
          onPress={() => setSelectedCategory(null)}
          style={[styles.categoryChip, !selectedCategory && { backgroundColor: primaryColor }]}
        >
          <Text style={[styles.categoryText, !selectedCategory && { color: '#fff' }]}>Todos</Text>
        </TouchableOpacity>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat as string}
            onPress={() => setSelectedCategory(selectedCategory === cat ? null : cat as string)}
            style={[styles.categoryChip, selectedCategory === cat && { backgroundColor: primaryColor }]}
          >
            <Text style={[styles.categoryText, selectedCategory === cat && { color: '#fff' }]}>{cat as string}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.productList} contentContainerStyle={{ paddingBottom: 100 }}>
        {filtered.map((product: any) => (
          <View key={product.id} style={styles.productCard}>
            {product.imageUrl && (
              <Image source={{ uri: product.imageUrl }} style={styles.productImage} />
            )}
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{product.name}</Text>
              {product.description ? (
                <Text style={styles.productDesc} numberOfLines={2}>{product.description}</Text>
              ) : null}
              <View style={styles.productFooter}>
                <Text style={[styles.productPrice, { color: primaryColor }]}>
                  R$ {Number(product.price).toFixed(2).replace('.', ',')}
                </Text>
                <TouchableOpacity
                  onPress={() => addItem({ id: product.id, name: product.name, price: Number(product.price), imageUrl: product.imageUrl })}
                  style={[styles.addButton, { backgroundColor: primaryColor }]}
                >
                  <Text style={styles.addButtonText}>+ Adicionar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyText}>Nenhum produto encontrado</Text>
          </View>
        )}
      </ScrollView>

      {cartCount > 0 && (
        <View style={[styles.cartBar, { backgroundColor: primaryColor }]}>
          <Text style={styles.cartText}>{cartCount} {cartCount === 1 ? 'item' : 'itens'} no carrinho</Text>
          <Text style={styles.cartAction}>Ver pedido →</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { padding: 24, alignItems: 'center', paddingTop: 40 },
  logo: { width: 72, height: 72, borderRadius: 16, marginBottom: 8 },
  logoEmoji: { fontSize: 48, marginBottom: 8 },
  storeName: { fontSize: 22, fontWeight: '700', color: '#fff' },
  welcome: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  searchContainer: { padding: 16, backgroundColor: '#fff' },
  searchInput: { backgroundColor: '#f3f4f6', borderRadius: 12, padding: 12, fontSize: 14 },
  categories: { backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 8, maxHeight: 52 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f3f4f6', marginRight: 8 },
  categoryText: { fontSize: 13, fontWeight: '500', color: '#374151' },
  productList: { flex: 1, padding: 16 },
  productCard: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 12, overflow: 'hidden', flexDirection: 'row', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  productImage: { width: 100, height: 100 },
  productInfo: { flex: 1, padding: 12 },
  productName: { fontSize: 15, fontWeight: '600', color: '#111827' },
  productDesc: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  productFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  productPrice: { fontSize: 16, fontWeight: '700' },
  addButton: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10 },
  addButtonText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 15, color: '#6b7280', marginTop: 8 },
  cartBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cartText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  cartAction: { color: '#fff', fontSize: 14 },
});
