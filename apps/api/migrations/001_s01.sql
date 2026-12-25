CREATE SCHEMA iam;
CREATE SCHEMA ops;

CREATE TABLE iam.users (
  id uuid PRIMARY KEY,
  email_display text NOT NULL,
  email_normalized text COLLATE "C" NOT NULL,
  display_name text NOT NULL,
  status text NOT NULL,
  email_verified_at timestamptz,
  auth_version bigint NOT NULL DEFAULT 1,
  disabled_at timestamptz,
  disabled_reason_code text,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (email_normalized),
  CHECK (status IN ('PENDING_EMAIL','ACTIVE','DISABLED') AND auth_version >= 1 AND (status <> 'ACTIVE' OR email_verified_at IS NOT NULL) AND (status <> 'PENDING_EMAIL' OR email_verified_at IS NULL) AND ((status = 'DISABLED') = (disabled_at IS NOT NULL)))
);

CREATE TABLE iam.auth_challenges (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES iam.users (id),
  purpose text NOT NULL,
  target_email_normalized text,
  verifier_hmac char(64),
  state text NOT NULL,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  attempt_count integer NOT NULL DEFAULT 0,
  attempt_limit integer NOT NULL,
  nonce_hash char(64),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  auth_version_at_issue bigint NOT NULL,
  otp_derivation_key_version text,
  verifier_key_version text,
  UNIQUE (user_id,id),
  CHECK (purpose IN ('EMAIL_VERIFY','LOGIN_MFA') AND state IN ('ISSUED','CONSUMED','REVOKED','EXPIRED') AND attempt_limit > 0 AND attempt_count BETWEEN 0 AND attempt_limit AND expires_at > created_at AND auth_version_at_issue >= 1 AND ((state = 'CONSUMED') = (consumed_at IS NOT NULL))),
  CHECK (state <> 'ISSUED' OR (attempt_count < attempt_limit AND nonce_hash IS NOT NULL AND ((purpose = 'EMAIL_VERIFY' AND target_email_normalized IS NOT NULL AND verifier_hmac IS NOT NULL AND otp_derivation_key_version IS NOT NULL AND verifier_key_version IS NOT NULL) OR (purpose = 'LOGIN_MFA' AND target_email_normalized IS NULL AND verifier_hmac IS NULL AND otp_derivation_key_version IS NULL AND verifier_key_version IS NULL))))
);

CREATE TABLE iam.password_credentials (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES iam.users (id),
  password_hash text NOT NULL,
  algorithm text NOT NULL,
  changed_at timestamptz NOT NULL,
  credential_version bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  failed_attempt_count integer NOT NULL DEFAULT 0,
  failure_window_started_at timestamptz,
  blocked_until timestamptz,
  UNIQUE (user_id),
  CHECK (failed_attempt_count >= 0 AND credential_version >= 1 AND algorithm = 'argon2id')
);

CREATE TABLE iam.sessions (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES iam.users (id),
  token_hash char(64) NOT NULL,
  auth_version bigint NOT NULL,
  authentication_level text NOT NULL,
  authenticated_at timestamptz NOT NULL,
  mfa_at timestamptz,
  expires_at timestamptz NOT NULL,
  idle_expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  device_label text,
  last_seen_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (token_hash),
  UNIQUE (user_id,id),
  CHECK (auth_version >= 1 AND authentication_level IN ('PASSWORD','MFA') AND ((mfa_at IS NULL) = (authentication_level = 'PASSWORD')) AND expires_at >= authenticated_at AND idle_expires_at <= expires_at)
);

CREATE TABLE iam.workspaces (
  id uuid PRIMARY KEY,
  kind text NOT NULL,
  personal_owner_user_id uuid REFERENCES iam.users (id),
  display_name text NOT NULL,
  slug text,
  state text NOT NULL,
  policy_revision bigint NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (kind IN ('PERSONAL','ORGANIZATION') AND ((kind = 'PERSONAL') = (personal_owner_user_id IS NOT NULL)) AND state IN ('ACTIVE','SUSPENDED','ARCHIVED') AND policy_revision >= 1)
);

CREATE TABLE iam.memberships (
  id uuid PRIMARY KEY,
  workspace_id uuid NOT NULL REFERENCES iam.workspaces (id),
  user_id uuid NOT NULL REFERENCES iam.users (id),
  role text NOT NULL,
  state text NOT NULL,
  revision bigint NOT NULL DEFAULT 1,
  activated_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (workspace_id,id),
  UNIQUE (workspace_id,user_id),
  CHECK (role IN ('OWNER','ORG_ADMIN','MEMBER','VIEWER') AND state IN ('ACTIVE','SUSPENDED','REVOKED') AND revision >= 1)
);

