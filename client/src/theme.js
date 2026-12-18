import { createTheme } from "@mui/material/styles";

// Singapore General Hospital (sgh.com.sg) inspired clinical palette
export const SGH_GREEN = "#009639";
export const SGH_PINE = "#075056";
export const SGH_SAGE = "#D4E9E2";
export const SGH_MINT = "#A1D4C4";
export const SGH_ORANGE = "#E35205";
export const SGH_PEACH = "#F5EEE1";
export const SGH_ROSE = "#F6E5DB";
export const SGH_CHARCOAL = "#212529";
export const SGH_MIST = "#FAFAFA";
export const BORDER_SMOKE = "rgba(7, 80, 86, 0.14)";

const DISPLAY_FONT = "'Fraunces Variable', Georgia, serif";
const BODY_FONT = "'Plus Jakarta Sans Variable', system-ui, -apple-system, sans-serif";

export default createTheme({
  palette: {
    mode: "light",
    primary: {
      main: SGH_GREEN,
      dark: SGH_PINE,
      light: "#E7F5EC",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: SGH_PINE,
      dark: "#053B40",
      light: SGH_SAGE,
      contrastText: "#FFFFFF",
    },
    warning: {
      main: SGH_ORANGE,
      light: SGH_PEACH,
      contrastText: "#FFFFFF",
    },
    info: {
      main: SGH_PINE,
      light: SGH_SAGE,
    },
    background: {
      default: SGH_MIST,
      paper: "#FFFFFF",
    },
    text: {
      primary: SGH_CHARCOAL,
      secondary: "#525F66",
    },
    divider: BORDER_SMOKE,
    brand: {
      midnight: SGH_PINE,
      midnightGradient:
        "linear-gradient(128deg, #04383C 0%, #075056 58%, #0A6E62 100%)",
      heroOverlay:
        "linear-gradient(108deg, rgba(4,56,60,0.96) 0%, rgba(7,80,86,0.90) 56%, rgba(0,150,57,0.48) 100%)",
      sage: SGH_SAGE,
      sageSoft: SGH_MINT,
      peach: SGH_PEACH,
      rose: SGH_ROSE,
      orange: SGH_ORANGE,
      sky: SGH_MINT,
      skySoft: SGH_SAGE,
      subtleSurface: "#F2F7F5",
      tintSurface: "#F8FBFA",
    },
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
        body: {
          userSelect: "auto",
          backgroundColor: SGH_MIST,
          color: SGH_CHARCOAL,
        },
        "input, textarea, select": { userSelect: "text" },
        "::selection": {
          background: SGH_SAGE,
          color: SGH_PINE,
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
          backgroundColor: SGH_GREEN,
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: SGH_PINE,
            transform: "translateY(-1px)",
            boxShadow: "0 10px 22px -8px rgba(7, 80, 86, 0.45)",
          },
          "&:active": {
            transform: "translateY(0)",
          },
        },
        outlinedPrimary: {
          borderColor: "rgba(0, 150, 57, 0.42)",
          color: "#007A2E",
          "&:hover": {
            borderColor: SGH_GREEN,
            backgroundColor: "#E7F5EC",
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
          border: `1px solid ${BORDER_SMOKE}`,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: `1px solid ${BORDER_SMOKE}`,
          boxShadow: "0 6px 26px -12px rgba(7, 80, 86, 0.10)",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
          borderRadius: 10,
          color: SGH_CHARCOAL,
          transition: "box-shadow 0.18s ease, border-color 0.18s ease",
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: SGH_PINE,
          },
          "&.Mui-focused": {
            boxShadow: "0 0 0 3px rgba(0, 150, 57, 0.14)",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: SGH_GREEN,
            borderWidth: 1.75,
          },
        },
        notchedOutline: {
          borderColor: "#D0D7D4",
          borderWidth: 1,
        },
        input: {
          color: SGH_CHARCOAL,
          WebkitTextFillColor: SGH_CHARCOAL,
          "&::placeholder": {
            color: "#7E888C",
            opacity: 1,
          },
          "&:-webkit-autofill": {
            WebkitTextFillColor: SGH_CHARCOAL,
            WebkitBoxShadow: "0 0 0 100px #ffffff inset",
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#525F66",
          "&.Mui-focused": {
            color: SGH_GREEN,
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
