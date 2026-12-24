import { useEffect, useState } from "react";

const CONSENT_STORAGE_KEY = "lucky-jet-consent-v1";

export function useConsentGate() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let savedConsent;
    try {
      savedConsent = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    } catch (error) {
      console.error("Impossible de restaurer l’accord d’utilisation.", error);
    }

    setStatus(savedConsent === "accepted" ? "accepted" : "pending");
  }, []);

  useEffect(() => {
    if (status !== "accepted") return;

    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, "accepted");
    } catch (error) {
      console.error("Impossible d’enregistrer l’accord d’utilisation.", error);
    }
  }, [status]);

  return {
    isReady: status !== "checking",
    hasAccepted: status === "accepted",
    accept: () => setStatus("accepted"),
  };
}