CREATE TABLE iam.mfa_credentials (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES iam.users (id),
  kind text NOT NULL,
  vault_secret_ref text NOT NULL,
  verified_at timestamptz,
  state text NOT NULL,
  last_accepted_counter bigint,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  enrollment_session_id uuid,
  enrollment_expires_at timestamptz,
  failed_attempt_count integer NOT NULL DEFAULT 0,
  UNIQUE (user_id,id),
  FOREIGN KEY (user_id,enrollment_session_id) REFERENCES iam.sessions (user_id,id),
  CHECK (kind = 'TOTP' AND state IN ('PENDING','ACTIVE','REVOKED') AND failed_attempt_count >= 0 AND (last_accepted_counter IS NULL OR last_accepted_counter >= 0) AND ((state = 'REVOKED') = (revoked_at IS NOT NULL))),
  CHECK (state <> 'ACTIVE' OR (verified_at IS NOT NULL AND last_accepted_counter IS NOT NULL)),
  CHECK (state <> 'PENDING' OR (verified_at IS NULL AND last_accepted_counter IS NULL AND enrollment_session_id IS NOT NULL AND enrollment_expires_at IS NOT NULL))
);

CREATE TABLE ops.audit_events (
  id uuid PRIMARY KEY,
  workspace_id uuid REFERENCES iam.workspaces (id),
  actor_user_id uuid REFERENCES iam.users (id),
  actor_kind text NOT NULL,
  actor_role text NOT NULL,
  service_principal_ref text,
  correlation_id uuid NOT NULL,
  event_type text NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid,
  resource_version_ref text,
  outcome text NOT NULL,
  occurred_at timestamptz NOT NULL,
  reason_code text,
  safe_metadata jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  scope_kind text NOT NULL,
  scope_ref text NOT NULL,
  account_user_id uuid REFERENCES iam.users (id),
  UNIQUE (workspace_id,id),
  CHECK (workspace_id IS NULL AND ((scope_kind = 'ACCOUNT' AND account_user_id IS NOT NULL AND scope_ref = concat('account:',account_user_id)) OR (scope_kind = 'SYSTEM' AND account_user_id IS NULL AND scope_ref = 'system'))),
  CHECK (outcome IN ('REQUESTED','SUCCESS','DENIED','FAILED','PENDING','UNKNOWN')),
  CHECK ((scope_kind = 'ACCOUNT' AND service_principal_ref IS NULL AND ((actor_kind = 'VISITOR' AND actor_role = 'ANONYMOUS' AND actor_user_id IS NULL) OR (actor_kind = 'PREAUTH' AND actor_role = 'PREAUTH' AND actor_user_id IS NULL) OR (actor_kind = 'ACCOUNT' AND actor_role = 'SELF' AND actor_user_id IS NOT NULL AND actor_user_id = account_user_id))) OR (actor_kind = 'SERVICE' AND actor_role = 'SERVICE' AND actor_user_id IS NULL AND service_principal_ref IS NOT NULL AND service_principal_ref IN ('iam.core','notifications.email')))
);

