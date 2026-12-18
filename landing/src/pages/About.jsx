import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Card, Container, Typography } from "@mui/material";
import HearingOutlinedIcon from "@mui/icons-material/HearingOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import BoltOutlinedIcon from "@mui/icons-material/BoltOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PageHeader from "../components/PageHeader.jsx";
import PageMeta from "../components/PageMeta.jsx";
import Reveal from "../components/Reveal.jsx";
import { CLINIC_INFO, MEDICAL_CLINIC_SCHEMA, QUALITY_METRICS } from "../data/clinicData.js";

const VALUES = [
  {
    icon: HearingOutlinedIcon,
    title: "Écoute attentive",
    text: "Chaque patient est reçu avec du temps, de la bienveillance et des explications claires.",
  },
  {
    icon: VerifiedUserOutlinedIcon,
    title: "Rigueur clinique",
    text: "Des protocoles de soins structurés et des dossiers médicaux tenus avec précision.",
  },
  {
    icon: BoltOutlinedIcon,
    title: "Parcours simplifié",
    text: "Une prise de rendez-vous en ligne fluide, sans attente téléphonique inutile.",
  },
  {
    icon: LockOutlinedIcon,
    title: "Confidentialité",
    text: "Vos informations personnelles servent uniquement à l'organisation de votre prise en charge.",
  },
];

const INFO_CARDS = [
  {
    icon: PlaceOutlinedIcon,
    label: "Localisation",
    value: CLINIC_INFO.address,
  },
  {
    icon: ScheduleOutlinedIcon,
    label: "Horaires d'ouverture",
    value: "Lun – Ven 09:00 – 18:00 · Sam 09:00 – 13:00",
  },
  {
    icon: PhoneOutlinedIcon,
    label: "Téléphone accueil",
    value: CLINIC_INFO.phoneDisplay,
    href: CLINIC_INFO.phoneHref,
  },
];

