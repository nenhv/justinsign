export interface RegistrationInput {
  email: string;
  displayName: string;
}

export interface VerificationInput extends RegistrationInput {
  password: string;
  code: string;
  nonce: string | undefined;
}

export interface PendingAccount {
  id: string;
  auth_version: string;
}
