import { useCallback, useEffect, useState } from "react";

const AUTH_ENDPOINT = "/api/auth";

async function readResponse(response) {
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Le serveur a renvoyé une réponse invalide.");
  }

  if (!response.ok) {
    throw new Error(result.error || "La connexion a échoué.");
  }

  return result;
}

export function useAuthSession() {
  const [status, setStatus] = useState("checking");
  const [error, setError] = useState("");

  const checkSession = useCallback(async () => {
    setStatus("checking");
    setError("");

    try {
      const response = await fetch(AUTH_ENDPOINT, {
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      });
      const result = await readResponse(response);
      setStatus(result.authenticated ? "authenticated" : "unauthenticated");
    } catch (requestError) {
      setStatus("error");
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible de vérifier la connexion.",
      );
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const logIn = useCallback(async (password) => {
    setError("");

    try {
      const response = await fetch(AUTH_ENDPOINT, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });
      await readResponse(response);
      setStatus("authenticated");
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Impossible de se connecter.";
      setError(message);
      throw requestError;
    }
  }, []);

  const logOut = useCallback(async () => {
    setError("");

    try {
      const response = await fetch(AUTH_ENDPOINT, {
        method: "DELETE",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      });
      await readResponse(response);
      setStatus("unauthenticated");
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Impossible de fermer la session.";
      setError(message);
    }
  }, []);

  return {
    status,
    error,
    logIn,
    logOut,
    retry: checkSession,
  };
}
