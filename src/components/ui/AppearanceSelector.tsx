import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

const APPEARANCE_OPTIONS = ['light', 'dark'] as const;

export function AppearanceSelector() {
  const { preference, scheme, setPreference, spacing } = useTheme();
  const { t } = useI18n();
  const selected = preference === 'system' ? scheme : preference;

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="caption" tone="secondary">
        {t('nav.appearance')}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {APPEARANCE_OPTIONS.map((option) => (
          <Chip
            key={option}
            label={t(`theme.${option}`)}
            selected={selected === option}
            onPress={() => setPreference(option)}
          />
        ))}
      </View>
    </View>
  );
}
