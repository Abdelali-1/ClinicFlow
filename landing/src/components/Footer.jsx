import { Link as RouterLink } from "react-router-dom";
import { Box, Container, Divider, Link, Typography } from "@mui/material";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { BACKOFFICE_URL, CLINIC_INFO, OPENING_HOURS } from "../data/clinicData.js";

function FooterColumn({ title, children }) {
  return (
    <Box>
      <Typography
        variant="overline"
        sx={{
          color: "brand.sky",
          fontWeight: 700,
          letterSpacing: "0.12em",
          display: "block",
          mb: 1.5,
        }}
      >
        {title}
      </Typography>
      <Box sx={{ display: "grid", gap: 1, color: "rgba(255,255,255,0.78)", fontSize: 14 }}>
        {children}
      </Box>
    </Box>
  );
}

const footerLinkSx = {
  color: "inherit",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  gap: 0.5,
  transition: "color 0.15s ease",
  "&:hover": { color: "#FFFFFF" },
};

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        background: (t) => t.palette.brand.midnightGradient,
        color: "#FFFFFF",
        mt: { xs: 8, md: 12 },
        borderTop: "4px solid",
        borderTopColor: "primary.main",
      }}
    >
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Box
          sx={{
            display: "grid",
            gap: { xs: 4, md: 5 },
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1.45fr 1fr 1fr 1.1fr" },
          }}
        >
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
              <Box
                component="img"
                src="/favicon.svg"
                alt="Logo ClinicFlow"
                sx={{ width: 36, height: 36 }}
              />
              <Box>
                <Typography
                  sx={{
                    fontFamily: "'Fraunces Variable', Georgia, serif",
                    fontSize: 24,
                    fontWeight: 700,
                    lineHeight: 1.1,
                  }}
                >
                  ClinicFlow
                </Typography>
                <Typography sx={{ fontSize: 11, color: "brand.sky", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  {CLINIC_INFO.tagline}
                </Typography>
              </Box>
            </Box>

            <Typography sx={{ mt: 2, maxWidth: 320, color: "rgba(255,255,255,0.74)", fontSize: 14, lineHeight: 1.7 }}>
              Des soins coordonnés, une écoute attentive et un parcours de rendez-vous en ligne conçu pour votre sérénité.
            </Typography>

            <Box
              sx={{
                mt: 2.5,
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                px: 1.5,
                py: 0.75,
                borderRadius: 2,
                bgcolor: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                fontSize: 12.5,
                color: "rgba(255,255,255,0.85)",
              }}
            >
              <VerifiedUserOutlinedIcon sx={{ fontSize: 16, color: "brand.sky" }} />
              Confidentialité médicale garantie
            </Box>
          </Box>

          <FooterColumn title="Parcours patient">
            <Link component={RouterLink} to="/rendez-vous" sx={footerLinkSx}>
              Prendre rendez-vous
            </Link>
            <Link component={RouterLink} to="/services" sx={footerLinkSx}>
              Soins & Services
            </Link>
            <Link component={RouterLink} to="/equipe" sx={footerLinkSx}>
              Équipe médicale
            </Link>
            <Link component={RouterLink} to="/guide-patient" sx={footerLinkSx}>
              Guide du patient
            </Link>
          </FooterColumn>

          <FooterColumn title="La clinique">
            <Link component={RouterLink} to="/a-propos" sx={footerLinkSx}>
              À propos & Engagements
            </Link>
            <Link component={RouterLink} to="/contact" sx={footerLinkSx}>
              Contact & Accès
            </Link>
            <Link
              href={BACKOFFICE_URL}
              target="_blank"
              rel="noopener noreferrer"
              sx={footerLinkSx}
            >
              Espace équipe
              <OpenInNewRoundedIcon sx={{ fontSize: 13 }} />
            </Link>
          </FooterColumn>

          <FooterColumn title="Accueil & Horaires">
            <Link href={CLINIC_INFO.phoneHref} sx={{ ...footerLinkSx, fontWeight: 700, color: "#FFFFFF" }}>
              <PhoneOutlinedIcon sx={{ fontSize: 16, color: "brand.sky" }} />
              {CLINIC_INFO.phoneDisplay}
            </Link>
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.75 }}>
              <PlaceOutlinedIcon sx={{ fontSize: 16, color: "brand.sky", mt: 0.25 }} />
              <span>{CLINIC_INFO.city}</span>
            </Box>
            <Box sx={{ pt: 0.5, display: "grid", gap: 0.4, fontSize: 13, color: "rgba(255,255,255,0.68)" }}>
              {OPENING_HOURS.map(({ day, hours }) => (
                <Box key={day} sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                  <span>{day}</span>
                  <span style={{ fontWeight: 600, color: hours === "Fermé" ? "#FCA5A5" : "#FFFFFF" }}>
                    {hours}
                  </span>
                </Box>
              ))}
            </Box>
          </FooterColumn>
        </Box>

        <Divider sx={{ my: 4, borderColor: "rgba(255,255,255,0.12)" }} />

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
            color: "rgba(255,255,255,0.6)",
            fontSize: 13,
          }}
        >
          <span>© {new Date().getFullYear()} {CLINIC_INFO.name} · Casablanca, Maroc. Tous droits réservés.</span>
          <span>Vos informations servent exclusivement à la gestion de votre rendez-vous médical.</span>
        </Box>
      </Container>
    </Box>
  );
}
