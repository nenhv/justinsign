# API map — Slice S01 HTTP candidate

**Spec-derived; not source-code generated and not runtime evidence.** All current contracts are candidates pending applicable gates; roadmapped features have no frozen future physical contract.

See [OpenAPI](../system/openapi.yaml) and [operation registry](../system/operation-registry.json) for exact models, security and side effects. Asterisk = required DTO field.

| Operation | HTTP | Actor / permission | Request fields | Response fields | Feature(s) |
| --- | --- | --- | --- | --- | --- |
| registerAccount | POST /auth/register | Visitor / public.register | email *, displayName * | status *, next * | F01-01 |
| resendEmailVerification | POST /auth/verification/resend | Visitor / public.verifyEmail | email * | status * | F01-01 |
| verifyEmailProof | POST /auth/verification/complete | Pending account / public.verifyEmail | email *, code *, password *, displayName * | status *, next * | F01-01, F03-01 |
| loginPassword | POST /auth/login | Visitor / public.login | email *, password * | sessionId *, user *, authenticationLevel *, expiresAt * / challengeId *, expiresAt *, status * | F01-02, F01-04 |
| verifyLoginMfa | POST /auth/mfa/challenges/{challengeId}/verify | Password-proven visitor / public.completeMfa | code * | sessionId *, user *, authenticationLevel *, expiresAt * | F01-02 |
| beginMfaEnrollment | POST /auth/mfa/enrollment | Account self / self.mfa.enroll | currentPassword * | factorId *, provisioningUri *, expiresAt * | F01-02 |
| confirmMfaEnrollment | POST /auth/mfa/enrollment/{factorId}/confirm | Account self / self.mfa.enroll | code * | sessionId *, user *, authenticationLevel *, expiresAt * | F01-02 |
| getAccountSessions | GET /auth/sessions | Account self / self.session.read | — | items *, nextCursor *, currentSession *, user *, mfaEnrolled * | F01-02, F01-04 |
| revokeAccountSession | DELETE /auth/sessions/{sessionId} | Account self / self.session.revoke | — | status * | F01-04 |
| logout | POST /auth/logout | Account self / self.session.revoke | all * | status * | F01-04 |

Internal email worker commands are in-process only; see [IAM account delivery](../system/iam-account-delivery.md).
