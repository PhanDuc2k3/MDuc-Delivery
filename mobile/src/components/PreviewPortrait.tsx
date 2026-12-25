import { Image, View } from 'react-native';

const portraits = require('../../assets/profile/friend-portraits.jpg');
const tiles = 3;

export function PreviewPortrait({ index, size, backgroundColor }: {
  index: number;
  size: number;
  backgroundColor: string;
}) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor }}
    >
      <Image source={portraits} resizeMode="stretch" style={{
        position: 'absolute',
        width: size * tiles,
        height: size * tiles,
        left: -(index % tiles) * size,
        top: -Math.floor(index / tiles) * size,
      }} />
    </View>
  );
}
