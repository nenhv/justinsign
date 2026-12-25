COMMENT ON DATABASE trustsign_p01a IS 'TrustSign disposable P01a Compose fixture';
CREATE ROLE trustsign_app NOLOGIN;
CREATE ROLE trustsign_worker NOLOGIN;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
