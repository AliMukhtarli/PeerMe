import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AppearanceSelector } from '@/components/ui/AppearanceSelector';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { useAuth } from '@/features/auth/AuthProvider';
import { useI18n } from '@/i18n';
import { signOut } from '@/services/authService';
import { fetchEducationPrograms, resolveAvatarUrl } from '@/services/profileService';
import type { EducationProgram } from '@/types/database';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';

export function ProfileHome() {
  const { profile, user } = useAuth();
  const { spacing } = useTheme();
  const { t } = useI18n();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [programs, setPrograms] = useState<EducationProgram[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fullName = `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim() || t('app.studentFallback');
  const program = programs.find((item) => item.id === profile?.education_program_id) ?? null;

  useEffect(() => {
    let mounted = true;

    async function loadProfileDetails() {
      try {
        const [nextAvatarUrl, nextPrograms] = await Promise.all([
          resolveAvatarUrl(profile),
          fetchEducationPrograms(),
        ]);

        if (!mounted) {
          return;
        }

        setAvatarUrl(nextAvatarUrl);
        setPrograms(nextPrograms);
      } catch (loadError) {
        if (mounted) {
          setError(localizeError(loadError, t, 'errors.loadProfileDetails'));
        }
      }
    }

    void loadProfileDetails();

    return () => {
      mounted = false;
    };
  }, [profile, t]);

  async function handleSignOut() {
    try {
      await signOut();
      router.replace('/');
    } catch (signOutError) {
      setError(localizeError(signOutError, t, 'common.genericError'));
    }
  }

  return (
    <Screen title={t('profile.title')} subtitle={t('profile.subtitle')}>
      <Card>
        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
          <Avatar uri={avatarUrl} name={fullName} size={72} />
          <View style={{ flex: 1, gap: spacing.xxs }}>
            <AppText variant="heading">{fullName}</AppText>
            <AppText variant="caption" tone="secondary">
              {user?.email}
            </AppText>
            {program ? <Badge label={program.name} tone="primary" /> : null}
          </View>
        </View>
      </Card>
      <Card>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="heading">{t('profile.bio')}</AppText>
          <AppText tone="secondary">{profile?.bio || t('profile.bioPlaceholder')}</AppText>
          <AppText variant="heading">{t('profile.skills')}</AppText>
          <AppText tone="secondary">{profile?.skills?.length ? profile.skills.join(' · ') : t('profile.noSkills')}</AppText>
        </View>
      </Card>
      <Card>
        <View style={{ gap: spacing.md }}>
          <LanguageSelector />
          <AppearanceSelector />
        </View>
      </Card>
      {error ? (
        <AppText tone="danger" variant="caption">
          {error}
        </AppText>
      ) : null}
      <Button label={t('profile.edit')} onPress={() => router.push('/profile/edit')} />
      <Button label={t('common.signOut')} variant="secondary" onPress={() => void handleSignOut()} />
    </Screen>
  );
}
