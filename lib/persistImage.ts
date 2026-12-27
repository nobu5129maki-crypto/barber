import * as FileSystem from 'expo-file-system/legacy';

/** カメラ・アルバムの一時 URI をアプリ内にコピー（再起動後も表示できるようにする） */
export async function persistImageUri(uri: string): Promise<string> {
  const ext = uri.toLowerCase().includes('.png') ? 'png' : 'jpg';
  const dest = `${FileSystem.documentDirectory}hair_${Date.now()}.${ext}`;
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}

export async function deleteLocalImageIfExists(uri?: string): Promise<void> {
  if (!uri || !uri.startsWith('file://')) return;
  const dir = FileSystem.documentDirectory;
  if (!dir || !uri.startsWith(dir)) return;
  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists) await FileSystem.deleteAsync(uri, { idempotent: true });
}