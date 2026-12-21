/**
 * Set (not httpOnly) on a browser that's signed in to /admin, so the public
 * site knows to check for edit access. It grants nothing by itself: the
 * session cookie and requireAuth() still guard every edit.
 */
export const EDITOR_COOKIE = "mb_editor";
