import { Link as RouterLink } from "react-router-dom";
import { Box, Container, Divider, Link, Typography } from "@mui/material";

const BACKOFFICE =
  import.meta.env.VITE_BACKOFFICE_URL ||
  "https://clinicflow-admin-1tb.pages.dev/login";

const Col = ({ title, children }) => (
  <Box>
    <Typography variant="overline" sx={{ color: "secondary.main", fontWeight: 700, letterSpacing: ".1em" }}>
      {title}
    </Typography>
    <Box sx={{ mt: 1, display: "grid", gap: 0.75, color: "rgba(255,255,255,.75)", fontSize: 14 }}>{children}</Box>
  </Box>
);

export default function Footer() {
  const linkSx = { color: "inherit", textDecoration: "none", "&:hover": { color: "#fff" } };
  return (
    <Box component="footer" sx={{ bgcolor: "#0b2f32", color: "#fff", mt: 8}}>
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ display: "grid", gap: 4, gridTemplateColumns: { xs: "1fr", md: "1.4fr 1fr 1fr 1fr" } }}>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                component="img"
                src="/favicon.svg"
                alt="Logo ClinicFlow"
                sx={{ width: 36, height: 36, borderRadius: 2 }}
              />
              <Typography sx={{ fontFamily: "'Fraunces Variable', serif", fontSize: 26, fontWeight: 700 }}>
                ClinicFlow
              </Typography>
            </Box>
            <Typography sx={{ mt: 1, maxWidth: 320, color: "rgba(255,255,255,.7)", fontSize: 14 }}>
              Une clinique à taille humaine. Demandez votre rendez-vous en ligne, nous nous occupons du reste.
            </Typography>
          </Box>

          <Col title="Horaires">
            <span>Lun – Ven : 09:00 – 18:00</span>
            <span>Samedi : 09:00 – 13:00</span>
            <span>Dimanche : fermé</span>
          </Col>

          <Col title="Contact">
            <Link href="tel:+212721260770" sx={linkSx}>0721260770</Link>
            <span>Casablanca, Maroc</span>
          </Col>

          <Col title="Liens">
            <Link component={RouterLink} to="/rendez-vous" sx={linkSx}>Prendre rendez-vous</Link>
            <Link href="/#services" sx={linkSx}>Nos services</Link>
            <Link href={BACKOFFICE} target="_blank" sx={linkSx}>Espace équipe</Link>
          </Col>
        </Box>

        <Divider sx={{ my: 4, borderColor: "rgba(255,255,255,.15)" }} />

        <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, color: "rgba(255,255,255,.6)", fontSize: 13 }}>
          <span>© {new Date().getFullYear()} ClinicFlow. Tous droits réservés.</span>
          <span>Vos données sont utilisées uniquement pour gérer votre rendez-vous.</span>
        </Box>
      </Container>
    </Box>
  );
}