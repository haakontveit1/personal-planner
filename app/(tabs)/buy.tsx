// Buy tab — wishlist with sale watching.
// Design ref: Screen J from Calendar Sketches v3.

import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getWishlistItems,
  createWishlistItem,
  deleteWishlistItem,
} from '@/lib/data/wishlist';
import type { WishlistItem } from '@/lib/data/models';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

const SALE_COLOR = '#FF9F43'; // amber — same as categoryMeals

export default function BuyScreen() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const load = useCallback(async () => {
    try {
      setItems(await getWishlistItems());
    } catch (err) {
      console.error('[Buy] load error', err);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function handleAdd() {
    if (!newName.trim()) return;
    try {
      await createWishlistItem({ name: newName.trim() });
      setNewName('');
      setAdding(false);
      await load();
    } catch (err) {
      Alert.alert('Error', 'Could not add item.');
    }
  }

  async function handleDelete(id: string) {
    Alert.alert('Remove', 'Remove this item from the list?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await deleteWishlistItem(id);
          await load();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Things to buy</Text>
            <Text style={styles.subtitle}>Saved wishes. An agent watches for price drops.</Text>

            {/* Add input */}
            {adding ? (
              <View style={styles.addBox}>
                <TextInput
                  style={styles.addInput}
                  placeholder="What do you want to buy?"
                  placeholderTextColor={Colors.textMuted}
                  value={newName}
                  onChangeText={setNewName}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={handleAdd}
                />
                <View style={styles.addActions}>
                  <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
                    <Text style={styles.addBtnText}>Add</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { setAdding(false); setNewName(''); }}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.addPrompt}
                onPress={() => setAdding(true)}
                activeOpacity={0.85}
              >
                <Text style={styles.addPromptIcon}>＋</Text>
                <Text style={styles.addPromptText}>Add something you want…</Text>
              </TouchableOpacity>
            )}

            {items.length === 0 && (
              <Text style={styles.emptyNote}>
                Your wishlist is empty. Add items and set a target price — the sale agent checks daily.
              </Text>
            )}
          </>
        }
        ListFooterComponent={
          items.length > 0 ? (
            <View style={styles.agentNote}>
              <Text style={styles.agentNoteText}>
                Sale agent checks daily &amp; pings you on a drop
              </Text>
              <Text style={styles.agentNoteSub}>connect later — sketched for now</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => <WishlistCard item={item} onDelete={handleDelete} />}
      />
    </SafeAreaView>
  );
}

function WishlistCard({
  item,
  onDelete,
}: {
  item: WishlistItem;
  onDelete: (id: string) => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.itemCard, item.onSale && styles.itemCardSale]}
      onLongPress={() => onDelete(item.id)}
      activeOpacity={0.85}
    >
      {item.onSale && (
        <View style={styles.saleBadge}>
          <Text style={styles.saleBadgeText}>ON SALE</Text>
        </View>
      )}
      <View style={styles.itemRow}>
        <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
        {item.isWatching && (
          <View style={styles.watchBadge}>
            <Text style={styles.watchBadgeText}>◉ watching</Text>
          </View>
        )}
      </View>
      {(item.currentPrice != null || item.targetPrice != null) && (
        <View style={styles.priceRow}>
          {item.onSale && item.salePrice != null ? (
            <>
              <Text style={styles.salePrice}>€{item.salePrice}</Text>
              <Text style={styles.oldPrice}>€{item.currentPrice}</Text>
            </>
          ) : (
            item.currentPrice != null && (
              <Text style={styles.currentPrice}>€{item.currentPrice}</Text>
            )
          )}
          {item.targetPrice != null && (
            <Text style={styles.targetPrice}>target €{item.targetPrice}</Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  title: {
    fontSize: Typography.title,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  addPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: SALE_COLOR,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    backgroundColor: Colors.surface,
  },
  addPromptIcon: { fontSize: Typography.lg, color: SALE_COLOR },
  addPromptText: { fontSize: Typography.md, color: Colors.textSecondary },
  addBox: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  addInput: {
    fontSize: Typography.md,
    color: Colors.textPrimary,
  },
  addActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  addBtn: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  addBtnText: { fontSize: Typography.sm, color: '#fff', fontWeight: Typography.semibold },
  cancelText: { fontSize: Typography.sm, color: Colors.textSecondary },
  emptyNote: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.md,
  },
  itemCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  itemCardSale: {
    borderLeftWidth: 6,
    borderLeftColor: SALE_COLOR,
  },
  saleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.danger,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    marginBottom: Spacing.xs,
  },
  saleBadgeText: { fontSize: 10, color: '#fff', fontWeight: Typography.semibold },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  itemName: { flex: 1, fontSize: Typography.md, color: Colors.textPrimary },
  watchBadge: {
    borderWidth: 1,
    borderColor: SALE_COLOR,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  watchBadgeText: { fontSize: 10, color: SALE_COLOR },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  currentPrice: { fontSize: Typography.lg, color: Colors.textPrimary },
  salePrice: { fontSize: Typography.lg, color: Colors.textPrimary },
  oldPrice: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  targetPrice: { fontSize: Typography.xs, color: Colors.textSecondary, marginLeft: 'auto' },
  agentNote: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  agentNoteText: { fontSize: Typography.sm, color: Colors.textSecondary, textAlign: 'center' },
  agentNoteSub: { fontSize: Typography.xs, color: Colors.textMuted, textAlign: 'center', marginTop: 2 },
});
