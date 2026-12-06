import { Link as RouterLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Box, Button, Card, Container, Divider, Typography } from "@mui/material";
import MedicalServicesOutlinedIcon from "@mui/icons-material/MedicalServicesOutlined";
import ChildCareOutlinedIcon from "@mui/icons-material/ChildCareOutlined";
import BiotechOutlinedIcon from "@mui/icons-material/BiotechOutlined";
import VaccinesOutlinedIcon from "@mui/icons-material/VaccinesOutlined";
import MonitorHeartOutlinedIcon from "@mui/icons-material/MonitorHeartOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import Reveal from "../components/Reveal.jsx";

const SERVICES = [
  [MedicalServicesOutlinedIcon, "Consultation générale", "Un médecin à l’écoute pour tous vos besoins de santé."],
  [ChildCareOutlinedIcon, "Pédiatrie", "Suivi et soins adaptés aux enfants, de la naissance à l’adolescence."],
  [BiotechOutlinedIcon, "Analyses et prélèvements", "Résultats rapides, sans file d’attente."],
  [VaccinesOutlinedIcon, "Vaccination", "Calendrier vaccinal enfants et adultes."],
  [MonitorHeartOutlinedIcon, "Maladies chroniques", "Diabète, tension, asthme : un suivi régulier."],
  [FactCheckOutlinedIcon, "Suivi et contrôle", "Bilans de santé et rendez-vous de contrôle."],
];

const STEPS = [
  ["01", "Remplissez le formulaire", "Vos informations et le créneau souhaité, en 2 minutes."],
  ["02", "Nous confirmons", "La clinique valide votre demande et vous prévient."],
  ["03", "Vous venez", "Présentez votre CIN à l’accueil le jour du rendez-vous."],
];

const HOURS = [
  ["Lundi – Vendredi", "09:00 – 18:00"],
  ["Samedi", "09:00 – 13:00"],
  ["Dimanche", "Fermé"],
];

const FACTS = [
  ["2 min", "pour remplir le formulaire"],
  ["0 appel", "tout se fait en ligne"],
  ["SMS", "rappel si vous l’acceptez"],
];

const list = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const Eyebrow = ({ children }) => (
  <Typography variant="overline" sx={{ color: "secondary.main", fontWeight: 800, letterSpacing: ".14em" }}>
    {children}
  </Typography>
);

