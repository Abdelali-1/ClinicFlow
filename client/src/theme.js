import { createTheme } from "@mui/material/styles";

// colors shared with the Layout
export const SIDEBAR = {
  bg: "#fff",          // deep navy
  hover: "rgba(255,255,255,.08)",
  text: "rgba(14, 0, 0, 0.82)",
  muted: "rgba(14, 0, 0, 0.45)",
  activeBg: "#D5F25A",    // lime
  activeText: "#00040a",
  line: "rgba(255,255,255,.12)",
};

const INK = "#0B1B3A";
const LINE = "rgba(11,27,58,0.12)";
const display = "'Bricolage Grotesque Variable', system-ui, sans-serif";

export default createTheme({
  palette: {
    mode: "light",
    primary: { main: "#2340FF", dark: "#1429C9", light: "#E6EAFF", contrastText: "#ffffff" },
    secondary: { main: "#E0431F", contrastText: "#ffffff" },
    success: { main: "#12805C", dark: "#0B5A41", light: "#DDF3EA", contrastText: "#ffffff" },
    warning: { main: "#B45F06", dark: "#7A4A00", light: "#FFEFD2", contrastText: "#ffffff" },
    error: { main: "#C62828", dark: "#8E1B1B", light: "#FDE3E1", contrastText: "#ffffff" },
    info: { main: "#0B6BCB", dark: "#084E94", light: "#DCEBFA", contrastText: "#ffffff" },
    background: { default: "#EEF1F7", paper: "#ffffff" },
    text: { primary: INK, secondary: "#52607A" },
    divider: LINE,
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "'Instrument Sans Variable', system-ui, -apple-system, 'Segoe UI', sans-serif",
    h3: { fontFamily: display, fontWeight: 800, letterSpacing: "-0.03em" },
    h4: { fontFamily: display, fontWeight: 800, letterSpacing: "-0.03em" },
    h5: { fontFamily: display, fontWeight: 700, letterSpacing: "-0.02em" },
    h6: { fontFamily: display, fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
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
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, paddingInline: 18 },
        contained: {
          border: `1.5px solid ${INK}`,
          "&.Mui-disabled": { boxShadow: "none", borderColor: "transparent" },
        },
        outlined: {
          color: INK
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" }, outlined: { border: `1px solid ${LINE}` } } },
    MuiCard: { styleOverrides: { root: { border: `1px solid ${LINE}`, boxShadow: "none", borderRadius: 16 } } },
    MuiTableContainer: {
      styleOverrides: { root: { border: `1px solid ${LINE}`, borderRadius: 16, boxShadow: "none" } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#ffffff",
          color: INK,
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: INK },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2340FF", borderWidth: 2 },
        },
        notchedOutline: { borderColor: "rgba(11,27,58,0.3)" },
        input: {
          color: INK,
          WebkitTextFillColor: INK,
          "&::placeholder": { color: "#7a8699", opacity: 1 },
          "&:-webkit-autofill": { WebkitTextFillColor: INK, WebkitBoxShadow: "0 0 0 100px #ffffff inset" },
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { color: "#52607A", "&.Mui-focused": { color: "#2340FF" } } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${LINE}`, paddingBlock: 14 },
        head: {
          backgroundColor: "#F6F8FC",
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: ".06em",
          textTransform: "uppercase",
          color: "#52607A",
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: { "&:last-child td": { borderBottom: 0 }, "&.MuiTableRow-hover:hover": { backgroundColor: "#F4F7FF" } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 700, borderRadius: 8 },
        colorSuccess: { backgroundColor: "#DDF3EA", color: "#0B5A41" },
        colorWarning: { backgroundColor: "#FFEFD2", color: "#7A4A00" },
        colorError: { backgroundColor: "#FDE3E1", color: "#8E1B1B" },
        colorInfo: { backgroundColor: "#DCEBFA", color: "#084E94" },
      },
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 20, border: `1.5px solid ${INK}` } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 12, fontWeight: 500 } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: INK, fontSize: 12, borderRadius: 8 } } },
    MuiDrawer: { styleOverrides: { paper: { backgroundColor: SIDEBAR.bg, color: "#fff", borderRight: 0 } } },
  },
});