export default function About() {
  return (
    <>
      <PageMeta
        title="À Propos & Engagements"
        description="Découvrez ClinicFlow à Casablanca : notre mission médicale, nos engagements d'écoute et de rigueur, et nos coordonnées."
        schema={MEDICAL_CLINIC_SCHEMA}
      />
      <PageHeader
        eyebrow="Notre établissement"
        breadcrumbLabel="À propos"
        title="À propos de ClinicFlow"
        description="Une clinique médicale à taille humaine à Casablanca, conçue pour réunir exigence clinique et simplicité d'accès."
      />

      {/* Mission & Facility */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        <Reveal>
          <Box
            sx={{
              display: "grid",
              gap: { xs: 4, md: 6 },
              alignItems: "center",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            }}
          >
            <Box>
              <Typography
                variant="overline"
                sx={{ color: "secondary.main", display: "block" }}
              >
                Notre mission
              </Typography>
              <Typography
                variant="h2"
                sx={{ fontSize: { xs: 30, md: 40 }, mt: 0.75, mb: 2.5 }}
              >
                Placer le patient au cœur de chaque décision
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mb: 2, lineHeight: 1.75 }}
              >
                Nous voulons que chaque patient trouve un médecin à l’écoute, un
                créneau clair et une équipe qui répond rapidement. La clinique
                réunit consultation générale, pédiatrie, analyses, vaccination
                et suivi des maladies chroniques au même endroit.
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mb: 3.5, lineHeight: 1.75 }}
              >
                Vous transmettez votre demande en ligne en deux minutes, notre
                coordination la valide sous 24 heures, et vous êtes accueilli(e)
                sereinement le jour J.
              </Typography>

              <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
                <Button
                  component={RouterLink}
                  to="/rendez-vous"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                >
                  Demander un rendez-vous
                </Button>
                <Button
                  component={RouterLink}
                  to="/equipe"
                  variant="outlined"
                  size="large"
                >
                  Découvrir l’équipe
                </Button>
              </Box>
            </Box>

            <Box
              component="img"
              src="/about.jpg"
              alt="Intérieur moderne et lumineux de la clinique ClinicFlow à Casablanca"
              sx={{
                width: "100%",
                height: { xs: 280, md: 400 },
                objectFit: "cover",
                borderRadius: 4,
                display: "block",
                boxShadow: "0 24px 50px -22px rgba(10, 37, 64, 0.28)",
              }}
            />
          </Box>
        </Reveal>

        {/* Key Numbers */}
        <Box
          sx={{
            mt: 7,
            p: { xs: 3, md: 4 },
            borderRadius: 4,
            bgcolor: "#FFFFFF",
            border: "1px solid",
            borderColor: "divider",
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
          }}
        >
          {QUALITY_METRICS.map(({ value, label }) => (
            <Box key={value}>
              <Typography
                sx={{
                  fontFamily: "'Fraunces Variable', Georgia, serif",
                  fontSize: 32,
                  fontWeight: 700,
                  color: "primary.main",
                }}
              >
                {value}
              </Typography>
              <Typography color="text.secondary" sx={{ fontSize: 13.5 }}>
                {label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>

      {/* Values */}
      <Box
        sx={{
          bgcolor: "#FFFFFF",
          borderTop: "1px solid",
          borderBottom: "1px solid",
          borderColor: "divider",
          py: { xs: 6, md: 9 },
        }}
      >
        <Container maxWidth="lg">
          <Reveal>
            <Typography
              variant="overline"
              sx={{ color: "secondary.main", display: "block" }}
            >
              Nos valeurs
            </Typography>
            <Typography
              variant="h2"
              sx={{ fontSize: { xs: 30, md: 40 }, mt: 0.75, mb: 4 }}
            >
              Nos engagements envers chaque patient
            </Typography>

            <Box
              sx={{
                display: "grid",
                gap: 3,
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                  md: "repeat(4, 1fr)",
                },
              }}
            >
              {VALUES.map((val) => {
                const Icon = val.icon;
                return (
                  <Card
                    key={val.title}
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      borderTop: "3px solid",
                      borderTopColor: "primary.main",
                      height: "100%",
                    }}
                  >
                    <Box
                      sx={{
                        width: 46,
                        height: 46,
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
                    <Typography
                      variant="h6"
                      sx={{ mb: 0.75, color: "text.primary" }}
                    >
                      {val.title}
                    </Typography>
                    <Typography
                      color="text.secondary"
                      sx={{ fontSize: 14.5, lineHeight: 1.65 }}
                    >
                      {val.text}
                    </Typography>
                  </Card>
                );
              })}
            </Box>
          </Reveal>
        </Container>
      </Box>

      {/* Practical Info */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        <Reveal>
          <Typography
            variant="overline"
            sx={{ color: "secondary.main", display: "block" }}
          >
            Coordonnées
          </Typography>
          <Typography
            variant="h2"
            sx={{ fontSize: { xs: 30, md: 40 }, mt: 0.75, mb: 4 }}
          >
            Nous trouver à Casablanca
          </Typography>

          <Box
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
            }}
          >
            {INFO_CARDS.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.label}
                  sx={{ p: 3, borderRadius: 3.5, display: "flex", gap: 2 }}
                >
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
                    <Icon />
                  </Box>
                  <Box>
                    <Typography
                      sx={{ fontWeight: 700, color: "text.primary", mb: 0.5 }}
                    >
                      {item.label}
                    </Typography>
                    {item.href ? (
                      <Typography
                        component="a"
                        href={item.href}
                        sx={{
                          color: "primary.main",
                          fontWeight: 700,
                          textDecoration: "none",
                        }}
                      >
                        {item.value}
                      </Typography>
                    ) : (
                      <Typography
                        color="text.secondary"
                        sx={{ fontSize: 14.5 }}
                      >
                        {item.value}
                      </Typography>
                    )}
                  </Box>
                </Card>
              );
            })}
          </Box>
        </Reveal>
      </Container>
    </>
  );
}
