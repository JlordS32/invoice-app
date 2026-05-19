import { useCallback } from "react";
import type { EmailSettings, MailProviderId } from "../types/settings";

type SetEmailSettings = (value: EmailSettings | ((prev: EmailSettings) => EmailSettings)) => void;

const TODAY_ISO = () => new Date().toISOString().slice(0, 10);

const PROVIDER_EMAIL_MAP: Record<MailProviderId, string> = {
  google: "olivia@parkstudio.com.au",
  yahoo: "olivia.park@yahoo.com",
};

const PROVIDER_SCOPES_MAP: Record<MailProviderId, string[]> = {
  google: ["gmail.send", "userinfo.email", "userinfo.profile"],
  yahoo: ["mail-w", "openid"],
};

export function useOAuthActions(setValue: SetEmailSettings) {
  const connect = useCallback(
    (providerId: MailProviderId) =>
      setValue((prev) => ({
        ...prev,
        primaryProvider: providerId,
        connections: {
          ...prev.connections,
          [providerId]: {
            ...prev.connections[providerId],
            connected: true,
            email: PROVIDER_EMAIL_MAP[providerId],
            connectedAt: TODAY_ISO(),
            scopes: PROVIDER_SCOPES_MAP[providerId],
          },
        },
      })),
    [setValue],
  );

  const disconnect = useCallback(
    (providerId: MailProviderId) =>
      setValue((prev) => {
        const nextConnections = {
          ...prev.connections,
          [providerId]: {
            ...prev.connections[providerId],
            connected: false,
            email: "",
            connectedAt: "",
            scopes: [],
          },
        };
        const fallback =
          prev.primaryProvider === providerId
            ? (Object.values(nextConnections).find((c) => c.connected)?.id ?? null)
            : prev.primaryProvider;
        return { ...prev, connections: nextConnections, primaryProvider: fallback };
      }),
    [setValue],
  );

  return { connect, disconnect };
}
