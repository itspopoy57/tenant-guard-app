import { View, Text } from 'react-native';
import { colors } from '../theme';

export default function BrandMark({ size = 'md' }) {
  // size presets
  const fontSize = size === 'lg' ? 20 : size === 'sm' ? 14 : 16;
  const gap = size === 'lg' ? 4 : 3;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
      <Text
        style={{
          color: colors.textMain,
          fontWeight: '700',
          fontSize,
          marginRight: gap,
          letterSpacing: -0.3,
        }}
      >
        Tenant
      </Text>
      <Text
        style={{
          color: colors.accent,
          fontWeight: '700',
          fontSize,
          letterSpacing: -0.3,
        }}
      >
        Guard
      </Text>
    </View>
  );
}