CREATE TABLE ops.delivery_intents (
  id uuid PRIMARY KEY,
  workspace_id uuid REFERENCES iam.workspaces (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  recipient_user_id uuid,
  target_scope_key text NOT NULL,
  channel text NOT NULL,
  template_key text NOT NULL,
  state text NOT NULL,
  logical_key text NOT NULL,
  next_attempt_at timestamptz,
  attempt_count integer NOT NULL DEFAULT 0,
  last_error_code text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  scope_kind text NOT NULL,
  scope_ref text NOT NULL,
  account_user_id uuid,
  auth_challenge_id uuid,
  state_version bigint NOT NULL DEFAULT 1,
  UNIQUE (scope_kind,scope_ref,id),
  UNIQUE (auth_challenge_id),
  FOREIGN KEY (account_user_id,auth_challenge_id) REFERENCES iam.auth_challenges (user_id,id),
  CHECK (scope_kind = 'ACCOUNT' AND workspace_id IS NULL AND account_user_id IS NOT NULL AND scope_ref = concat('account:',account_user_id)),
  CHECK (template_key = 'EMAIL_VERIFY' AND channel = 'EMAIL' AND auth_challenge_id IS NOT NULL AND recipient_user_id IS NOT NULL AND recipient_user_id = account_user_id AND target_scope_key = scope_ref AND logical_key = concat('email-verify:',auth_challenge_id)),
  CHECK (state IN ('QUEUED','SENDING','ACCEPTED','FAILED','UNKNOWN','CANCELLED') AND state_version >= 1 AND attempt_count >= 0 AND ((state = 'QUEUED') = (next_attempt_at IS NOT NULL)))
);

CREATE TABLE ops.delivery_attempts (
  id uuid PRIMARY KEY,
  workspace_id uuid REFERENCES iam.workspaces (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  intent_id uuid NOT NULL,
  attempt_no integer NOT NULL,
  provider text NOT NULL,
  provider_message_ref text,
  attempt_state text NOT NULL,
  fence text NOT NULL,
  started_at timestamptz NOT NULL,
  completed_at timestamptz,
  error_code text,
  scope_kind text NOT NULL,
  scope_ref text NOT NULL,
  account_user_id uuid,
  lease_expires_at timestamptz NOT NULL,
  provider_account_ref text NOT NULL,
  UNIQUE (scope_kind,scope_ref,id),
  UNIQUE (scope_kind,scope_ref,intent_id,attempt_no),
  UNIQUE (fence),
  FOREIGN KEY (scope_kind,scope_ref,intent_id) REFERENCES ops.delivery_intents (scope_kind,scope_ref,id),
  CHECK (scope_kind = 'ACCOUNT' AND workspace_id IS NULL AND account_user_id IS NOT NULL AND scope_ref = concat('account:',account_user_id)),
  CHECK (attempt_state IN ('SENDING','ACCEPTED','FAILED','UNKNOWN') AND ((attempt_state = 'SENDING') = (completed_at IS NULL)) AND attempt_no > 0 AND lease_expires_at > started_at)
);

CREATE UNIQUE INDEX workspaces_personal_owner ON iam.workspaces (personal_owner_user_id) WHERE kind = 'PERSONAL';
CREATE UNIQUE INDEX workspaces_active_slug ON iam.workspaces (slug) WHERE state = 'ACTIVE' AND slug IS NOT NULL;
CREATE INDEX workspaces_state_created ON iam.workspaces (state,created_at,id);
CREATE INDEX memberships_user_state ON iam.memberships (user_id,state,workspace_id);
CREATE INDEX memberships_workspace_role ON iam.memberships (workspace_id,role,state);
CREATE INDEX sessions_user_liveness ON iam.sessions (user_id,revoked_at,expires_at);
CREATE UNIQUE INDEX challenges_issued_email ON iam.auth_challenges (user_id,purpose) WHERE purpose = 'EMAIL_VERIFY' AND state = 'ISSUED';
CREATE UNIQUE INDEX challenges_nonce ON iam.auth_challenges (nonce_hash) WHERE nonce_hash IS NOT NULL;
CREATE INDEX challenges_user_window ON iam.auth_challenges (user_id,purpose,state,expires_at);
CREATE INDEX challenges_target_window ON iam.auth_challenges (target_email_normalized,purpose,expires_at);
CREATE INDEX challenges_expiry ON iam.auth_challenges (state,expires_at);
CREATE UNIQUE INDEX mfa_one_active ON iam.mfa_credentials (user_id,kind) WHERE state = 'ACTIVE';
CREATE UNIQUE INDEX mfa_one_pending ON iam.mfa_credentials (user_id,kind) WHERE state = 'PENDING';
CREATE INDEX mfa_user_state ON iam.mfa_credentials (user_id,state);
CREATE INDEX audit_correlation ON ops.audit_events (correlation_id);
CREATE INDEX audit_actor_time ON ops.audit_events (actor_user_id,occurred_at DESC);
CREATE INDEX intents_due ON ops.delivery_intents (state,next_attempt_at);
CREATE INDEX attempts_lease ON ops.delivery_attempts (attempt_state,lease_expires_at);
CREATE UNIQUE INDEX attempts_one_sending ON ops.delivery_attempts (intent_id) WHERE attempt_state = 'SENDING';
CREATE UNIQUE INDEX attempts_provider_message ON ops.delivery_attempts (provider,provider_account_ref,provider_message_ref) WHERE provider_message_ref IS NOT NULL;

GRANT USAGE ON SCHEMA iam, ops TO trustsign_app, trustsign_worker;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA iam TO trustsign_app;
GRANT INSERT ON ops.audit_events TO trustsign_app, trustsign_worker;
GRANT SELECT, INSERT ON ops.delivery_intents TO trustsign_app;
GRANT SELECT ON iam.users, iam.auth_challenges, ops.delivery_intents, ops.delivery_attempts TO trustsign_worker;
-- Worker locks use SELECT FOR UPDATE on these relations. Grant an updateable bookkeeping column.
GRANT UPDATE (updated_at) ON iam.users, iam.auth_challenges TO trustsign_worker;
GRANT UPDATE (state,next_attempt_at,attempt_count,last_error_code,updated_at,state_version) ON ops.delivery_intents TO trustsign_worker;
GRANT INSERT ON ops.delivery_attempts TO trustsign_worker;
GRANT UPDATE (attempt_state,provider_message_ref,completed_at,error_code) ON ops.delivery_attempts TO trustsign_worker;
