/**
 * Default portfolio theme.
 *
 * Colours, radii and surfaces follow the Claude design in DESIGN.md: warm cream canvas, coral as
 * the single accent, warm-dark surfaces, hairline borders and almost no shadow. Typography follows
 * the GitHub design: Mona Sans for display and body, Mona Sans Mono for code and labels.
 */

export const DEFAULT_THEME_MODE = "light";
export const DEFAULT_ACCENT = "coral";

const palette = {
  canvas: "#FAF9F5",
  soft: "#F5F0E8",
  card: "#EFE9DE",
  creamStrong: "#E8E0D2",
  ink: "#141413",
  // Darker than the design's muted #6C6A64 so secondary text keeps 4.5:1 on cream cards.
  muted: "#615F59",
  // Pressed coral (#A9583E) is the fill so white labels keep 4.5:1; brand coral #CC785C does not.
  coralFill: "#A9583E",
  // Accent text/outline on cream, darker than the fill for tinted evidence surfaces.
  coralText: "#8E4A34",
  // Accent text/outline on dark surfaces.
  coralBright: "#E0937A",
  dark: "#181715",
  darkSoft: "#1F1E1B",
  darkElevated: "#252320",
  onDarkSoft: "#A09D96",
  hairline: "#E6DFD8",
  hairlineDark: "rgba(250, 249, 245, 0.14)",
  bodyStrong: "#252523",
};

const sansFont =
  '"Mona Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const monoFont =
  '"Mona Sans Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

const shared = {
  dark: "#000000",
  skinColor: "#F7B799",
  skinColor2: "#FCB696",
  accentText: "#FFFFFF",
  accentGradient: palette.coralFill,
  accentStart: palette.coralFill,
  accentEnd: palette.coralFill,
  shadowColor: "rgba(20, 20, 19, 0.08)",
  glowColor: "transparent",
  surfaceRadius: "12px",
  heroRadius: "16px",
  controlRadius: "8px",
  pillRadius: "9999px",
  panelBorderWidth: "1px",
  panelBorderStyle: "solid",
  accentFontFamily: sansFont,
  bodyFontFamily: sansFont,
  monoFontFamily: monoFont,
  accentLetterSpacing: "0",
  headerPattern: "none",
  heroPattern: "none",
  surfacePattern: "none",
  buttonPattern: "none",
  panelGlow: "none",
  buttonGlow: "none",
};

export const lightTheme = {
  ...shared,
  name: "light",
  body: palette.canvas,
  text: palette.ink,
  secondaryText: palette.muted,
  scrollbarTrack: palette.canvas,
  scrollbarThumb: palette.muted,
  scrollbarThumbHover: palette.ink,
  accentColor: palette.coralFill,
  accentBright: palette.coralBright,
  accentSolid: palette.coralText,
  projectCard: palette.card,
  imageDark: palette.creamStrong,
  imageClothes: palette.creamStrong,
  avatarMisc: "#EFE7DB",
  avatarShoes: "#D8CDBE",
  borderColor: palette.hairline,
  buttonColor: palette.canvas,
  hoverColor: palette.soft,
  headerColor: palette.canvas,
  selectorBackground: palette.canvas,
  selectorText: palette.ink,
  bodyAlt: palette.canvas,
  accentSoft: "rgba(169, 88, 62, 0.08)",
  cardBackgroundAlt: palette.card,
  borderSoft: palette.hairline,
  separatorColor: palette.hairline,
  buttonText: palette.ink,
  heroGradient: palette.soft,
  evidenceSurface: palette.card,
  evidenceText: palette.bodyStrong,
  evidenceBorder: palette.hairline,
  headerSurface: palette.canvas,
};

export const darkTheme = {
  ...shared,
  name: "dark",
  body: palette.dark,
  text: palette.canvas,
  secondaryText: palette.onDarkSoft,
  scrollbarTrack: palette.dark,
  scrollbarThumb: palette.onDarkSoft,
  scrollbarThumbHover: palette.canvas,
  accentColor: palette.coralFill,
  accentBright: palette.coralBright,
  accentSolid: palette.coralBright,
  projectCard: palette.darkElevated,
  imageDark: palette.darkElevated,
  imageClothes: "#000000",
  avatarMisc: "#212121",
  avatarShoes: "#2B2B2B",
  borderColor: palette.hairlineDark,
  buttonColor: palette.darkElevated,
  hoverColor: palette.darkElevated,
  headerColor: palette.dark,
  selectorBackground: palette.darkElevated,
  selectorText: palette.canvas,
  bodyAlt: palette.darkSoft,
  accentSoft: "rgba(224, 147, 122, 0.14)",
  cardBackgroundAlt: palette.darkSoft,
  borderSoft: palette.hairlineDark,
  separatorColor: palette.hairlineDark,
  buttonText: palette.canvas,
  heroGradient: palette.darkElevated,
  evidenceSurface: palette.darkSoft,
  evidenceText: palette.canvas,
  evidenceBorder: palette.hairlineDark,
  headerSurface: palette.dark,
};

export function resolveTheme(mode = DEFAULT_THEME_MODE) {
  // Return shared preset objects; consumers must not mutate the selected theme.
  return mode === "dark" ? darkTheme : lightTheme;
}
