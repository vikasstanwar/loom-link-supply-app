import { Capacitor } from "@capacitor/core";

export const isNativeApp = Capacitor.isNativePlatform();

export const getAuthRedirectUrl = () =>
  isNativeApp ? "loomlink://auth/callback" : window.location.origin;
