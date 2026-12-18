import { useMemo, useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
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
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ClearRoundedIcon from "@mui/icons-material/ClearRounded";
import PageHeader from "../components/PageHeader.jsx";
import PageMeta from "../components/PageMeta.jsx";
import Reveal from "../components/Reveal.jsx";
import { SERVICES_CATALOG } from "../data/clinicData.js";
import { getServiceIcon } from "../data/serviceIcons.js";

const CATEGORIES = ["Tous", ...new Set(SERVICES_CATALOG.map((s) => s.category))];

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState("Tous");

  const handleQueryChange = (value) => {
    setQuery(value);
    if (value.trim()) {
      setSearchParams({ q: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICES_CATALOG.filter((service) => {
      const matchesCategory =
        selectedCategory === "Tous" || service.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const searchable = [
        service.title,
        service.category,
        service.shortDesc,
        service.longDesc,
        ...service.symptoms,
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [query, selectedCategory]);

  return (
    <>
      <PageMeta
        title="Soins & Services Médicaux"
        description="Découvrez nos pôles médicaux à Casablanca : consultation générale, pédiatrie, analyses et prélèvements, vaccination et suivi des maladies chroniques."
      />
      <PageHeader
        eyebrow="Soins & Spécialités"
        breadcrumbLabel="Soins & Services"
        title="Nos pôles médicaux et examens"
        description="Explorez nos spécialités, les motifs pris en charge et les conseils de préparation avant votre consultation."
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

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
        {/* Search & Category Filter Bar */}
        <Card
          sx={{
            p: { xs: 2.5, md: 3 },
            mb: 5,
            borderRadius: 3.5,
            bgcolor: "#FFFFFF",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gap: 2.5,
              alignItems: "center",
              gridTemplateColumns: { xs: "1fr", md: "1fr auto" },
            }}
          >
            <TextField
              fullWidth
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Filtrer par spécialité, symptôme ou examen (ex : pédiatrie, diabète, bilan...)"
              aria-label="Filtrer les services"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                  endAdornment: query ? (
                    <InputAdornment position="end">
                      <Button
                        size="small"
                        onClick={() => handleQueryChange("")}
                        sx={{ minWidth: 0, p: 0.5, color: "text.secondary" }}
                        aria-label="Effacer la recherche"
                      >
                        <ClearRoundedIcon fontSize="small" />
                      </Button>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />

            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              {filteredServices.length} service{filteredServices.length > 1 ? "s" : ""} affiché
              {filteredServices.length > 1 ? "s" : ""}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2.5 }}>
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <Chip
                  key={category}
                  label={category}
                  clickable
                  onClick={() => setSelectedCategory(category)}
                  color={active ? "primary" : "default"}
                  variant={active ? "filled" : "outlined"}
                  sx={{
                    fontWeight: 600,
                    borderColor: active ? "primary.main" : "divider",
                  }}
                />
              );
            })}
          </Box>
        </Card>

        {/* Filtered Results */}
        {filteredServices.length === 0 ? (
          <Card sx={{ p: 5, textAlign: "center", borderRadius: 4 }}>
            <Typography variant="h5" sx={{ mb: 1, color: "#0A2540" }}>
              Aucun service ne correspond à « {query} »
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Vous pouvez réinitialiser les filtres ou décrire directement votre besoin lors de la prise de rendez-vous.
            </Typography>
            <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5, flexWrap: "wrap" }}>
              <Button
                variant="outlined"
                onClick={() => {
                  handleQueryChange("");
                  setSelectedCategory("Tous");
                }}
              >
                Tout afficher
              </Button>
              <Button component={RouterLink} to="/rendez-vous" variant="contained">
                Demander un rendez-vous
              </Button>
            </Box>
          </Card>
        ) : (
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
              {filteredServices.map((service) => {
                const Icon = getServiceIcon(service.id);
                return (
                  <motion.div
                    key={service.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Card
                      id={service.id}
                      sx={{
                        p: { xs: 3, md: 3.5 },
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        borderRadius: 4,
                        scrollMarginTop: 100,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 2,
                          mb: 2,
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.75 }}>
                          <Box
                            sx={{
                              width: 50,
                              height: 50,
                              borderRadius: 3,
                              bgcolor: "primary.light",
                              color: "primary.main",
                              display: "grid",
                              placeItems: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Icon />
                          </Box>
                          <Box>
                            <Typography variant="caption" sx={{ color: "secondary.main", fontWeight: 700, textTransform: "uppercase" }}>
                              {service.category}
                            </Typography>
                            <Typography variant="h5" sx={{ color: "#0A2540" }}>
                              {service.title}
                            </Typography>
                          </Box>
                        </Box>

                        <Chip
                          icon={<AccessTimeOutlinedIcon sx={{ fontSize: 15 }} />}
                          label={service.duration}
                          size="small"
                          sx={{ bgcolor: "#F1F5F9" }}
                        />
                      </Box>

                      <Typography color="text.secondary" sx={{ lineHeight: 1.7, mb: 2.5 }}>
                        {service.longDesc}
                      </Typography>

                      <Typography variant="subtitle2" sx={{ color: "#0A2540", mb: 1 }}>
                        Motifs fréquents :
                      </Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 2.5 }}>
                        {service.symptoms.map((sym) => (
                          <Chip
                            key={sym}
                            label={sym}
                            size="small"
                            variant="outlined"
                            sx={{ borderColor: "divider", bgcolor: "#FAFCFF" }}
                          />
                        ))}
                      </Box>

                      <Box
                        sx={{
                          mt: "auto",
                          p: 1.75,
                          borderRadius: 2.5,
                          bgcolor: "#F6F8FB",
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 1.25,
                          mb: 2.5,
                        }}
                      >
                        <InfoOutlinedIcon sx={{ fontSize: 18, color: "primary.main", mt: 0.2 }} />
                        <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                          <strong>Préparation :</strong> {service.preparation}
                        </Typography>
                      </Box>

                      <Divider sx={{ mb: 2 }} />

                      <Button
                        component={RouterLink}
                        to={`/rendez-vous?motif=${encodeURIComponent(service.bookingReason)}`}
                        variant="contained"
                        fullWidth
                        endIcon={<ArrowForwardIcon />}
                      >
                        Prendre rendez-vous pour ce service
                      </Button>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </Box>
        )}

        {/* Help strip */}
        <Reveal delay={0.1}>
          <Box
            sx={{
              mt: 6,
              p: { xs: 3, md: 4 },
              borderRadius: 4,
              bgcolor: "#EBF3FE",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="h6" sx={{ color: "#0A2540" }}>
                Vous hésitez sur le motif de consultation ?
              </Typography>
              <Typography color="text.secondary" sx={{ fontSize: 14.5 }}>
                Sélectionnez « Consultation générale » ou appelez notre accueil pour être orienté(e).
              </Typography>
            </Box>
            <Button component={RouterLink} to="/contact" variant="outlined">
              Contacter l’accueil
            </Button>
          </Box>
        </Reveal>
      </Container>
    </>
  );
}
