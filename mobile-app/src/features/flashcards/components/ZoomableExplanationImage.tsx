import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  imageAssetId: string;
}

export default function ZoomableExplanationImage({ imageAssetId }: Props) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);
  const uri = `${(process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/$/, '')}/api/student/flashcards/visual-assets/${imageAssetId}`;

  const reset = () => {
    scale.value = withTiming(1);
    savedScale.value = 1;
    translateX.value = withTiming(0);
    translateY.value = withTiming(0);
    savedX.value = 0;
    savedY.value = 0;
  };
  const close = () => {
    setOpen(false);
    reset();
  };
  const pinch = Gesture.Pinch()
    .onStart(() => { savedScale.value = scale.value; })
    .onUpdate((event) => { scale.value = Math.min(4, Math.max(1, savedScale.value * event.scale)); })
    .onEnd(() => {
      if (scale.value <= 1) {
        translateX.value = withTiming(0);
        translateY.value = withTiming(0);
        savedX.value = 0;
        savedY.value = 0;
      }
    });
  const pan = Gesture.Pan()
    .minPointers(1)
    .onStart(() => { savedX.value = translateX.value; savedY.value = translateY.value; })
    .onUpdate((event) => {
      if (scale.value > 1) {
        translateX.value = savedX.value + event.translationX;
        translateY.value = savedY.value + event.translationY;
      }
    });
  const doubleTap = Gesture.Tap().numberOfTaps(2).onEnd(() => {
    const zoomed = scale.value > 1;
    scale.value = withTiming(zoomed ? 1 : 2);
    if (zoomed) {
      translateX.value = withTiming(0);
      translateY.value = withTiming(0);
    }
  });
  const gesture = Gesture.Simultaneous(pinch, pan, doubleTap);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }, { scale: scale.value }],
  }));

  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel="Görseli büyüt">
        <Image source={{ uri }} style={styles.preview} contentFit="contain" accessibilityLabel="Konu anlatımı görseli" />
        <Text style={styles.hint}>Büyütmek için dokun</Text>
      </Pressable>
      <Modal visible={open} animationType="fade" onRequestClose={close} statusBarTranslucent>
        <GestureHandlerRootView style={styles.viewer}>
          <View style={styles.stage}>
            <GestureDetector gesture={gesture}>
              <Animated.View style={[styles.zoomSurface, animatedStyle]}>
                <Image source={{ uri }} style={styles.fullImage} contentFit="contain" accessibilityLabel="Büyütülmüş konu anlatımı görseli" />
              </Animated.View>
            </GestureDetector>
          </View>
          <View style={[styles.toolbar, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
            <Text style={styles.instructions}>Yakınlaştırmak için iki parmağını kullan</Text>
            <Pressable onPress={reset} accessibilityRole="button"><Text style={styles.action}>Sıfırla</Text></Pressable>
            <Pressable onPress={close} accessibilityRole="button"><Text style={styles.action}>Kapat</Text></Pressable>
          </View>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  preview: { width: '100%', height: 260, marginTop: 16 },
  hint: { color: '#0f766e', textAlign: 'center', marginTop: 4, fontWeight: '600' },
  viewer: { flex: 1, backgroundColor: '#0f172a' },
  stage: { flex: 1, overflow: 'hidden' },
  zoomSurface: { flex: 1, justifyContent: 'center' },
  fullImage: { width: '100%', height: '100%' },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, backgroundColor: '#0f172a' },
  instructions: { color: '#fff', flex: 1, fontSize: 12 },
  action: { color: '#5eead4', fontWeight: '700', marginLeft: 16 },
});
