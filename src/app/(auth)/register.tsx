import { Link, router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { EDUCATION_PROGRAMS, type EducationProgramSlug } from '@/config/app';
import { AuthFormLayout } from '@/features/auth/AuthFormLayout';
import { PhotoPickerField } from '@/features/auth/PhotoPickerField';
import { useI18n, type TranslationKey } from '@/i18n';
import { signUpStudent } from '@/services/authService';
import { savePendingAvatar } from '@/services/pendingAvatarService';
import { completeStudentProfile } from '@/services/profileService';
import { useTheme } from '@/theme';
import { localizeError } from '@/utils/errors';
import { formatEmailValidationError, validateEmail, validatePassword, validateProgram, validateRequiredName } from '@/utils/validation';

export default function RegisterScreen() {
  const { spacing } = useTheme();
  const { t } = useI18n();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [program, setProgram] = useState<EducationProgramSlug | ''>('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState('image/jpeg');
  const [errors, setErrors] = useState<Record<string, TranslationKey | string | undefined>>({});
  const [loading, setLoading] = useState(false);

  function translateMaybe(value: TranslationKey | string | undefined): string | undefined {
    if (!value) {
      return undefined;
    }

    return value.includes('.') ? t(value as TranslationKey) : value;
  }

  async function handleSubmit() {
    const nextErrors = {
      firstName: validateRequiredName(firstName, 'firstName'),
      lastName: validateRequiredName(lastName, 'lastName'),
      email: formatEmailValidationError(validateEmail(email), t),
      password: validatePassword(password),
      program: program ? undefined : ('validation.programRequired' as const),
      photo: photoUri ? undefined : ('validation.photoRequired' as const),
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean) || !program || !photoUri || !validateProgram(program)) {
      return;
    }

    setLoading(true);
    try {
      const result = await signUpStudent({
        email,
        password,
        firstName,
        lastName,
        educationProgramSlug: program,
      });

      if (result.session?.user.id) {
        await completeStudentProfile({
          userId: result.session.user.id,
          avatarUri: photoUri,
          mimeType: photoMime,
        });
        router.replace('/');
        return;
      }

      await savePendingAvatar(photoUri, photoMime);
      router.replace({ pathname: '/verify-email', params: { email } });
    } catch (error) {
      setErrors({ form: localizeError(error, t, 'errors.createAccount') });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFormLayout>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('auth.joinTitle')}</AppText>
        <AppText tone="secondary">{t('auth.joinSubtitle')}</AppText>
      </View>
      <Input
        label={t('auth.firstName')}
        value={firstName}
        onChangeText={setFirstName}
        error={translateMaybe(errors.firstName)}
      />
      <Input
        label={t('auth.lastName')}
        value={lastName}
        onChangeText={setLastName}
        error={translateMaybe(errors.lastName)}
      />
      <Input
        label={t('auth.holbertonEmail')}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        error={typeof errors.email === 'string' ? errors.email : undefined}
      />
      <Input
        label={t('auth.password')}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        error={translateMaybe(errors.password)}
      />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="label" tone="secondary">
          {t('auth.educationProgram')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {EDUCATION_PROGRAMS.map((item) => (
            <Chip
              key={item.slug}
              label={item.name}
              selected={program === item.slug}
              onPress={() => setProgram(item.slug)}
            />
          ))}
        </View>
        {errors.program ? (
          <AppText variant="caption" tone="danger">
            {translateMaybe(errors.program)}
          </AppText>
        ) : null}
      </View>
      <PhotoPickerField
        uri={photoUri}
        name={`${firstName} ${lastName}`.trim()}
        error={translateMaybe(errors.photo)}
        onChange={(uri, mimeType) => {
          setPhotoUri(uri);
          setPhotoMime(mimeType);
          void savePendingAvatar(uri, mimeType);
        }}
      />
      {errors.form ? (
        <AppText variant="caption" tone="danger">
          {translateMaybe(errors.form)}
        </AppText>
      ) : null}
      <Button label={t('auth.createAccountButton')} loading={loading} onPress={() => void handleSubmit()} />
      <Link href="/login">
        <AppText tone="secondary">{t('auth.alreadyHaveAccount')}</AppText>
      </Link>
    </AuthFormLayout>
  );
}
