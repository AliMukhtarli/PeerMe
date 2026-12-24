import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/config/app';

export type PendingAvatar = {
  uri: string;
  mimeType: string;
};

async function uriToDataUrl(uri: string, mimeType: string): Promise<string> {
  if (uri.startsWith('data:')) {
    return uri;
  }

  const response = await fetch(uri);
  const blob = await response.blob();

  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
        return;
      }

      reject(new Error('Unable to keep the selected profile photo.'));
    };
    reader.onerror = () => reject(new Error('Unable to keep the selected profile photo.'));
    reader.readAsDataURL(blob.type ? blob : new Blob([blob], { type: mimeType }));
  });
}

export async function savePendingAvatar(uri: string, mimeType: string): Promise<PendingAvatar> {
  const dataUrl = await uriToDataUrl(uri, mimeType);
  const pending = { uri: dataUrl, mimeType };
  await AsyncStorage.setItem(STORAGE_KEYS.pendingAvatarUri, JSON.stringify(pending));
  return pending;
}

export async function loadPendingAvatar(): Promise<PendingAvatar | null> {
  const stored = await AsyncStorage.getItem(STORAGE_KEYS.pendingAvatarUri);

  if (!stored) {
    return null;
  }

  try {
    const parsed = JSON.parse(stored) as Partial<PendingAvatar>;
    if (parsed.uri) {
      return {
        uri: parsed.uri,
        mimeType: parsed.mimeType ?? 'image/jpeg',
      };
    }
  } catch {
    return {
      uri: stored,
      mimeType: 'image/jpeg',
    };
  }

  return null;
}

export async function clearPendingAvatar(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.pendingAvatarUri);
}
