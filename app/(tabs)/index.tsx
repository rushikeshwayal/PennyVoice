import { StyleSheet, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.brandMark}>
          <View style={styles.brandMarkInner} />
        </View>

        <View style={styles.copy}>
          <View>
            <View style={styles.eyebrow}>
              <View style={styles.eyebrowDot} />
              <Text style={styles.eyebrowText}>YOUR PERSONAL FINANCE COMPANION</Text>
            </View>
            <Text style={styles.title}>PennyVoice</Text>
          </View>

          <Text style={styles.description}>
            A clearer picture of your money starts with one small step.
          </Text>
        </View>

        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>Your story starts here.</Text>
          <Text style={styles.emptyStateDescription}>
            Your expenses will appear here once you add your first one.
          </Text>
        </View>
      </View>

      <Text style={styles.footer}>SIMPLE. PRIVATE. YOURS.</Text>
    </View>
  );
}

import { Text } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8F5',
    paddingHorizontal: 24,
    paddingTop: 72,
    paddingBottom: 28,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 48,
  },
  brandMark: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#174D3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkInner: {
    width: 17,
    height: 17,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
  },
  copy: {
    gap: 18,
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#3D8B68',
  },
  eyebrowText: {
    color: '#557064',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  title: {
    color: '#173D30',
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: -1.8,
  },
  description: {
    maxWidth: 300,
    color: '#64746C',
    fontSize: 17,
    lineHeight: 26,
  },
  emptyState: {
    padding: 22,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8ECE7',
    gap: 8,
  },
  emptyStateTitle: {
    color: '#203D31',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyStateDescription: {
    color: '#7A8880',
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    color: '#98A39C',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.8,
  },
});
