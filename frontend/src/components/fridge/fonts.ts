/*
 * The fridge's three typefaces, served from our own domain.
 *
 * Not from Google Fonts like the old palette: a self-hosted font needs no third party to
 * render a screen, keeps the visitor's address from reaching Google on every page view, and
 * is already allowed by the site's content security policy ('self').
 *
 * Only the cuts the pieces use. Shantell Sans is variable, so one file covers every weight
 * of the handwriting; Rubik is used at 800 only (the magnets) and Overpass at 700 only (the
 * tape). Each declares its own unicode ranges, so the browser fetches the Latin files alone
 * for Portuguese, English, Spanish and French.
 */
import '@fontsource-variable/shantell-sans/wght.css'
import '@fontsource/rubik/latin-800.css'
import '@fontsource/overpass/latin-700.css'
