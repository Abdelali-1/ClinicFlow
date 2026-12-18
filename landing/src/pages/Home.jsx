import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Box,
  Button,
  Card,
  Chip,
  Container,
  Divider,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import Reveal from "../components/Reveal.jsx";
import PageMeta from "../components/PageMeta.jsx";
import {
  CLINIC_INFO,
  MEDICAL_CLINIC_SCHEMA,
  MEDICAL_TEAM,
  OPENING_HOURS,
  PATIENT_STEPS,
  QUALITY_METRICS,
  SERVICES_CATALOG,
} from "../data/clinicData.js";
import { getServiceIcon } from "../data/serviceIcons.js";

const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const staggerItem = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const QUICK_TOPICS = [
  "Consultation générale",
  "Pédiatrie",
  "Analyses",
  "Vaccination",
  "Diabète & tension",
];

function SectionEyebrow({ children, light = false }) {
  return (
    <Typography
      variant="overline"
      sx={{
        color: light ? "brand.sky" : "secondary.main",
        fontWeight: 800,
        letterSpacing: "0.14em",
        display: "block",
      }}
    >
      {children}
    </Typography>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/services?q=${encodeURIComponent(trimmed)}` : "/services");
  };

  return (
    <>
      <PageMeta
        title="Accueil · Centre Médical Pluridisciplinaire"
        description="Prenez rendez-vous en ligne chez ClinicFlow à Casablanca : médecine générale, pédiatrie, analyses, vaccination et suivi des maladies chroniques."
        schema={MEDICAL_CLINIC_SCHEMA}
      />
      {/* 1. EDITORIAL CLINICAL HERO (Mayo Clinic inspired) */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          bgcolor: "brand.midnight",
          color: "#FFFFFF",
          py: { xs: 7, md: 10 },
        }}
      >
        {/* Subtle background photo texture */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url(/about.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: 0.16,
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            background: (t) => t.palette.brand.heroOverlay,
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative" }}>
          <Box
            sx={{
              display: "grid",
              gap: { xs: 5, md: 6 },
              alignItems: "center",
              gridTemplateColumns: { xs: "1fr", lg: "1.2fr 0.8fr" },
            }}
          >
            {/* Left Editorial Content */}
            <motion.div variants={staggerContainer} initial="hidden" animate="show">
              <motion.div variants={staggerItem}>
                <Box
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.5,
                    py: 0.6,
                    mb: 2.5,
                    borderRadius: 99,
                    bgcolor: "rgba(255,255,255,0.09)",
                    border: "1px solid rgba(255,255,255,0.16)",
                  }}
                >
                  <LocalHospitalOutlinedIcon sx={{ fontSize: 16, color: "brand.sky" }} />
                  <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#E8F3EE" }}>
                    {CLINIC_INFO.tagline} · Casablanca
                  </Typography>
                </Box>
              </motion.div>

              <motion.div variants={staggerItem}>
                <Typography
                  variant="h1"
                  sx={{
                    fontSize: { xs: 36, sm: 48, md: 58 },
                    color: "#FFFFFF",
                    mb: 2.5,
                  }}
                >
                  Des soins attentifs, un rendez-vous{" "}
                  <Box component="span" sx={{ color: "brand.sky", fontStyle: "italic" }}>
                    simple et rapide.
                  </Box>
                </Typography>
              </motion.div>

              <motion.div variants={staggerItem}>
                <Typography
                  sx={{
                    fontSize: { xs: 16.5, md: 18 },
                    color: "rgba(255,255,255,0.82)",
                    maxWidth: 560,
                    lineHeight: 1.68,
                    mb: 3.5,
                  }}
                >
                  Médecine générale, pédiatrie, prélèvements et suivi chronique réunis sous un même toit. Demandez votre créneau en ligne sans attente téléphonique.
                </Typography>
              </motion.div>

              {/* Mayo-style Search Bar */}
              <motion.div variants={staggerItem}>
                <Box
                  component="form"
                  onSubmit={handleSearch}
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: 1.25,
                    maxWidth: 560,
                    mb: 2,
                  }}
                >
                  <TextField
                    fullWidth
                    size="medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher un soin, symptôme ou analyse..."
                    aria-label="Rechercher un service médical"
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchRoundedIcon sx={{ color: "text.secondary" }} />
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        bgcolor: "#FFFFFF",
                        borderRadius: 2.5,
                      },
                    }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    sx={{
                      px: 3,
                      py: 1.6,
                      whiteSpace: "nowrap",
                    }}
                  >
                    Rechercher
                  </Button>
                </Box>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 4 }}>
                  {QUICK_TOPICS.map((topic) => (
                    <Chip
                      key={topic}
                      label={topic}
                      size="small"
                      clickable
                      onClick={() =>
                        navigate(`/services?q=${encodeURIComponent(topic)}`)
                      }
                      sx={{
                        bgcolor: "rgba(255,255,255,0.10)",
                        color: "#E8F3EE",
                        border: "1px solid rgba(255,255,255,0.16)",
                        "&:hover": {
                          bgcolor: "rgba(255,255,255,0.20)",
                          color: "#FFFFFF",
                        },
                      }}
                    />
                  ))}
                </Box>
              </motion.div>

              <motion.div variants={staggerItem}>
                <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
                  <Button
                    component={RouterLink}
                    to="/rendez-vous"
                    variant="contained"
                    size="large"
                    startIcon={<CalendarMonthOutlinedIcon />}
                    endIcon={<ArrowForwardIcon />}
                    sx={{
                      px: 3.25,
                      py: 1.5,
                      background: "#FFFFFF",
                      color: "secondary.main",
                      "&:hover": {
                        background: "#D4E9E2",
                        color: "secondary.main",
                      },
                    }}
                  >
                    Prendre rendez-vous
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/services"
                    variant="outlined"
                    size="large"
                    sx={{
                      px: 3,
                      py: 1.5,
                      color: "#FFFFFF",
                      borderColor: "rgba(255,255,255,0.35)",
                      "&:hover": {
                        borderColor: "#FFFFFF",
                        bgcolor: "rgba(255,255,255,0.08)",
                      },
                    }}
                  >
                    Découvrir nos pôles
                  </Button>
                </Box>
              </motion.div>
            </motion.div>

            {/* Right Clinical Portal Card */}
            <motion.aside
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <Card
                sx={{
                  bgcolor: "#FFFFFF",
                  color: "text.primary",
                  p: { xs: 3, sm: 3.5 },
                  borderRadius: 4,
                  boxShadow: "0 28px 60px -20px rgba(4, 15, 29, 0.55)",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2.5 }}>
                  <Box>
                    <Typography variant="overline" sx={{ color: "primary.main", fontSize: 11 }}>
                      Accueil Patient
                    </Typography>
                    <Typography variant="h5" sx={{ color: "text.primary" }}>
                      Accès rapide & Horaires
                    </Typography>
                  </Box>
                  <Chip
                    label="Ouvert 6j/7"
                    size="small"
                    sx={{
                      bgcolor: "secondary.light",
                      color: "secondary.dark",
                      fontWeight: 700,
                    }}
                  />
                </Box>

                <Box sx={{ display: "grid", gap: 0.5, mb: 2.5 }}>
                  {OPENING_HOURS.map(({ day, hours, closed }, idx) => (
                    <Box key={day}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", py: 1.25 }}>
                        <Typography sx={{ fontSize: 14, color: "text.secondary" }}>{day}</Typography>
                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: closed ? "error.main" : "text.primary",
                          }}
                        >
                          {hours}
                        </Typography>
                      </Box>
                      {idx < OPENING_HOURS.length - 1 && <Divider />}
                    </Box>
                  ))}
                </Box>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: "background.default",
                    border: "1px solid",
                    borderColor: "divider",
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mb: 2.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: 2,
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
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      Accueil & Urgences cliniques
                    </Typography>
                    <Typography
                      component="a"
                      href={CLINIC_INFO.phoneHref}
                      sx={{
                        fontWeight: 800,
                        fontSize: 17,
                        color: "text.primary",
                        textDecoration: "none",
                        "&:hover": { color: "primary.main" },
                      }}
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: "grid", gap: 1 }}>
                  <Button
                    component={RouterLink}
                    to="/rendez-vous"
                    variant="contained"
                    fullWidth
                    endIcon={<ArrowForwardIcon />}
                  >
                    Demander un rendez-vous
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/guide-patient"
                    variant="text"
                    fullWidth
                    sx={{ color: "text.secondary" }}
                  >
                    Consulter le guide du patient
                  </Button>
                </Box>
              </Card>
            </motion.aside>
          </Box>
        </Container>
      </Box>

      {/* 2. TRUST METRICS BAR */}
      <Box sx={{ bgcolor: "#FFFFFF", borderBottom: "1px solid", borderColor: "divider" }}>
        <Container maxWidth="lg" sx={{ py: { xs: 3.5, md: 4.5 } }}>
          <Box
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
            }}
          >
            {QUALITY_METRICS.map(({ value, label }, idx) => (
              <Reveal key={value} delay={idx * 0.06}>
                <Box
                  sx={{
                    borderLeft: { md: idx > 0 ? "1px solid" : "none" },
                    borderColor: "divider",
                    pl: { md: idx > 0 ? 3 : 0 },
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: "'Fraunces Variable', Georgia, serif",
                      fontSize: { xs: 28, md: 34 },
                      fontWeight: 700,
                      color: "primary.main",
                      lineHeight: 1.1,
                    }}
                  >
                    {value}
                  </Typography>
                  <Typography sx={{ fontSize: 13.5, color: "text.secondary", mt: 0.5 }}>
                    {label}
                  </Typography>
                </Box>
              </Reveal>
            ))}
          </Box>
        </Container>
      </Box>

      {/* 3. SPECIALTIES & CARE PATHWAYS */}
      <Container id="services" maxWidth="lg" sx={{ py: { xs: 7, md: 10 }, scrollMarginTop: 90 }}>
        <Reveal>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              alignItems: { xs: "flex-start", md: "flex-end" },
              justifyContent: "space-between",
              gap: 2,
              mb: 5,
            }}
          >
            <Box>
              <SectionEyebrow>Pôles de soins</SectionEyebrow>
              <Typography variant="h2" sx={{ fontSize: { xs: 30, md: 42 }, mt: 0.75, maxWidth: 620 }}>
                Des soins complets et coordonnés au même endroit
              </Typography>
            </Box>
            <Button
              component={RouterLink}
              to="/services"
              variant="outlined"
              endIcon={<ArrowForwardIcon />}
              sx={{ flexShrink: 0 }}
            >
              Tous les services en détail
            </Button>
          </Box>
        </Reveal>

        <Box
          component={motion.div}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          sx={{
            display: "grid",
            gap: 2.5,
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
          }}
        >
          {SERVICES_CATALOG.map((service) => {
            const Icon = getServiceIcon(service.id);
            return (
              <motion.div key={service.id} variants={staggerItem}>
                <Card
                  sx={{
                    p: 3,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 3.5,
                    bgcolor: "#FFFFFF",
                    transition: "transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      borderColor: "primary.main",
                      boxShadow: "0 20px 38px -18px rgba(10, 37, 64, 0.22)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 2.25,
                    }}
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
                      }}
                    >
                      <Icon />
                    </Box>
                    <Chip
                      label={service.category}
                      size="small"
                      sx={{ bgcolor: "brand.sage", color: "secondary.main", fontSize: 11.5 }}
                    />
                  </Box>

                  <Typography variant="h6" sx={{ mb: 1, color: "text.primary" }}>
                    {service.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ fontSize: 14.5, lineHeight: 1.65, mb: 2.5, flexGrow: 1 }}>
                    {service.shortDesc}
                  </Typography>

                  <Divider sx={{ mb: 2 }} />

                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.6, color: "text.secondary", fontSize: 12.5 }}>
                      <AccessTimeOutlinedIcon sx={{ fontSize: 15 }} />
                      {service.duration}
                    </Box>
                    <Button
                      component={RouterLink}
                      to={`/rendez-vous`}
                      size="small"
                      endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
                      sx={{ fontWeight: 700, px: 1 }}
                    >
                      Réserver
                    </Button>
                  </Box>
                </Card>
              </motion.div>
            );
          })}
        </Box>
      </Container>

      {/* 4. PATIENT JOURNEY (3 STEPS) */}
      <Box
        sx={{
          bgcolor: "#FFFFFF",
          borderTop: "1px solid",
          borderBottom: "1px solid",
          borderColor: "divider",
          py: { xs: 7, md: 10 },
        }}
      >
        <Container maxWidth="lg">
          <Reveal>
            <SectionEyebrow>Parcours patient</SectionEyebrow>
            <Typography variant="h2" sx={{ fontSize: { xs: 30, md: 42 }, mt: 0.75, mb: 5 }}>
              Comment se déroule votre rendez-vous
            </Typography>
          </Reveal>

          <Box
            sx={{
              display: "grid",
              gap: 3.5,
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
            }}
          >
            {PATIENT_STEPS.map((step, i) => (
              <Reveal key={step.number} delay={i * 0.1}>
                <Box
                  sx={{
                    p: 3.5,
                    height: "100%",
                    borderRadius: 3.5,
                    bgcolor: "background.default",
                    border: "1px solid",
                    borderColor: "divider",
                    borderTop: "3px solid",
                    borderTopColor: "primary.main",
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: "'Fraunces Variable', Georgia, serif",
                      fontSize: 40,
                      fontWeight: 700,
                      color: "primary.main",
                      lineHeight: 1,
                    }}
                  >
                    {step.number}
                  </Typography>
                  <Typography variant="h6" sx={{ mt: 2, mb: 1, color: "text.primary" }}>
                    {step.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ fontSize: 14.5, lineHeight: 1.65 }}>
                    {step.description}
                  </Typography>
                </Box>
              </Reveal>
            ))}
          </Box>
        </Container>
      </Box>

      {/* 5. MEDICAL TEAM PREVIEW (Mayo editorial split band) */}
      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 10 } }}>
        <Reveal>
          <Box
            sx={{
              display: "grid",
              gap: { xs: 4, md: 6 },
              alignItems: "center",
              gridTemplateColumns: { xs: "1fr", md: "0.95fr 1.05fr" },
            }}
          >
            <Box sx={{ position: "relative" }}>
              <Box
                component="img"
                src="/team-care.jpg"
                alt="Médecins de la clinique ClinicFlow en concertation"
                sx={{
                  width: "100%",
                  height: { xs: 280, md: 410 },
                  objectFit: "cover",
                  borderRadius: 4,
                  display: "block",
                  boxShadow: "0 24px 50px -22px rgba(10, 37, 64, 0.3)",
                }}
              />
              <Card
                sx={{
                  position: { xs: "static", sm: "absolute" },
                  bottom: 18,
                  left: 18,
                  right: 18,
                  mt: { xs: 2, sm: 0 },
                  p: 2,
                  borderRadius: 3,
                  bgcolor: "rgba(255,255,255,0.96)",
                  backdropFilter: "blur(8px)",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    bgcolor: "secondary.light",
                    color: "secondary.main",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <GroupsOutlinedIcon />
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: 14, color: "text.primary" }}>
                    Approche médicale concertée
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>
                    Médecins généralistes, pédiatres et biologistes réunis
                  </Typography>
                </Box>
              </Card>
            </Box>

            <Box>
              <SectionEyebrow>Notre équipe médicale</SectionEyebrow>
              <Typography variant="h2" sx={{ fontSize: { xs: 30, md: 40 }, mt: 0.75, mb: 2 }}>
                Des praticiens expérimentés, à votre écoute
              </Typography>
              <Typography color="text.secondary" sx={{ fontSize: 16, lineHeight: 1.7, mb: 3 }}>
                Inspirée par les standards des grands centres hospitaliers, notre clinique privilégie le temps d’échange, la clarté du diagnostic et la continuité des soins.
              </Typography>

              <Box sx={{ display: "grid", gap: 1.5, mb: 3.5 }}>
                {MEDICAL_TEAM.slice(0, 3).map((doc) => (
                  <Box
                    key={doc.id}
                    sx={{
                      p: 1.75,
                      borderRadius: 2.5,
                      bgcolor: "#FFFFFF",
                      border: "1px solid",
                      borderColor: "divider",
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        borderRadius: "50%",
                        bgcolor: doc.accent,
                        color: "#FFFFFF",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 700,
                        fontSize: 14,
                        flexShrink: 0,
                      }}
                    >
                      {doc.initials}
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 15, color: "text.primary" }}>
                        {doc.name}
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                        {doc.role} · {doc.experience}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>

              <Button
                component={RouterLink}
                to="/equipe"
                variant="outlined"
                size="large"
                endIcon={<ArrowForwardIcon />}
              >
                Rencontrer toute l’équipe
              </Button>
            </Box>
          </Box>
        </Reveal>
      </Container>

      {/* 6. PATIENT PREPARATION STRIP (SGH warm peach card accent) */}
      <Box sx={{ bgcolor: "brand.peach", borderTop: "1px solid", borderBottom: "1px solid", borderColor: "divider" }}>
        <Container maxWidth="lg" sx={{ py: { xs: 5, md: 6 } }}>
          <Reveal>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                alignItems: { xs: "flex-start", md: "center" },
                justifyContent: "space-between",
                gap: 3,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2.5,
                    bgcolor: "#FFFFFF",
                    color: "primary.main",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <MenuBookOutlinedIcon />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ color: "text.primary", mb: 0.75 }}>
                    Préparez votre visite sereinement
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 1, sm: 2.5 }, color: "text.secondary", fontSize: 14 }}>
                    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.6 }}>
                      <CheckCircleOutlineRoundedIcon sx={{ fontSize: 17, color: "primary.main" }} />
                      Apportez votre CIN
                    </Box>
                    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.6 }}>
                      <CheckCircleOutlineRoundedIcon sx={{ fontSize: 17, color: "primary.main" }} />
                      Arrivez 10 min avant le créneau
                    </Box>
                    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.6 }}>
                      <CheckCircleOutlineRoundedIcon sx={{ fontSize: 17, color: "primary.main" }} />
                      Confirmation sous 24 h
                    </Box>
                  </Box>
                </Box>
              </Box>

              <Button
                component={RouterLink}
                to="/guide-patient"
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                sx={{ flexShrink: 0 }}
              >
                Voir le guide patient
              </Button>
            </Box>
          </Reveal>
        </Container>
      </Box>

      {/* 7. FINAL CONVERSION BANNER */}
      <Container maxWidth="lg" sx={{ pt: { xs: 7, md: 9 } }}>
        <Reveal>
          <Box
            sx={{
              background: (t) => t.palette.brand.midnightGradient,
              color: "#FFFFFF",
              borderRadius: 4,
              p: { xs: 4, md: 6 },
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 3,
              flexWrap: "wrap",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Box
              aria-hidden
              sx={{
                position: "absolute",
                right: -60,
                top: -60,
                width: 240,
                height: 240,
                borderRadius: "50%",
                bgcolor: "rgba(0,150,57,0.28)",
              }}
            />
            <Box sx={{ position: "relative", maxWidth: 560 }}>
              <Typography variant="overline" sx={{ color: "brand.sky" }}>
                Rendez-vous en ligne
              </Typography>
              <Typography variant="h3" sx={{ fontSize: { xs: 26, md: 34 }, mt: 0.5, mb: 1 }}>
                Prêt à planifier votre consultation ?
              </Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: 15.5 }}>
                Complétez votre demande en moins de 2 minutes. Notre équipe vous confirme votre créneau rapidement.
              </Typography>
            </Box>

            <Box sx={{ position: "relative", display: "flex", gap: 1.5, flexWrap: "wrap" }}>
              <Button
                component={RouterLink}
                to="/rendez-vous"
                size="large"
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  background: "#FFFFFF",
                  color: "secondary.main",
                  px: 3.5,
                  py: 1.5,
                  "&:hover": { background: "#D4E9E2", color: "secondary.main" },
                }}
              >
                Demander un rendez-vous
              </Button>
              <Button
                component="a"
                href={CLINIC_INFO.phoneHref}
                size="large"
                variant="outlined"
                startIcon={<VerifiedUserOutlinedIcon />}
                sx={{
                  color: "#FFFFFF",
                  borderColor: "rgba(255,255,255,0.3)",
                  "&:hover": { borderColor: "#FFFFFF", bgcolor: "rgba(255,255,255,0.08)" },
                }}
              >
                {CLINIC_INFO.phoneDisplay}
              </Button>
            </Box>
          </Box>
        </Reveal>
      </Container>
    </>
  );
}
