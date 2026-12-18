import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Divider,
  Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import TranslateOutlinedIcon from "@mui/icons-material/TranslateOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import PageHeader from "../components/PageHeader.jsx";
import PageMeta from "../components/PageMeta.jsx";
import Reveal from "../components/Reveal.jsx";
import { MEDICAL_TEAM } from "../data/clinicData.js";

const FILTERS = [
  "Tous",
  "Médecine Générale",
  "Pédiatrie",
  "Maladies Chroniques",
  "Biologie",
];

export default function Doctors() {
  const [filter, setFilter] = useState("Tous");

  const visibleDoctors = useMemo(() => {
    if (filter === "Tous") return MEDICAL_TEAM;
    return MEDICAL_TEAM.filter((doc) =>
      doc.role.toLowerCase().includes(filter.toLowerCase()),
    );
  }, [filter]);

  return (
    <>
      <PageMeta
        title="Équipe Médicale & Praticiens"
        description="Rencontrez l'équipe médicale pluridisciplinaire de ClinicFlow à Casablanca : médecins généralistes, pédiatres, spécialistes des maladies chroniques et biologie."
      />
      <PageHeader
        eyebrow="Corps médical"
        breadcrumbLabel="Équipe médicale"
        title="Des médecins dédiés à votre écoute"
        description="Une équipe pluridisciplinaire engagée dans une médecine rigoureuse, humaine et coordonnée à Casablanca."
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
            Demander un rendez-vous
          </Button>
        }
      />

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        {/* Editorial Philosophy Banner */}
        <Reveal>
          <Card
            sx={{
              p: { xs: 3, md: 4 },
              mb: 5,
              borderRadius: 4,
              display: "grid",
              gap: { xs: 3, md: 5 },
              alignItems: "center",
              gridTemplateColumns: { xs: "1fr", md: "1.1fr 0.9fr" },
            }}
          >
            <Box>
              <Typography variant="overline" sx={{ color: "secondary.main" }}>
                Collaboration clinique
              </Typography>
              <Typography
                variant="h3"
                sx={{
                  fontSize: { xs: 26, md: 32 },
                  mt: 0.75,
                  mb: 1.5,
                  color: "#0A2540",
                }}
              >
                Un suivi concerté entre praticiens
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ lineHeight: 1.7, mb: 2.5 }}
              >
                Chez ClinicFlow, vos consultations, prélèvements et suivis sont
                centralisés au sein d’une même équipe afin d’éviter les examens
                redondants et d’assurer une prise en charge continue.
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {FILTERS.map((item) => {
                  const active = filter === item;
                  return (
                    <Chip
                      key={item}
                      label={item}
                      clickable
                      onClick={() => setFilter(item)}
                      color={active ? "primary" : "default"}
                      variant={active ? "filled" : "outlined"}
                      sx={{ borderColor: active ? "primary.main" : "divider" }}
                    />
                  );
                })}
              </Box>
            </Box>

            <Box
              component="img"
              src="/team-care.jpg"
              alt="Praticiens ClinicFlow en concertation"
              sx={{
                width: "100%",
                height: { xs: 220, md: 270 },
                objectFit: "cover",
                borderRadius: 3,
                display: "block",
              }}
            />
          </Card>
        </Reveal>

        {/* Doctor Directory Grid */}
        <Box
          component={motion.div}
          layout
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
          }}
        >
          <AnimatePresence mode="popLayout">
            {visibleDoctors.map((doc) => (
              <motion.div
                key={doc.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
              >
                <Card
                  sx={{
                    p: { xs: 3, md: 3.5 },
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 4,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 2.5,
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 62,
                        height: 62,
                        bgcolor: doc.accent,
                        fontWeight: 700,
                        fontSize: 20,
                      }}
                    >
                      {doc.initials}
                    </Avatar>
                    <Box>
                      <Typography variant="h5" sx={{ color: "#0A2540" }}>
                        {doc.name}
                      </Typography>
                      <Typography
                        sx={{
                          color: "primary.main",
                          fontWeight: 600,
                          fontSize: 14.5,
                        }}
                      >
                        {doc.role}
                      </Typography>
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.5,
                          mt: 0.35,
                          color: "text.secondary",
                          fontSize: 12.5,
                        }}
                      >
                        <VerifiedOutlinedIcon
                          sx={{ fontSize: 15, color: "secondary.main" }}
                        />
                        {doc.experience}
                      </Box>
                    </Box>
                  </Box>

                  <Typography
                    color="text.secondary"
                    sx={{ lineHeight: 1.7, mb: 2.5, flexGrow: 1 }}
                  >
                    {doc.focus}
                  </Typography>

                  <Box
                    sx={{
                      display: "grid",
                      gap: 1.25,
                      mb: 2.5,
                      fontSize: 13.5,
                      color: "text.secondary",
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <SchoolOutlinedIcon
                        sx={{ fontSize: 18, color: "primary.main" }}
                      />
                      <span>{doc.credentials}</span>
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                      }}
                    >
                      <TranslateOutlinedIcon
                        sx={{ fontSize: 18, color: "primary.main" }}
                      />
                      <span>Langues :</span>
                      {doc.languages.map((lang) => (
                        <Chip
                          key={lang}
                          label={lang}
                          size="small"
                          sx={{ bgcolor: "#F1F5F9" }}
                        />
                      ))}
                    </Box>
                  </Box>

                  <Divider sx={{ mb: 2 }} />

                  <Button
                    component={RouterLink}
                    to={`/rendez-vous`}
                    variant="outlined"
                    fullWidth
                    endIcon={<ArrowForwardIcon />}
                  >
                    Demander un rendez-vous
                  </Button>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </Box>
      </Container>
    </>
  );
}
