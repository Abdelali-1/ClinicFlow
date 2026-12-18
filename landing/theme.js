import { createTheme } from "@mui/material/styles";

export const CLINICAL_NAVY = "#0A2540";
export const CLINICAL_BLUE = "#0B63CE";
export const CLINICAL_TEAL = "#0D7C6B";
export const SURFACE_BG = "#F6F8FB";
export const BORDER_SUBTLE = "rgba(10, 37, 64, 0.10)";

const DISPLAY_FONT = "'Fraunces Variable', Georgia, serif";
const BODY_FONT =
  "'Plus Jakarta Sans Variable', system-ui, -apple-system, sans-serif";

export default createTheme({
  palette: {
    mode: "light",
    primary: {
      main: CLINICAL_BLUE,
      dark: "#084BA0",
      light: "#EBF3FE",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: CLINICAL_TEAL,
      dark: "#095B4E",
      light: "#E6F5F2",
      contrastText: "#FFFFFF",
    },
    info: {
      main: CLINICAL_NAVY,
      light: "#EDF2F7",
    },
    background: {
      default: SURFACE_BG,
      paper: "#FFFFFF",
    },
    text: {
      primary: CLINICAL_NAVY,
      secondary: "#4A5E73",
    },
    divider: BORDER_SUBTLE,
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: BODY_FONT,
    h1: {
      fontFamily: DISPLAY_FONT,
      fontWeight: 700,
      lineHeight: 1.08,
      letterSpacing: "-0.025em",
    },
    h2: {
      fontFamily: DISPLAY_FONT,
      fontWeight: 700,
      lineHeight: 1.14,
      letterSpacing: "-0.02em",
    },
    h3: {
      fontFamily: DISPLAY_FONT,
      fontWeight: 600,
      lineHeight: 1.2,
      letterSpacing: "-0.015em",
    },
    h4: {
      fontFamily: DISPLAY_FONT,
      fontWeight: 600,
      lineHeight: 1.25,
    },
    h5: {
      fontFamily: BODY_FONT,
      fontWeight: 700,
      lineHeight: 1.3,
    },
    h6: {
      fontFamily: BODY_FONT,
      fontWeight: 700,
      lineHeight: 1.35,
    },
    overline: {
      fontFamily: BODY_FONT,
      fontWeight: 700,
      letterSpacing: "0.12em",
    },
    button: {
      fontFamily: BODY_FONT,
      textTransform: "none",
      fontWeight: 600,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { colorScheme: "light" },
        body: { userSelect: "auto" },
        "input, textarea, select": { userSelect: "text" },
        "::selection": {
          background: "#CFE4FF",
          color: CLINICAL_NAVY,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 600,
          transition:
            "transform 0.16s ease, box-shadow 0.2s ease, background-color 0.2s ease, border-color 0.2s ease",
        },
        containedPrimary: {
          "&:hover": {
            backgroundColor: "#084BA0",
            boxShadow: "0 8px 20px -6px rgba(11, 99, 206, 0.45)",
          },
        },
        outlinedPrimary: {
          borderColor: "rgba(11, 99, 206, 0.35)",
          "&:hover": {
            borderColor: CLINICAL_BLUE,
            backgroundColor: "#EBF3FE",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
        outlined: {
          border: `1px solid ${BORDER_SUBTLE}`,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: `1px solid ${BORDER_SUBTLE}`,
          boxShadow: "0 4px 20px -10px rgba(10, 37, 64, 0.08)",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
          borderRadius: 10,
          color: CLINICAL_NAVY,
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(10, 37, 64, 0.45)",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: CLINICAL_BLUE,
            borderWidth: 2,
          },
        },
        notchedOutline: {
          borderColor: "rgba(10, 37, 64, 0.22)",
          borderWidth: 1,
        },
        input: {
          color: CLINICAL_NAVY,
          WebkitTextFillColor: CLINICAL_NAVY,
          "&::placeholder": {
            color: "#7A8D9F",
            opacity: 1,
          },
          "&:-webkit-autofill": {
            WebkitTextFillColor: CLINICAL_NAVY,
            WebkitBoxShadow: "0 0 0 100px #ffffff inset",
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#4A5E73",
          "&.Mui-focused": {
            color: CLINICAL_BLUE,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
  },
});
