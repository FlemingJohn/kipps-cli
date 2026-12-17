export interface LoginSession {
  email: string;
  organizationName: string;
  accessToken: string;
  apiKeyPresent: boolean;
}

let activeSession: LoginSession = {
  email: "you@repairo.in",
  organizationName: "Repairo",
  accessToken: "mock-dashboard-token",
  apiKeyPresent: true,
};

export function readCurrentSession(): LoginSession {
  return activeSession;
}

export function signInWithEmail(email: string, password: string): LoginSession {
  if (email.trim().length === 0 || password.trim().length === 0) {
    throw new Error("Email and password are required.");
  }

  activeSession = {
    email: email.trim(),
    organizationName: "Repairo",
    accessToken: "mock-dashboard-token",
    apiKeyPresent: true,
  };

  return activeSession;
}

export function signOutSession(): void {
  activeSession = {
    email: "",
    organizationName: "",
    accessToken: "",
    apiKeyPresent: false,
  };
}
