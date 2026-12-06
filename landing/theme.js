import { createTheme } from "@mui/material/styles";

const INK = "#10201C";
const CHALK = "#F3F0E8";
const display = "'Bricolage Grotesque Variable', system-ui, sans-serif";

export default createTheme({
  palette: {
    mode: "light",
    primary: { main: "#2340FF", dark: "#1429C9", light: "#E6EAFF", contrastText: "#ffffff" },
    secondary: { main: "#E0431F", contrastText: "#ffffff" }, // readable orange-red
    background: { default: CHALK, paper: "#ffffff" },
    text: { primary: INK, secondary: "#4F5F5A" },
    divider: "rgba(16,32,28,0.16)",
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "'Instrument Sans Variable', system-ui, -apple-system, sans-serif",
    h1: { fontFamily: display, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.035em" },
    h2: { fontFamily: display, fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.03em" },
    h3: { fontFamily: display, fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.02em" },
    h4: { fontFamily: display, fontWeight: 700, letterSpacing: "-0.02em" },
    h5: { fontFamily: display, fontWeight: 700, letterSpacing: "-0.01em" },
    h6: { fontFamily: display, fontWeight: 700 },
    overline: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { colorScheme: "light" },
        body: { userSelect: "auto" },
        "input, textarea, select": { userSelect: "text" },
        "::selection": { background: "#D5F25A", color: INK },
      },
    },

    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: {
          borderRadius: 10,
          transition: "transform .12s ease, box-shadow .12s ease, background-color .12s ease",
        },
        contained: {
          border: `1.5px solid ${INK}`,
          boxShadow: `3px 3px 0 ${INK}`,
          "&:hover": { transform: "translate(-1px,-1px)", boxShadow: `5px 5px 0 ${INK}` },
          "&:active": { transform: "translate(3px,3px)", boxShadow: `0 0 0 ${INK}` },
          "&.Mui-disabled": { boxShadow: "none", borderColor: "transparent" },
        },
        outlined: {
          color: INK,
          border: `1.5px solid ${INK}`,
          "&:hover": { border: `1.5px solid ${INK}`, backgroundColor: "#D5F25A" },
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
        outlined: { border: `1.5px solid ${INK}` },
      },
    },
    MuiCard: {
      styleOverrides: { root: { border: `1.5px solid ${INK}`, boxShadow: "none" } },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#ffffff",
          color: INK,
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: INK },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2340FF", borderWidth: 2 },
        },
        notchedOutline: { borderColor: "rgba(16,32,28,0.45)", borderWidth: 1.5 },
        input: {
          color: INK,
          WebkitTextFillColor: INK,
          "&::placeholder": { color: "#7a8788", opacity: 1 },
          "&:-webkit-autofill": {
            WebkitTextFillColor: INK,
            WebkitBoxShadow: "0 0 0 100px #ffffff inset",
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { color: "#4F5F5A", "&.Mui-focused": { color: "#2340FF" } } },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 700 } } },
  },
});