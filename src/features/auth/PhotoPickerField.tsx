import * as ImagePicker from 'expo-image-picker';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

type PhotoPickerFieldProps = {
  uri: string | null;
  name: string;
  error?: string;
  onChange: (uri: string, mimeType: string) => void;
};

export function PhotoPickerField({ uri, name, error, onChange }: PhotoPickerFieldProps) {
  const { spacing } = useTheme();
  const { t } = useI18n();

  async function pickPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      onChange(asset.uri, asset.mimeType ?? 'image/jpeg');
    }
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label" tone="secondary">
        {t('profile.photo')}
      </AppText>
      <Pressable onPress={() => void pickPhoto()} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Avatar uri={uri} name={name || t('app.studentFallback')} size={72} />
        <View style={{ flex: 1, gap: spacing.xs }}>
          <AppText>{t('profile.photoHint')}</AppText>
          <Button label={uri ? t('profile.changePhoto') : t('profile.addPhoto')} variant="secondary" onPress={() => void pickPhoto()} />
        </View>
      </Pressable>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
