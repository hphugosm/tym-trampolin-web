# Archived Sheets format

The Astro application uses Supabase. It does not publish or call a Google Apps Script collector. The historical handler accepted unauthenticated writes, exposed a summary by user and accepted a destructive request with a credential in its URL. This checkout keeps an offline data aggregation helper only. Do not publish it as a web app or include raw data in this repository.

The repository cannot show which scripts, spreadsheets or web apps still exist in a separate account. An operator should inventory any remaining deployments, restrict access, review retention and replace any credentials previously used in URLs. This change does not revoke access or delete stored rows. Follow the [security checklist](../../docs/SECURITY.md).
