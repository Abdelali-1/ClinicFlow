import { Link as RouterLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Box, Breadcrumbs, Container, Link, Typography } from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";

export default function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbLabel,
  action,
}) {
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        bgcolor: "brand.sage",
        color: "text.primary",
        pt: { xs: 4.5, md: 6.5 },
        pb: { xs: 5.5, md: 7.5 },
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      {/* Subtle SGH sage & mint organic radial accents */}
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          top: -120,
          right: -70,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(0,150,57,0.14) 0%, rgba(0,150,57,0) 70%)",
          pointerEvents: "none",
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          bottom: -140,
          left: "8%",
          width: 340,
          height: 340,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(7,80,86,0.12) 0%, rgba(7,80,86,0) 70%)",
          pointerEvents: "none",
        }}
      />

      <Container maxWidth="lg" sx={{ position: "relative" }}>
        {breadcrumbLabel && (
          <Breadcrumbs
            separator={
              <NavigateNextIcon
                fontSize="small"
                sx={{ color: "rgba(7,80,86,0.55)" }}
              />
            }
            aria-label="Fil d'Ariane"
            sx={{ mb: 2.25 }}
          >
            <Link
              component={RouterLink}
              to="/"
              underline="hover"
              sx={{ color: "secondary.main", fontSize: 13, fontWeight: 600 }}
            >
              Accueil
            </Link>
            <Typography sx={{ color: "text.primary", fontSize: 13, fontWeight: 700 }}>
              {breadcrumbLabel}
            </Typography>
          </Breadcrumbs>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              alignItems: { xs: "flex-start", md: "flex-end" },
              justifyContent: "space-between",
              gap: 3,
            }}
          >
            <Box sx={{ maxWidth: 700 }}>
              {eyebrow && (
                <Typography
                  variant="overline"
                  sx={{
                    color: "secondary.main",
                    display: "block",
                    mb: 0.75,
                    letterSpacing: "0.14em",
                  }}
                >
                  {eyebrow}
                </Typography>
              )}
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: 34, sm: 44, md: 50 },
                  color: "text.primary",
                  mb: description ? 1.75 : 0,
                }}
              >
                {title}
              </Typography>
              {description && (
                <Typography
                  sx={{
                    fontSize: { xs: 16, md: 18 },
                    color: "#334749",
                    lineHeight: 1.65,
                  }}
                >
                  {description}
                </Typography>
              )}
            </Box>

            {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
}