export default function Home() {
  return (
    <>
      {/* HERO */}
      <Box sx={{ position: "relative", overflow: "hidden" }}>
        <Box
          aria-hidden
          sx={{
            position: "absolute", top: -160, right: -140, width: 520, height: 520, borderRadius: "50%",
            bgcolor: "primary.main", opacity: 0.06,
          }}
        />
        <Container maxWidth="lg" sx={{ position: "relative", py: { xs: 6, md: 11 } }}>
          <Box sx={{ display: "grid", gap: { xs: 5, md: 8 }, alignItems: "center", gridTemplateColumns: { xs: "1fr", md: "1.15fr .85fr" } }}>
            <motion.div variants={list} initial="hidden" animate="show">
              <motion.div variants={item}><Eyebrow>Clinique médicale · Casablanca</Eyebrow></motion.div>

              <motion.div variants={item}>
                <Typography variant="h1" sx={{ fontSize: { xs: 40, sm: 52, md: 64 }, mt: 1, mb: 3 }}>
                  Votre santé mérite un rendez-vous{" "}
                  <Box component="span" sx={{ color: "primary.main", fontStyle: "italic" }}>simple.</Box>
                </Typography>
              </motion.div>

              <motion.div variants={item}>
                <Typography sx={{ fontSize: 18, color: "text.secondary", maxWidth: 520, mb: 4 }}>
                  Demandez un rendez-vous en ligne, sans appel et sans attente. Notre équipe confirme votre créneau rapidement.
                </Typography>
              </motion.div>

              <motion.div variants={item}>
                <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 5 }}>
                  <Button component={RouterLink} to="/rendez-vous" variant="contained" size="large"
                    endIcon={<ArrowForwardIcon />} sx={{ px: 3.5, py: 1.5 }}>
                    Demander un rendez-vous
                  </Button>
                  <Button component="a" href="#services" variant="outlined" size="large" sx={{ px: 3, py: 1.5 }}>
                    Nos services
                  </Button>
                </Box>
              </motion.div>

              <motion.div variants={item}>
                <Box sx={{ display: "flex", gap: { xs: 3, sm: 5 }, flexWrap: "wrap" }}>
                  {FACTS.map(([big, small]) => (
                    <Box key={big}>
                      <Typography sx={{ fontFamily: "'Fraunces Variable', serif", fontSize: 28, fontWeight: 700, color: "primary.main", lineHeight: 1 }}>
                        {big}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">{small}</Typography>
                    </Box>
                  ))}
                </Box>
              </motion.div>
            </motion.div>

            <motion.aside
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Card sx={{ bgcolor: "primary.main", color: "#fff", p: { xs: 3, sm: 4 }, borderRadius: 4, boxShadow: "0 24px 60px -24px rgba(15,82,87,.55)" }}>
                <Typography variant="h5" sx={{ mb: 3 }}>Horaires d’ouverture</Typography>
                <Box sx={{ display: "grid" }}>
                  {HOURS.map(([day, time], i) => (
                    <Box key={day}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", py: 1.75 }}>
                        <Typography sx={{ opacity: 0.8 }}>{day}</Typography>
                        <Typography fontWeight={700} sx={{ color: time === "Fermé" ? "#ffb48a" : "#fff" }}>{time}</Typography>
                      </Box>
                      {i < HOURS.length - 1 && <Divider sx={{ borderColor: "rgba(255,255,255,.18)" }} />}
                    </Box>
                  ))}
                </Box>
                <Box sx={{ mt: 3, p: 2, borderRadius: 3, bgcolor: "rgba(255,255,255,.1)", display: "flex", alignItems: "center", gap: 1.5 }}>
                  <PhoneOutlinedIcon />
                  <Box>
                    <Typography variant="caption" sx={{ opacity: 0.8, display: "block" }}>Urgence, appelez le</Typography>
                    <Typography component="a" href="tel:+212522000000" fontWeight={800}
                      sx={{ color: "#fff", textDecoration: "none", fontSize: 18 }}>
                      0522 00 00 00
                    </Typography>
                  </Box>
                </Box>
              </Card>
            </motion.aside>
          </Box>
        </Container>
      </Box>

      {/* SERVICES */}
      <Container id="services" maxWidth="lg" sx={{ py: { xs: 6, md: 9 }, scrollMarginTop: 80 }}>
        <Reveal>
          <Eyebrow>Nos services</Eyebrow>
          <Typography variant="h2" sx={{ fontSize: { xs: 30, md: 42 }, mt: 0.5, mb: 5, maxWidth: 560 }}>
            Des soins complets, au même endroit
          </Typography>
        </Reveal>

        <Box
          component={motion.div}
          variants={list} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}
          sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", sm: "repeat(2,1fr)", md: "repeat(3,1fr)" } }}
        >
          {SERVICES.map(([Icon, title, text]) => (
            <motion.div key={title} variants={item}>
              <Card
                variant="outlined"
                sx={{
                  p: 3, height: "100%", borderRadius: 3, transition: "all .25s",
                  "&:hover": { transform: "translateY(-4px)", borderColor: "primary.main", boxShadow: "0 18px 40px -22px rgba(15,82,87,.45)" },
                }}
              >
                <Box sx={{ width: 48, height: 48, borderRadius: 2.5, bgcolor: "primary.light", color: "primary.main", display: "grid", placeItems: "center", mb: 2 }}>
                  <Icon />
                </Box>
                <Typography variant="h6" sx={{ mb: 0.75 }}>{title}</Typography>
                <Typography color="text.secondary">{text}</Typography>
              </Card>
            </motion.div>
          ))}
        </Box>
      </Container>

      {/* STEPS */}
      <Box sx={{ bgcolor: "#fff", borderTop: "1px solid", borderBottom: "1px solid", borderColor: "divider" }}>
        <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
          <Reveal>
            <Eyebrow>Comment ça marche</Eyebrow>
            <Typography variant="h2" sx={{ fontSize: { xs: 30, md: 42 }, mt: 0.5, mb: 5 }}>
              Trois étapes, c’est tout
            </Typography>
          </Reveal>

          <Box sx={{ display: "grid", gap: 4, gridTemplateColumns: { xs: "1fr", md: "repeat(3,1fr)" } }}>
            {STEPS.map(([n, title, text], i) => (
              <Reveal key={n} delay={i * 0.12}>
                <Box sx={{ borderTop: "2px solid", borderColor: "primary.main", pt: 2.5 }}>
                  <Typography sx={{ fontFamily: "'Fraunces Variable', serif", fontSize: 44, fontWeight: 600, color: "secondary.main", lineHeight: 1 }}>
                    {n}
                  </Typography>
                  <Typography variant="h6" sx={{ mt: 1.5, mb: 0.75 }}>{title}</Typography>
                  <Typography color="text.secondary">{text}</Typography>
                </Box>
              </Reveal>
            ))}
          </Box>
        </Container>
      </Box>

      {/* CTA */}
      <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 9 } }}>
        <Reveal>
          <Box
            sx={{
              bgcolor: "primary.main", color: "#fff", borderRadius: 4, p: { xs: 4, md: 6 },
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 3, flexWrap: "wrap",
            }}
          >
            <Box>
              <Typography variant="h3" sx={{ fontSize: { xs: 26, md: 34 } }}>Prêt à prendre rendez-vous ?</Typography>
              <Typography sx={{ opacity: 0.8, mt: 0.5 }}>Cela prend moins de deux minutes.</Typography>
            </Box>
            <Button component={RouterLink} to="/rendez-vous" size="large" endIcon={<ArrowForwardIcon />}
              sx={{ bgcolor: "#fff", color: "primary.main", px: 3.5, py: 1.5, "&:hover": { bgcolor: "#f1ede2" } }}>
              Commencer
            </Button>
          </Box>
        </Reveal>
      </Container>
    </>
  );
}