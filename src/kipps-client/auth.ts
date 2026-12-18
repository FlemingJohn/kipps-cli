export interface LoginSession {
  email: string;
  organizationName: string;
  accessToken: string;
  apiKeyPresent: boolean;
}

let activeSession: LoginSession = {
  email: "",
  organizationName: "",
  accessToken: "",
  apiKeyPresent: false,
};

function deriveOrganizationName(email: string): string {
  const atPosition = email.indexOf("@");
  if (atPosition === -1) {
    return "Repairo";
  }
  const domainPart = email.slice(atPosition + 1).trim();
  const firstSegment = (domainPart.split(".")[0] ?? "").trim();
  if (firstSegment.length === 0) {
    return "Repairo";
  }
  const firstLetter = firstSegment.slice(0, 1).toUpperCase();
  return `${firstLetter}${firstSegment.slice(1)}`;
}

export function readCurrentSession(): LoginSession {
  return activeSession;
}

export function isSignedIn(): boolean {
  return activeSession.email.length > 0 && activeSession.accessToken.length > 0;
}

export function requireSignedInSession(): LoginSession {
  if (!isSignedIn()) {
    throw new Error("Not signed in. Run `kipps login` first.");
  }
  return activeSession;
}

export function signInWithEmail(email: string, password: string): LoginSession {
  const cleanEmail = email.trim();
  const cleanPassword = password.trim();
  if (cleanEmail.length === 0 || cleanPassword.length === 0) {
    throw new Error("Email and password are required.");
  }

  activeSession = {
    email: cleanEmail,
    organizationName: deriveOrganizationName(cleanEmail),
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
