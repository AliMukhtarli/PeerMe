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
import { signUpStudent } from '@/services/authService';
import { savePendingAvatar } from '@/services/pendingAvatarService';
import { completeStudentProfile } from '@/services/profileService';
import { useTheme } from '@/theme';
import { getErrorMessage } from '@/utils/errors';
import { validateEmail, validatePassword, validateProgram, validateRequiredName } from '@/utils/validation';

export default function RegisterScreen() {
  const { spacing } = useTheme();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [program, setProgram] = useState<EducationProgramSlug | ''>('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState('image/jpeg');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    const nextErrors = {
      firstName: validateRequiredName(firstName, 'first name'),
      lastName: validateRequiredName(lastName, 'last name'),
      email: validateEmail(email),
      password: validatePassword(password),
      program: program ? undefined : 'Select your education program.',
      photo: photoUri ? undefined : 'Add a profile photo.',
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
      setErrors({ form: getErrorMessage(error, 'Unable to create your account.') });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFormLayout>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">Join PeerMe</AppText>
        <AppText tone="secondary">Create your Holberton student profile. A photo is required.</AppText>
      </View>
      <Input label="First name" value={firstName} onChangeText={setFirstName} error={errors.firstName} />
      <Input label="Last name" value={lastName} onChangeText={setLastName} error={errors.lastName} />
      <Input
        label="Holberton email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
      />
      <Input label="Password" secureTextEntry value={password} onChangeText={setPassword} error={errors.password} />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="label" tone="secondary">
          Education program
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
            {errors.program}
          </AppText>
        ) : null}
      </View>
      <PhotoPickerField
        uri={photoUri}
        name={`${firstName} ${lastName}`.trim()}
        error={errors.photo}
        onChange={(uri, mimeType) => {
          setPhotoUri(uri);
          setPhotoMime(mimeType);
          void savePendingAvatar(uri, mimeType);
        }}
      />
      {errors.form ? (
        <AppText variant="caption" tone="danger">
          {errors.form}
        </AppText>
      ) : null}
      <Button label="Create account" loading={loading} onPress={() => void handleSubmit()} />
      <Link href="/login">
        <AppText tone="secondary">Already have an account? Sign in</AppText>
      </Link>
    </AuthFormLayout>
  );
}
