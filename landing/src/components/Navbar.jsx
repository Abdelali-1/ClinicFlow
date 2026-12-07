import { Link, NavLink } from "react-router-dom";
import { AppBar, Box, Button, Container, Toolbar, Typography } from "@mui/material";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";

const BACKOFFICE = import.meta.env.BACKOFFICE_URL || "http://localhost:5173/login";

export default function Navbar() {
  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(247,244,237,.85)",
        backdropFilter: "blur(12px)",
        color: "text.primary",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: 72, gap: 1 }}>
          <Box component={Link} to="/" sx={{ display: "flex", alignItems: "center", gap: 1, textDecoration: "none" }}>
            <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: "primary.main", color: "#fff", display: "grid", placeItems: "center" }}>
              <LocalHospitalIcon fontSize="small" />
            </Box>
            <Typography sx={{ fontFamily: "'Fraunces Variable', serif", fontSize: 24, fontWeight: 700, color: "primary.main" }}>
              ClinicFlow
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: 1 }}>
            <Button
              component={NavLink} to="/" end color="inherit"
              sx={{ "&.active": { color: "primary.main", bgcolor: "primary.light" } }}
            >
              Accueil
            </Button>
            <Button component="a" href="/#services" color="inherit">Services</Button>
            <Button component="a" href={BACKOFFICE} target="_blank" color="inherit" sx={{ color: "text.secondary" }}>
              Espace équipe
            </Button>
          </Box>

          <Button component={Link} to="/rendez-vous" variant="contained" sx={{ ml: 1, px: 2.5 }}>
            Prendre rendez-vous
          </Button>
        </Toolbar>
      </Container>
    </AppBar>
  );
}