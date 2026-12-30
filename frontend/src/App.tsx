
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
  useMsalAuthentication
} from "@azure/msal-react";
import { Spinner } from "@fluentui/react-components";
import { useAppState } from "./hooks/useAppState";
import { InteractionType } from "@azure/msal-browser";
import { ErrorBoundary } from "./components/core/ErrorBoundary";
import { AgentChat } from "./components/AgentChat";
import { loginRequest } from "./config/authConfig";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./hooks/useAuth";
import type { IAgentMetadata } from "./types/chat";
import "./App.css";

const APP_TITLE =
  "PDC-AI | Southern Region Project Management";

function App() {
  // Handles authentication automatically
  useMsalAuthentication(InteractionType.Redirect, loginRequest);

  const { auth } = useAppState();
  const { getAccessToken } = useAuth();

  const [agentMetadata, setAgentMetadata] =
    useState<IAgentMetadata | null>(null);

  const [isLoadingAgent, setIsLoadingAgent] = useState(true);

  // Set PDC corporate browser title
  useEffect(() => {
    document.title = APP_TITLE;
  }, []);

  // Fetch agent metadata after authentication is complete
  const fetchAgentMetadata = useCallback(async () => {
    if (auth.status !== "authenticated") {
      setIsLoadingAgent(false);
      return;
    }

    setIsLoadingAgent(true);

    try {
      const token = await getAccessToken();

      const apiUrl = import.meta.env.VITE_API_URL || "/api";

      const response = await fetch(`${apiUrl}/agent`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${response.statusText}`
        );
      }

      const data = await response.json();

      setAgentMetadata(data);

      // Preserve PDC corporate browser title
      document.title = APP_TITLE;

    } catch (error) {
      console.error("Error fetching agent metadata:", error);

      // Preserve existing fallback behavior
      setAgentMetadata({
        id: "fallback-agent",
        object: "agent",
        createdAt: Date.now() / 1000,
        name: "Azure AI Agent",
        description:
          "Your intelligent conversational partner powered by Azure AI",
        model: "gpt-4o-mini",
        metadata: {
          logo: "Avatar_Default.svg"
        }
      });

      document.title = APP_TITLE;

    } finally {
      setIsLoadingAgent(false);
    }
  }, [auth.status, getAccessToken]);

  useEffect(() => {
    fetchAgentMetadata();
  }, [fetchAgentMetadata]);

  return (
    <ErrorBoundary>
      {auth.status === "initializing" || isLoadingAgent ? (
        <div
          className="app-container"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100vh",
            flexDirection: "column",
            gap: "1rem"
          }}
        >
          <Spinner size="large" />

          <p style={{ margin: 0 }}>
            {auth.status === "initializing"
              ? "Preparing your session..."
              : "Loading agent..."}
          </p>
        </div>
      ) : (
        <>
          <AuthenticatedTemplate>
            {agentMetadata && (
              <div className="app-container">
                <AgentChat
                  agentId={agentMetadata.id}
                  agentName={agentMetadata.name}
                  agentDescription={
                    agentMetadata.description || undefined
                  }
                  agentLogo={agentMetadata.metadata?.logo}
                  starterPrompts={
                    agentMetadata.starterPrompts || undefined
                  }
                />
              </div>
            )}
          </AuthenticatedTemplate>

          <UnauthenticatedTemplate>
            <div
              className="app-container"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100vh"
              }}
            >
              <p>Signing in...</p>
            </div>
          </UnauthenticatedTemplate>
        </>
      )}
    </ErrorBoundary>
  );
}

export default App;
