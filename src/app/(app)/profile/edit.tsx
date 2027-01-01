import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { PhotoPickerField } from '@/features/auth/PhotoPickerField';
import { useAuth } from '@/features/auth/AuthProvider';
import { useI18n } from '@/i18n';
import { completeStudentProfile, fetchEducationPrograms, saveProfileEdits } from '@/services/profileService';
import type { EducationProgram } from '@/types/database';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { validateRequiredName } from '@/utils/validation';

export default function EditProfileScreen() {
  const { user, profile, refreshProfile } = useAuth();
  const { spacing } = useTheme();
  const { t } = useI18n();
  const [firstName, setFirstName] = useState(profile?.first_name ?? '');
  const [lastName, setLastName] = useState(profile?.last_name ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [skills, setSkills] = useState(profile?.skills.join(', ') ?? '');
  const [programId, setProgramId] = useState(profile?.education_program_id ?? '');
  const [programs, setPrograms] = useState<EducationProgram[]>([]);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState('image/jpeg');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void fetchEducationPrograms()
      .then(setPrograms)
      .catch((programError: unknown) => {
        setError(localizeError(programError, t, 'errors.loadPrograms'));
      });
  }, [t]);

  async function handleSave() {
    if (!user?.id) {
      return;
    }

    const firstNameError = validateRequiredName(firstName, 'firstName');
    const lastNameError = validateRequiredName(lastName, 'lastName');
    if (firstNameError || lastNameError) {
      setError(t(firstNameError ?? lastNameError ?? 'common.genericError'));
      return;
    }

    setLoading(true);
    try {
      const parsedSkills = skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean);

      await saveProfileEdits(user.id, {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        bio: bio.trim() || null,
        skills: parsedSkills,
        education_program_id: programId || profile?.education_program_id,
      });

      if (photoUri) {
        await completeStudentProfile({
          userId: user.id,
          avatarUri: photoUri,
          mimeType: photoMime,
          bio: bio.trim(),
          skills: parsedSkills,
        });
      }

      await refreshProfile();
      router.back();
    } catch (saveError) {
      setError(localizeError(saveError, t, 'errors.updateProfile'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen title={t('profile.editTitle')} subtitle={t('profile.editSubtitle')}>
      <View style={{ gap: spacing.md }}>
        <PhotoPickerField
          uri={photoUri}
          name={`${firstName} ${lastName}`.trim()}
          onChange={(uri, mimeType) => {
            setPhotoUri(uri);
            setPhotoMime(mimeType);
          }}
        />
        <Input label={t('auth.firstName')} value={firstName} onChangeText={setFirstName} />
        <Input label={t('auth.lastName')} value={lastName} onChangeText={setLastName} />
        <Input label={t('profile.shortBio')} value={bio} onChangeText={setBio} multiline />
        <Input label={t('profile.skills')} value={skills} onChangeText={setSkills} placeholder={t('profile.skillsPlaceholder')} />
        <AppText variant="label" tone="secondary">
          {t('auth.educationProgram')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {programs.map((item) => (
            <Chip
              key={item.id}
              label={item.name}
              selected={programId === item.id}
              onPress={() => setProgramId(item.id)}
            />
          ))}
        </View>
        {error ? (
          <AppText variant="caption" tone="danger">
            {error}
          </AppText>
        ) : null}
        <Button label={t('profile.saveChanges')} loading={loading} onPress={() => void handleSave()} />
      </View>
    </Screen>
  );
}
