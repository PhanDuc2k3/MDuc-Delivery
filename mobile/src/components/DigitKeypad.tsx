import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const rows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  [null, '0', 'delete'],
] as const;

export function DigitKeypad({ onDigit, onDelete }: { onDigit: (digit: string) => void; onDelete: () => void }) {
  return (
    <View style={styles.keypad}>
      {rows.map((row, index) => (
        <View style={styles.row} key={index}>
          {row.map((key) => key === null ? <View key="spacer" style={styles.key} /> : (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === 'delete' ? 'Xóa chữ số' : key}
              onPress={key === 'delete' ? onDelete : () => onDigit(key)}
              style={({ pressed }) => [styles.key, pressed && styles.pressed]}
            >
              {key === 'delete'
                ? <Ionicons name="backspace-outline" size={24} color="#142621" />
                : <Text style={styles.number}>{key}</Text>}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  keypad: { backgroundColor: '#F3F6F5', borderRadius: 21, padding: 7, gap: 2 },
  row: { flexDirection: 'row', gap: 4 },
  key: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  pressed: { backgroundColor: '#EAF8F4' },
  number: { fontSize: 22, color: '#142621', fontWeight: '600' },
});
