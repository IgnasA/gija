/** Errors that will fail every remaining API call, so the run should stop rather than retry. */
const FATAL = /credit balance is too low|invalid x-api-key|authentication_error|permission_error|401 |403 /i;

export function isFatalApiError(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  return FATAL.test(msg);
}

export class FatalRunError extends Error {}
