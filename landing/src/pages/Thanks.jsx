import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Box, Button, Container, Typography } from "@mui/material";

export default function Thanks() {
  return (
    <Container
      maxWidth="sm"
      sx={{ py: { xs: 8, md: 12 }, textAlign: "center" }}
    >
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
          stroke="#1f7a4d"
          strokeWidth="4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6 }}
        />
        <motion.path
          d="M22 37l10 10 18-20"
          stroke="#1f7a4d"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: 0.5 }}
        />
      </motion.svg>

      <Typography
        variant="h2"
        sx={{ fontSize: { xs: 34, md: 44 }, mt: 3, mb: 1.5 }}
      >
        Demande envoyée
      </Typography>
      <Typography color="text.secondary" sx={{ fontSize: 18, mb: 4 }}>
        Votre demande de rendez-vous a bien été reçue. Notre équipe va vérifier
        vos informations et examiner votre demande. Vous serez contacté(e) dès
        que votre rendez-vous sera confirmé. Merci de votre confiance.
      </Typography>
      <Box>
        <Button
          component={Link}
          to="/"
          variant="contained"
          size="large"
          sx={{ px: 4 }}
        >
          Retour à l’accueil
        </Button>
      </Box>
    </Container>
  );
}
