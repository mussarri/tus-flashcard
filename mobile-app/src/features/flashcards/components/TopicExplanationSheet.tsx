import React from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TopicExplanation } from '../types';
import ZoomableExplanationImage from './ZoomableExplanationImage';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  explanation: TopicExplanation | null;
  loading: boolean;
  error: string | null;
}

export default function TopicExplanationSheet({ visible, onDismiss, explanation, loading, error }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onDismiss}>
      <View style={[styles.sheet, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.header}>
            <Text style={styles.heading}>Konu anlatımı</Text>
            <Pressable onPress={onDismiss} accessibilityRole="button" accessibilityLabel="Kapat">
              <Text style={styles.close}>✕</Text>
            </Pressable>
          </View>
          {loading ? <ActivityIndicator style={styles.loading} /> : error ? (
            <Text style={styles.error}>{error}</Text>
          ) : explanation ? (
            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.contentInner}
              nestedScrollEnabled
              showsVerticalScrollIndicator
            >
              {explanation.status !== 'APPROVED' && (
                <Text style={styles.draft}>AI taslağı · editör incelemesinde</Text>
              )}
              <Text style={styles.title}>{explanation.title}</Text>
              <Text style={styles.body}>{explanation.content}</Text>
              {explanation.imageAssetId && <ZoomableExplanationImage imageAssetId={explanation.imageAssetId} />}
            </ScrollView>
          ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: 19, fontWeight: '700', color: '#111827' },
  close: { fontSize: 22, color: '#4b5563', padding: 4 },
  loading: { marginTop: 48 },
  error: { color: '#b91c1c', marginTop: 28, fontSize: 15 },
  content: { flex: 1, marginTop: 16 },
  contentInner: { paddingBottom: 32 },
  draft: { color: '#92400e', marginBottom: 12, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 12 },
  body: { fontSize: 16, lineHeight: 25, color: '#374151' },
});
