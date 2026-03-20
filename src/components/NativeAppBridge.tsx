import { useEffect } from "react";
import { App as CapacitorApp, type URLOpenListenerEvent } from "@capacitor/app";
import type { EmailOtpType } from "@supabase/supabase-js";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { isNativeApp } from "@/lib/native";

const supportedOtpTypes: EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

const isSupportedOtpType = (value: string | null): value is EmailOtpType =>
  value !== null && supportedOtpTypes.includes(value as EmailOtpType);

const extractAuthPayload = (url: string) => {
  const parsed = new URL(url);
  const hash = parsed.hash.startsWith("#") ? parsed.hash.slice(1) : parsed.hash;
  const hashParams = new URLSearchParams(hash);

  return {
    accessToken: hashParams.get("access_token") ?? parsed.searchParams.get("access_token"),
    refreshToken: hashParams.get("refresh_token") ?? parsed.searchParams.get("refresh_token"),
    code: parsed.searchParams.get("code"),
    tokenHash: parsed.searchParams.get("token_hash"),
    type: parsed.searchParams.get("type"),
  };
};

const NativeAppBridge = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!isNativeApp) return;

    const completeAuth = async (event: URLOpenListenerEvent | { url: string } | null) => {
      if (!event?.url?.startsWith("loomlink://")) return;

      const { accessToken, refreshToken, code, tokenHash, type } = extractAuthPayload(event.url);

      try {
        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) throw error;
          navigate("/role-select", { replace: true });
          return;
        }

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          navigate("/role-select", { replace: true });
          return;
        }

        if (tokenHash && isSupportedOtpType(type)) {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type,
          });

          if (error) throw error;
          navigate("/role-select", { replace: true });
        }
      } catch (error) {
        toast({
          title: "Authentication could not be completed",
          description: error instanceof Error ? error.message : "Please try signing in again.",
          variant: "destructive",
        });
        navigate("/auth", { replace: true });
      }
    };

    let isMounted = true;

    void CapacitorApp.getLaunchUrl().then((launch) => {
      if (isMounted) {
        void completeAuth(launch);
      }
    });

    const listener = CapacitorApp.addListener("appUrlOpen", (event) => {
      void completeAuth(event);
    });

    return () => {
      isMounted = false;
      void listener.then((handle) => handle.remove());
    };
  }, [navigate, toast]);

  return null;
};

export default NativeAppBridge;
