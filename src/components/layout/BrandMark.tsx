import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { APP_NAME, APP_TAGLINE } from '@/config/app';
import { useTheme } from '@/theme';

type BrandMarkProps = {
  compact?: boolean;
};

export function BrandMark({ compact = false }: BrandMarkProps) {
  const { colors, radius, spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View
          style={{
            width: compact ? 36 : 48,
            height: compact ? 36 : 48,
            borderRadius: radius.md,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <AppText variant={compact ? 'heading' : 'title'} tone="inverse">
            P
          </AppText>
        </View>
        <View>
          <AppText variant={compact ? 'heading' : 'display'}>{APP_NAME}</AppText>
          {compact ? null : (
            <AppText variant="caption" tone="secondary">
              {APP_TAGLINE}
            </AppText>
          )}
        </View>
      </View>
    </View>
  );
}
