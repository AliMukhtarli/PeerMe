import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { APP_LANGUAGES, useI18n } from '@/i18n';
import { useTheme } from '@/theme';

export function LanguageSelector() {
  const { language, setLanguage, t } = useI18n();
  const { spacing } = useTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="caption" tone="secondary">
        {t('language.label')}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {APP_LANGUAGES.map((code) => (
          <Chip
            key={code}
            label={t(`language.${code}`)}
            selected={language === code}
            onPress={() => setLanguage(code)}
          />
        ))}
      </View>
    </View>
  );
}
