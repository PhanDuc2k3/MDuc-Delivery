import { Image } from 'react-native';

export function BrandMark({ size = 96 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/brand-mark.png')}
      style={{ width: size, height: size }}
      accessible={false}
    />
  );
}
