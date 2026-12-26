import fs from 'fs';
import path from 'path';
import type {ConfigContext, ExpoConfig} from 'expo/config';
import {AndroidConfig, withAndroidManifest, type ConfigPlugin} from 'expo/config-plugins';

/**
 * White-label app config.
 *
 * Har organization ki app isi code se banti hai. Org-specific values
 * `whitelabel/brand.json` se aati hain aur images/Firebase files
 * `assets/brand/` se. Repo me BR (Brain Recoding) ki default values
 * committed hain; CoachUniverse Builder apne workspace me dono ko org ke
 * data se overwrite karke `expo prebuild --clean` chalata hai.
 *
 * brand.json ka shape backend ka `buildBusinessAppConfigJson` banata hai
 * (brainrecoding_backend: src/modules/business-app/business-app-rules.ts).
 * Shape badle to dono jagah `schemaVersion` badhayein.
 */

/**
 * expo-notifications `com.google.firebase.messaging.default_notification_color`
 * ko brand color pe set karta hai, aur @react-native-firebase/messaging ki
 * library manifest me wahi key `@color/white` ke saath hai — release build me
 * manifest merger fail hota hai. App ki value jeete, isliye tools:replace.
 */
const FCM_COLOR_KEY = 'com.google.firebase.messaging.default_notification_color';
const withFcmNotificationColorOverride: ConfigPlugin = (cfg) =>
  withAndroidManifest(cfg, (c) => {
    const manifest = c.modResults.manifest;
    manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults);
    const item = app['meta-data']?.find((m) => m.$['android:name'] === FCM_COLOR_KEY);
    if (item) (item.$ as Record<string, string>)['tools:replace'] = 'android:resource';
    return c;
  });

const ROOT = __dirname;
const BRAND_DIR = './assets/brand';

type Brand = {
