import { PublicClientApplication, type AccountInfo } from '@azure/msal-browser';

let msalInstance: PublicClientApplication | null = null;

function getRequiredClientId(): string {
  const clientId = import.meta.env.VITE_AZURE_CLIENT_ID;
  if (!clientId) {
    throw new Error('Missing VITE_AZURE_CLIENT_ID (add it to `frontend/.env`)');
  }
  return clientId;
}

export function getMsal(): PublicClientApplication {
  if (msalInstance) return msalInstance;

  const authority =
    import.meta.env.VITE_AZURE_AUTHORITY || 'https://login.microsoftonline.com/organizations';

  msalInstance = new PublicClientApplication({
    auth: {
      clientId: getRequiredClientId(),
      authority,
      redirectUri: window.location.origin,
    },
    cache: {
      cacheLocation: 'localStorage',
    },
  });

  return msalInstance;
}

export const POWERBI_DELEGATED_SCOPES = [
  'https://analysis.windows.net/powerbi/api/Report.Read.All',
  'https://analysis.windows.net/powerbi/api/Dataset.Read.All',
  'https://analysis.windows.net/powerbi/api/Workspace.Read.All',
];

export async function signIn(): Promise<AccountInfo> {
  const msal = getMsal();
  const result = await msal.loginPopup({
    scopes: POWERBI_DELEGATED_SCOPES,
    prompt: 'select_account',
  });
  return result.account;
}

export async function signOut(account: AccountInfo): Promise<void> {
  const msal = getMsal();
  await msal.logoutPopup({ account });
}

export async function getSignedInAccount(): Promise<AccountInfo | null> {
  const msal = getMsal();
  await msal.initialize();
  const accounts = msal.getAllAccounts();
  return accounts[0] ?? null;
}

export async function acquirePowerBIAccessToken(account: AccountInfo): Promise<string> {
  const msal = getMsal();
  await msal.initialize();
  const result = await msal.acquireTokenSilent({
    account,
    scopes: POWERBI_DELEGATED_SCOPES,
  });
  return result.accessToken;
}

