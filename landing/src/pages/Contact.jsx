import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  Divider,
  Typography,
} from "@mui/material";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import PageHeader from "../components/PageHeader.jsx";
import PageMeta from "../components/PageMeta.jsx";
import Reveal from "../components/Reveal.jsx";
import { CLINIC_INFO, MEDICAL_CLINIC_SCHEMA, OPENING_HOURS } from "../data/clinicData.js";

export default function Contact() {
  return (
    <>
      <PageMeta
        title="Contact, Horaires & Accès"
        description="Contactez ClinicFlow à Casablanca par téléphone au 07 21 26 07 70 ou retrouvez nos horaires d'ouverture et notre adresse."
        schema={MEDICAL_CLINIC_SCHEMA}
      />
      <PageHeader
        eyebrow="Accueil & Orientation"
        breadcrumbLabel="Contact"
        title="Contacter la clinique"
        description="Une question avant votre consultation ou besoin d'orienter votre demande ? Notre accueil vous répond aux horaires d'ouverture."
      />

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        <Reveal>
          <Box
            sx={{
              display: "grid",
              gap: 3.5,
              gridTemplateColumns: { xs: "1fr", md: "1.05fr 0.95fr" },
              mb: 4,
            }}
          >
            {/* Direct Contact Card */}
            <Card
              sx={{ p: { xs: 3, md: 4 }, borderRadius: 4, bgcolor: "#FFFFFF" }}
            >
              <Typography variant="overline" sx={{ color: "secondary.main" }}>
                Coordonnées directes
              </Typography>
              <Typography
                variant="h4"
                sx={{ color: "text.primary", mt: 0.5, mb: 3 }}
              >
                Joindre notre équipe
              </Typography>

              <Box sx={{ display: "grid", gap: 3, mb: 4 }}>
                <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: "primary.light",
                      color: "primary.main",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <PhoneOutlinedIcon />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, color: "text.primary" }}>
                      Téléphone accueil & urgences modérées
                    </Typography>
                    <Typography
                      component="a"
                      href={CLINIC_INFO.phoneHref}
                      sx={{
                        color: "primary.main",
                        fontWeight: 800,
                        fontSize: 22,
                        textDecoration: "none",
                        "&:hover": { textDecoration: "underline" },
                      }}
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: "primary.light",
                      color: "primary.main",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <EmailOutlinedIcon />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, color: "text.primary" }}>
                      Email administratif
                    </Typography>
                    <Typography color="text.secondary">
                      {CLINIC_INFO.email}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: "secondary.light",
                      color: "secondary.main",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <PlaceOutlinedIcon />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, color: "text.primary" }}>
                      Adresse
                    </Typography>
                    <Typography color="text.secondary">
                      {CLINIC_INFO.address}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Box sx={{ display: "grid", gap: 1.5 }}>
                <Button
                  component={RouterLink}
                  to="/rendez-vous"
                  variant="contained"
                  size="large"
                  fullWidth
                  endIcon={<ArrowForwardIcon />}
                >
                  Demander un rendez-vous en ligne
                </Button>
                <Button
                  component="a"
                  href={CLINIC_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  size="large"
                  fullWidth
                  startIcon={<PlaceOutlinedIcon />}
                  endIcon={<OpenInNewRoundedIcon fontSize="small" />}
                >
                  Ouvrir dans Google Maps
                </Button>
              </Box>
            </Card>

            {/* Opening Hours Card */}
            <Card
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 4,
                background: (t) => t.palette.brand.midnightGradient,
                color: "#FFFFFF",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  mb: 2.5,
                }}
              >
                <ScheduleOutlinedIcon sx={{ color: "brand.sky" }} />
                <Typography variant="h4">Horaires d’ouverture</Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                {OPENING_HOURS.map(({ day, hours, closed }, i) => (
                  <Box key={day}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        py: 1.75,
                      }}
                    >
                      <Typography sx={{ color: "rgba(255,255,255,0.8)" }}>
                        {day}
                      </Typography>
                      <Typography
                        fontWeight={700}
                        sx={{ color: closed ? "#FCA5A5" : "#FFFFFF" }}
                      >
                        {hours}
                      </Typography>
                    </Box>
                    {i < OPENING_HOURS.length - 1 && (
                      <Divider sx={{ borderColor: "rgba(255,255,255,0.16)" }} />
                    )}
                  </Box>
                ))}
              </Box>

              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  bgcolor: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.14)",
                }}
              >
                <Typography
                  sx={{ fontWeight: 700, mb: 0.75, color: "brand.sky" }}
                >
                  Accès & Stationnement
                </Typography>
                <Typography
                  sx={{
                    fontSize: 14,
                    color: "rgba(255,255,255,0.8)",
                    lineHeight: 1.65,
                  }}
                >
                  Clinique accessible de plain-pied pour les personnes à
                  mobilité réduite et poussettes. Arrivée recommandée 10 minutes
                  avant votre créneau avec votre CIN.
                </Typography>
              </Box>
            </Card>
          </Box>

          <Alert
            severity="info"
            sx={{
              borderRadius: 3,
              bgcolor: "primary.light",
              color: "text.primary",
              border: "1px solid rgba(0,150,57,0.22)",
              "& .MuiAlert-icon": { color: "primary.main" },
            }}
          >
            Pour toute urgence médicale vitale en dehors des horaires
            d’ouverture, veuillez contacter le <strong>15 (SAMU)</strong> ou
            vous orienter vers les urgences hospitalières les plus proches.
          </Alert>
        </Reveal>
      </Container>
    </>
  );
}
