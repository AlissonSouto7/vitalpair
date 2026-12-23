/**
 * Whether this build has a Google client id. Without one the Google button renders nothing,
 * so a screen uses this to leave out the line that introduces it.
 */
export const googleEnabled = () => Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)
