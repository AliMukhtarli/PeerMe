import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/Feedback';
import { PhotoPickerField } from '@/features/auth/PhotoPickerField';
import { useAuth } from '@/features/auth/AuthProvider';
import { clearPendingAvatar, loadPendingAvatar } from '@/services/pendingAvatarService';
import { completeStudentProfile, resolveAvatarUrl, saveProfileAvatar } from '@/services/profileService';
import { useTheme } from '@/theme';
import { getErrorMessage } from '@/utils/errors';

export default function CompleteProfileScreen() {
  const { user, profile, refreshProfile } = useAuth();
  const { spacing } = useTheme();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState('image/jpeg');
  const [photoChanged, setPhotoChanged] = useState(false);
  const [existingAvatarPath, setExistingAvatarPath] = useState<string | null>(profile?.avatar_path ?? null);
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hydrating, setHydrating] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function hydratePhoto() {
      try {
        if (profile?.avatar_path) {
          const signedUrl = await resolveAvatarUrl(profile);
          if (!mounted) {
            return;
          }

          setExistingAvatarPath(profile.avatar_path);
          setPhotoUri(signedUrl);
          return;
        }

        const pending = await loadPendingAvatar();
        if (!mounted || !pending) {
          return;
        }

        setPhotoUri(pending.uri);
        setPhotoMime(pending.mimeType);

        if (user?.id) {
          const updated = await saveProfileAvatar(user.id, pending.uri, pending.mimeType);
          const signedUrl = await resolveAvatarUrl(updated);
          await clearPendingAvatar();

          if (!mounted) {
            return;
          }

          setExistingAvatarPath(updated.avatar_path);
          setPhotoUri(signedUrl ?? pending.uri);
          await refreshProfile();
        }
      } catch (hydrateError) {
        if (mounted) {
          setError(getErrorMessage(hydrateError, 'Unable to load your profile photo.'));
        }
      } finally {
        if (mounted) {
          setHydrating(false);
        }
      }
    }

    void hydratePhoto();

    return () => {
      mounted = false;
    };
  }, [profile, refreshProfile, user?.id]);

  async function handleSubmit() {
    if (!user?.id) {
      return;
    }

    if (!photoUri && !existingAvatarPath) {
      setError('Add a profile photo to continue.');
      return;
    }

    setLoading(true);
    try {
      await completeStudentProfile({
        userId: user.id,
        avatarUri: photoChanged || !existingAvatarPath ? photoUri ?? undefined : undefined,
        mimeType: photoMime,
        existingAvatarPath,
        bio,
      });
      await clearPendingAvatar();
      await refreshProfile();
      router.replace('/');
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'Unable to save your profile photo.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen title="Finish your profile" subtitle="Peers identify each other by photo on campus">
      {hydrating ? <LoadingState label="Loading your profile photo" /> : null}
      <View style={{ gap: spacing.md }}>
        <PhotoPickerField
          uri={photoUri}
          name={`${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim()}
          onChange={(uri, mimeType) => {
            setPhotoUri(uri);
            setPhotoMime(mimeType);
            setPhotoChanged(true);
          }}
        />
        {existingAvatarPath && !photoChanged ? (
          <AppText variant="caption" tone="secondary">
            Your registration photo is already saved. You can keep it or choose a different one.
          </AppText>
        ) : null}
        <Input label="Short bio" value={bio} onChangeText={setBio} multiline />
        {error ? (
          <AppText variant="caption" tone="danger">
            {error}
          </AppText>
        ) : null}
        <Button label="Save profile" loading={loading} onPress={() => void handleSubmit()} />
      </View>
    </Screen>
  );
}
