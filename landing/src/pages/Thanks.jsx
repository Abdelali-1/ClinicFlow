import { Link as RouterLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Box, Button, Card, Container, Divider, Typography } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import PageMeta from "../components/PageMeta.jsx";
import { CLINIC_INFO } from "../data/clinicData.js";

const NEXT_STEPS = [
  "Notre équipe d'accueil vérifie vos informations et le créneau souhaité.",
  "Vous recevez une confirmation sous 24 heures ouvrées par téléphone ou email.",
  "Le jour du rendez-vous, présentez votre CIN 10 minutes avant l'heure prévue.",
];

export default function Thanks() {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 7, md: 11 } }}>
      <PageMeta
        title="Demande envoyée"
        description="Confirmation de réception de votre demande de rendez-vous chez ClinicFlow."
        noindex
      />
      <Card
        component={motion.div}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        sx={{
          p: { xs: 3.5, sm: 5 },
          textAlign: "center",
          borderRadius: 4,
          bgcolor: "#FFFFFF",
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <motion.svg
            width="84"
            height="84"
            viewBox="0 0 72 72"
            fill="none"
            aria-hidden="true"
          >
            <motion.circle
              cx="36"
              cy="36"
              r="32"
              stroke="#009639"
              strokeWidth="4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.55 }}
            />
            <motion.path
              d="M22 37l10 10 18-20"
              stroke="#009639"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.45 }}
            />
          </motion.svg>
        </Box>

        <Typography variant="overline" sx={{ color: "secondary.main", display: "block", mt: 2.5 }}>
          Demande enregistrée
        </Typography>
        <Typography variant="h2" sx={{ fontSize: { xs: 30, md: 38 }, mt: 0.5, mb: 1.5, color: "text.primary" }}>
          Merci pour votre confiance
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: 16, lineHeight: 1.7, mb: 3.5 }}>
          Votre demande de rendez-vous a bien été transmise à la clinique. Voici comment se déroulent les prochaines étapes :
        </Typography>

        <Box
          sx={{
            textAlign: "left",
            p: 2.5,
            borderRadius: 3,
            bgcolor: "background.default",
            border: "1px solid",
            borderColor: "divider",
            display: "grid",
            gap: 1.5,
            mb: 3.5,
          }}
        >
          {NEXT_STEPS.map((step) => (
            <Box key={step} sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}>
              <CheckCircleOutlineRoundedIcon sx={{ color: "secondary.main", fontSize: 20, mt: 0.2, flexShrink: 0 }} />
              <Typography sx={{ fontSize: 14, color: "text.primary" }}>{step}</Typography>
            </Box>
          ))}
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Besoin urgent de joindre l’accueil ? Appelez le{" "}
          <Box component="a" href={CLINIC_INFO.phoneHref} sx={{ color: "primary.main", fontWeight: 700 }}>
            {CLINIC_INFO.phoneDisplay}
          </Box>
          .
        </Typography>

        <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", flexWrap: "wrap" }}>
          <Button
            component={RouterLink}
            to="/"
            variant="contained"
            size="large"
            startIcon={<HomeOutlinedIcon />}
          >
            Retour à l’accueil
          </Button>
          <Button
            component={RouterLink}
            to="/guide-patient"
            variant="outlined"
            size="large"
            endIcon={<ArrowForwardIcon />}
          >
            Préparer ma visite
          </Button>
        </Box>
      </Card>
    </Container>
  );
}
