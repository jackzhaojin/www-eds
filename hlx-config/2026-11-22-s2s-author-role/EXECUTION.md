# EXECUTION: the Same Page demo's page writer may preview (2026-11-22)

Org `jackzhaojin`, site `www-eds`, `https://admin.hlx.page`. Auth: Jack's da-auth IMS token as `Authorization: Bearer` (he has the `admin` role; never printed or saved). The goal: the Same Page service (`jackzhaojin/eds-multiplayer-authoring`) writes its newsletter under `/drafts/2026-11-17-multiplayer/` and previews it, signed in with an Adobe OAuth Server-to-Server credential instead of a person's 24-hour token. Writing to DA already worked, because the credential's technical account has write access in the org's DA permissions sheet. The preview answered 403 "[admin] not authorized", because the site's admin roles named only Jack. Jack approved giving the technical account the `author` role on 2026-11-22 ("Yes, add it as author"). The proof and the setup are in `jackzhaojin/eds-multiplayer-authoring`, `ai-docs/2026-11-22-s2s-oauth/s2s-results.md`. This is config, not a release.

Every address in these files is a placeholder: `<Jack's Adobe ID email>` and `<technical account email of the OAuth Server-to-Server credential>`. A technical account has two names, an ID (24 hex characters, the token's `user_id`) and an email (a UUID, the `email` of `/ims/profile/v1`). The admin roles match the email.

## Step 1: GET the admin roles (before) ✅ COMPLETED

`GET /config/jackzhaojin/sites/www-eds/access/admin.json`: `execution-files/step-1.1-get-admin-access-response.json`.

**Result:** 200. `requireAuth: auto`, one role, `admin`, held by Jack. A status call with the server-to-server token showed no preview permissions.

## Step 2: SET the roles with the technical account as author ✅ COMPLETED

At about 11:45 ET. `POST /config/jackzhaojin/sites/www-eds/access/admin.json`, `Content-Type: application/json`, body `execution-files/step-2.1-set-admin-access-request.json`: the roles as they were, plus `author` with the technical account's email. An `author` may preview, never publish.

**Result:** 200.

## Step 3: GET the roles (after), and the account's permissions ✅ COMPLETED

The same GET as step 1, again at 12:49 ET when this record was made: `execution-files/step-3.1-get-admin-access-response.json`, the same as what was sent. It is also `hlx-config/access-admin.json`.

`GET /status/jackzhaojin/www-eds/main/drafts/2026-11-17-multiplayer/summit-live` with the server-to-server token: `execution-files/step-3.2-status-with-the-s2s-token.json`. Preview: delete, delete-forced, list, read, write. Live: read only.

**Result:** the service's previews answer 200 since. A deployed run on 2026-11-22 stored and previewed 5 of 5 newsletter pages, and the drafts page showed every text of the newsletter.

**Rollback:** POST `execution-files/step-1.1-get-admin-access-response.json` back, with Jack's address in place of its placeholder. The service then falls back to a person's da.live sign-in.
