import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Card, Container, Typography } from "@mui/material";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import PageMeta from "../components/PageMeta.jsx";

export default function NotFound() {
  return (
    <Container
      maxWidth="sm"
      sx={{
        minHeight: "65vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 8,
      }}
    >
      <PageMeta
        title="Page introuvable"
        description="La page demandée n'existe pas sur ClinicFlow."
        noindex
      />
      <Card
        sx={{
          width: "100%",
          textAlign: "center",
          p: { xs: 3.5, sm: 5 },
          borderRadius: 4,
          bgcolor: "#FFFFFF",
        }}
      >
        <Typography
          sx={{
            fontFamily: "'Fraunces Variable', Georgia, serif",
            fontSize: 56,
            fontWeight: 700,
            color: "primary.main",
            lineHeight: 1,
            mb: 1.5,
          }}
        >
          404
        </Typography>
        <Typography variant="h4" sx={{ color: "text.primary", mb: 1 }}>
          Page introuvable
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4, lineHeight: 1.65 }}>
          La page demandée n’existe pas ou a été déplacée. Vous pouvez revenir à l’accueil ou prendre rendez-vous directement.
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
            to="/rendez-vous"
            variant="outlined"
            size="large"
            startIcon={<CalendarMonthOutlinedIcon />}
          >
            Prendre rendez-vous
          </Button>
        </Box>
      </Card>
    </Container>
  );
}
