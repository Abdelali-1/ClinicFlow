import { Link as RouterLink } from "react-router-dom";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  Container,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PageHeader from "../components/PageHeader.jsx";
import PageMeta from "../components/PageMeta.jsx";
import Reveal from "../components/Reveal.jsx";
import { CLINIC_INFO, PATIENT_FAQS } from "../data/clinicData.js";

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: PATIENT_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

const CHECKLIST = [
  {
    icon: BadgeOutlinedIcon,
    title: "Pièces à présenter",
    items: [
      "Carte d'Identité Nationale (CIN) obligatoire",
      "Carnet de santé et de vaccination (pour les enfants)",
      "Carte de mutuelle ou d'assurance le cas échéant",
    ],
  },
  {
    icon: AssignmentOutlinedIcon,
    title: "Dossier médical utile",
    items: [
      "Ordonnances et traitements actuellement suivis",
      "Résultats d'analyses biologiques récents",
      "Comptes rendus d'imagerie ou d'hospitalisation",
    ],
  },
  {
    icon: ScheduleOutlinedIcon,
    title: "Organisation le jour J",
    items: [
      "Présentez-vous 10 minutes avant l'heure confirmée",
      "Prévenez par téléphone en cas d'empêchement",
      "Jeûne requis uniquement sur indication médicale",
    ],
  },
];

export default function PatientGuide() {
  return (
    <>
      <PageMeta
        title="Guide du Patient & Questions Fréquentes"
        description="Préparez votre consultation chez ClinicFlow à Casablanca : pièces à apporter (CIN), confirmation sous 24h, urgences et réponses aux questions fréquentes."
        schema={FAQ_SCHEMA}
      />
      <PageHeader
        eyebrow="Informations pratiques"
        breadcrumbLabel="Guide patient"
        title="Préparer votre visite à la clinique"
        description="Toutes les réponses essentielles pour vivre votre consultation dans les meilleures conditions."
        action={
          <Button
            component={RouterLink}
            to="/rendez-vous"
            variant="contained"
            size="large"
            endIcon={<ArrowForwardIcon />}
            sx={{
              bgcolor: "#FFFFFF",
              color: "#0A2540",
              "&:hover": { bgcolor: "#EBF3FE", color: "#0A2540" },
            }}
          >
            Prendre rendez-vous
          </Button>
        }
      />

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        {/* Checklist Grid */}
        <Reveal>
          <Typography
            variant="overline"
            sx={{ color: "secondary.main", display: "block" }}
          >
            Check-list patient
          </Typography>
          <Typography
            variant="h2"
            sx={{ fontSize: { xs: 28, md: 38 }, mt: 0.5, mb: 4 }}
          >
            Les 3 points clés avant de venir
          </Typography>

          <Box
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
              mb: 7,
            }}
          >
            {CHECKLIST.map((group) => {
              const Icon = group.icon;
              return (
                <Card
                  key={group.title}
                  sx={{ p: 3.5, borderRadius: 4, height: "100%" }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2.5,
                      bgcolor: "primary.light",
                      color: "primary.main",
                      display: "grid",
                      placeItems: "center",
                      mb: 2,
                    }}
                  >
                    <Icon />
                  </Box>
                  <Typography variant="h6" sx={{ mb: 1.5, color: "#0A2540" }}>
                    {group.title}
                  </Typography>
                  <Box
                    component="ul"
                    sx={{
                      m: 0,
                      pl: 2.25,
                      display: "grid",
                      gap: 1,
                      color: "text.secondary",
                      fontSize: 14.5,
                    }}
                  >
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </Box>
                </Card>
              );
            })}
          </Box>
        </Reveal>

        {/* Emergency Notice */}
        <Reveal delay={0.05}>
          <Alert
            severity="info"
            sx={{
              mb: 7,
              p: 2.5,
              borderRadius: 3,
              bgcolor: "#EBF3FE",
              color: "#0A2540",
              border: "1px solid rgba(11,99,206,0.22)",
              "& .MuiAlert-icon": { color: "primary.main" },
            }}
          >
            <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
              Information sur les urgences médicales
            </Typography>
            <Typography sx={{ fontSize: 14.5 }}>
              En cas d’urgence vitale (douleur thoracique, détresse
              respiratoire, traumatisme grave), composez immédiatement le{" "}
              <strong>15 (SAMU)</strong> ou dirigez-vous vers le service
              d’urgences hospitalières le plus proche. Pour toute demande
              urgente aux heures d’ouverture, appelez notre accueil au{" "}
              <Box
                component="a"
                href={CLINIC_INFO.phoneHref}
                sx={{ color: "primary.main", fontWeight: 700 }}
              >
                {CLINIC_INFO.phoneDisplay}
              </Box>
              .
            </Typography>
          </Alert>
        </Reveal>

        {/* FAQ Accordion */}
        <Reveal delay={0.1}>
          <Box sx={{ maxWidth: 860 }}>
            <Typography
              variant="overline"
              sx={{ color: "secondary.main", display: "block" }}
            >
              Questions fréquentes
            </Typography>
            <Typography
              variant="h2"
              sx={{ fontSize: { xs: 28, md: 38 }, mt: 0.5, mb: 3.5 }}
            >
              Vos interrogations les plus courantes
            </Typography>

            <Box sx={{ display: "grid", gap: 1.5 }}>
              {PATIENT_FAQS.map((faq, idx) => (
                <Accordion
                  key={faq.question}
                  defaultExpanded={idx === 0}
                  disableGutters
                  elevation={0}
                  sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: "12px !important",
                    overflow: "hidden",
                    "&:before": { display: "none" },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon color="primary" />}
                    sx={{ px: 3, py: 1 }}
                  >
                    <Typography
                      sx={{ fontWeight: 700, color: "#0A2540", fontSize: 15.5 }}
                    >
                      {faq.question}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: 3, pb: 2.5, pt: 0 }}>
                    <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                      {faq.answer}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>

            <Box sx={{ mt: 5, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
              <Button
                component={RouterLink}
                to="/rendez-vous"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
              >
                Planifier mon rendez-vous
              </Button>
              <Button
                component="a"
                href={CLINIC_INFO.phoneHref}
                variant="outlined"
                size="large"
                startIcon={<PhoneOutlinedIcon />}
              >
                Appeler l’accueil
              </Button>
            </Box>
          </Box>
        </Reveal>
      </Container>
    </>
  );
}
