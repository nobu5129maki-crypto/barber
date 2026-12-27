# 散髪サポート（barber）

40〜60代向けの定期散髪リマインダーアプリ（Expo / React Native）。

## 開発

```bash
npm install
npm start
```

Expo Go または `npm run android` / `npm run ios` で起動。

## アイコン

元画像 `assets/barber-app-icon-source.jpg` から PNG を生成:

```bash
npm run icons
```

## スマホへインストール（Android APK）

1. [Expo EAS](https://expo.dev) にログイン済みであること
2. `npx eas init`（初回のみ）
3. `npm run build:apk` でクラウドビルド
4. 完成した APK を `www/downloads/barber-preview.apk` に保存
5. `npm run deploy:xserver` で配布ページを更新

インストール案内: https://xs519923.xsrv.jp/barber/

## デプロイ

変更後は GitHub へ push し、続けて:

```bash
npm run deploy:xserver
```

## 画面構成

| パス | 役割 |
|------|------|
| `(tabs)/index` | ホーム |
| `(tabs)/history` | 履歴一覧 |
| `(tabs)/settings` | 設定・通知 |
| `record` | 散髪記録（スタック） |
| `compare` | 写真比較（スタック） |

## ディレクトリ

- `app/` … Expo Router 画面
- `components/ui/` … 共通 UI（大きめ文字・押しやすいボタン）
- `constants/theme.ts` … カラー・タイポ・タップサイズ
- `contexts/` … アプリ状態（のちに AsyncStorage へ永続化）
- `lib/` … 日付計算など
- `types/` … 型定義
