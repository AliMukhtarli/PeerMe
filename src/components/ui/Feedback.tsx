import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

export function LoadingState({ label }: { label?: string }) {
  const { t } = useI18n();
  const resolvedLabel = label ?? t('common.loading');
  const { colors, spacing } = useTheme();

  return (
    <View
      style={{
        minHeight: 180,
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        padding: spacing.xl,
      }}>
      <ActivityIndicator color={colors.primary} />
      <AppText tone="secondary">{resolvedLabel}</AppText>
    </View>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  const { spacing } = useTheme();

  return (
    <View style={{ gap: spacing.xs, paddingVertical: spacing.lg }}>
      <AppText variant="heading">{title}</AppText>
      <AppText tone="secondary">{description}</AppText>
    </View>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  const { spacing } = useTheme();
  const { t } = useI18n();
  const resolvedTitle = title ?? t('common.somethingWentWrong');

  return (
    <View style={{ gap: spacing.md, paddingVertical: spacing.lg }}>
      <AppText variant="heading">{resolvedTitle}</AppText>
      <AppText tone="secondary">{description}</AppText>
      {onRetry ? <Button label={t('common.tryAgain')} onPress={onRetry} /> : null}
    </View>
  );
}
