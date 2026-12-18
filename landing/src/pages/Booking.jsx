import { useMemo, useState } from "react";
import {
  Link as RouterLink,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PageHeader from "../components/PageHeader.jsx";
import PageMeta from "../components/PageMeta.jsx";
import {
  bookingSchema,
  getAvailableSlots,
  maxDateStr,
  todayStr,
} from "../validation.js";
import { mapServerErrors, sendRequest, toPayload } from "../api.js";
import {
  CLINIC_INFO,
  OPENING_HOURS,
  SERVICES_CATALOG,
} from "../data/clinicData.js";

const getWeekday = (date) => {
  if (!date) return null;
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

const openPicker = (e) => {
  try {
    e.currentTarget.showPicker?.();
  } catch {
    /* native calendar button remains usable */
  }
};

const EMPTY = {
  fullName: "",
  cin: "",
  email: "",
  phone: "",
  birthDate: "",
  address: "",
  date: "",
  time: "",
  reason: "",
  notes: "",
  website: "",
};

const gridSx = {
  display: "grid",
  gridTemplateColumns: {
    xs: "1fr",
    sm: "repeat(2, minmax(0, 1fr))",
  },
  gap: 2,
};

function SectionTitle({ n, title, subtitle }) {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.75, mb: 3 }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: "50%",
          bgcolor: "primary.main",
          color: "#FFFFFF",
          display: "grid",
          placeItems: "center",
          fontWeight: 800,
          fontSize: 15,
          flexShrink: 0,
          mt: 0.25,
        }}
      >
        {n}
      </Box>
      <Box>
        <Typography variant="h5" sx={{ color: "#0A2540" }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

const REASON_SUGGESTIONS = SERVICES_CATALOG.map((s) => s.bookingReason);

export default function Booking() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialReason = searchParams.get("motif") || "";

  const [values, setValues] = useState(() => ({
    ...EMPTY,
    reason: initialReason.slice(0, 255),
  }));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [sending, setSending] = useState(false);

  const availableSlots = useMemo(
    () => getAvailableSlots(values.date),
    [values.date],
  );
  const morningSlots = useMemo(
    () => availableSlots.filter((s) => s < "13:00"),
    [availableSlots],
  );
  const afternoonSlots = useMemo(
    () => availableSlots.filter((s) => s >= "13:00"),
    [availableSlots],
  );

  const errorsOf = (data) => {
    const result = bookingSchema.safeParse(data);
    const output = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (!output[key]) output[key] = issue.message;
      }
    }
    return output;
  };

  const handleChange = (name) => (event) => {
    const value = event.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError("");
  };

  const fieldProps = (name) => ({
    id: name,
    name,
    value: values[name] ?? "",
    onChange: (e) => {
      const { value } = e.target;
      setValues((prev) => ({ ...prev, [name]: value }));
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
      setServerError("");
    },
    onBlur: () => {
      const fieldError = errorsOf(values)[name];
      setErrors((prev) => ({ ...prev, [name]: fieldError }));
    },
    error: Boolean(errors[name]),
    helperText: errors[name] || " ",
    fullWidth: true,
  });

  const submit = async (event) => {
    event.preventDefault();
    setServerError("");

    const result = bookingSchema.safeParse(values);

    if (!result.success) {
      const validationErrors = errorsOf(values);
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      document.getElementById(firstKey)?.focus();
      return;
    }

    setErrors({});
    setSending(true);

    try {
      await sendRequest(toPayload(result.data));
      navigate("/merci", { replace: true });
    } catch (err) {
      if (err.status === 400 && err.details) {
        const serverErrors = mapServerErrors(err.details);
        setErrors(serverErrors);
        const firstKey = Object.keys(serverErrors)[0];
        document.getElementById(firstKey)?.focus();
      } else if (err.status === 429) {
        setServerError("Trop de demandes. Réessayez plus tard.");
      } else if (err.status) {
        setServerError("Une erreur est survenue. Réessayez dans un instant.");
      } else {
        setServerError(
          "Impossible de joindre le serveur. Vérifiez votre connexion.",
        );
      }
    } finally {
      setSending(false);
    }
  };

  const weekday = getWeekday(values.date);

  return (
    <>
      <PageMeta
        title="Prendre Rendez-vous en Ligne"
        description="Demandez votre rendez-vous médical en ligne chez ClinicFlow à Casablanca en 2 minutes. Confirmation rapide sous 24 heures ouvrées."
      />
      <PageHeader
        eyebrow="Rendez-vous en ligne"
        breadcrumbLabel="Prendre rendez-vous"
        title="Demande de rendez-vous"
        description="Complétez ce formulaire en 2 minutes. Notre équipe médicale examine votre demande et vous confirme votre créneau sous 24 h."
      />

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
        <Box
          sx={{
            display: "grid",
            gap: { xs: 4, lg: 5 },
            alignItems: "start",
            gridTemplateColumns: { xs: "1fr", lg: "1.45fr 0.75fr" },
          }}
        >
          {/* MAIN FORM */}
          <Box
            component="form"
            onSubmit={submit}
            noValidate
            sx={{ position: "relative" }}
          >
            {/* 1. PATIENT INFORMATION */}
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2.5, sm: 4 },
                mb: 3,
                borderRadius: 4,
                bgcolor: "#FFFFFF",
              }}
            >
              <SectionTitle
                n="1"
                title="Identité du patient"
                subtitle="Informations nécessaires à la création ou mise à jour de votre dossier."
              />

              <Box sx={gridSx}>
                <TextField
                  {...fieldProps("fullName")}
                  label="Nom complet *"
                  autoComplete="name"
                  slotProps={{ htmlInput: { maxLength: 120 } }}
                />

                <TextField
                  {...fieldProps("cin")}
                  label="CIN *"
                  autoComplete="off"
                  placeholder="Ex : AB123456"
                  slotProps={{ htmlInput: { maxLength: 20 } }}
                />

                <TextField
                  {...fieldProps("phone")}
                  label="Téléphone *"
                  type="tel"
                  autoComplete="tel"
                  placeholder="06 12 34 56 78"
                  slotProps={{ htmlInput: { maxLength: 25 } }}
                />

                <TextField
                  {...fieldProps("email")}
                  label="Email (optionnel)"
                  type="email"
                  autoComplete="email"
                  helperText={
                    errors.email ||
                    "Pour recevoir la confirmation écrite de votre rendez-vous"
                  }
                  slotProps={{ htmlInput: { maxLength: 254 } }}
                />

                <TextField
                  {...fieldProps("birthDate")}
                  label="Date de naissance *"
                  type="date"
                  autoComplete="bday"
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { max: todayStr(), onClick: openPicker },
                  }}
                />

                <TextField
                  {...fieldProps("address")}
                  label="Adresse (optionnel)"
                  autoComplete="street-address"
                  slotProps={{ htmlInput: { maxLength: 255 } }}
                />
              </Box>
            </Paper>

            {/* 2. APPOINTMENT DETAILS */}
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2.5, sm: 4 },
                mb: 3,
                borderRadius: 4,
                bgcolor: "#FFFFFF",
              }}
            >
              <SectionTitle
                n="2"
                title="Date, créneau et motif"
                subtitle="Sélectionnez le jour souhaité puis choisissez un horaire disponible."
              />

              <Box sx={{ mb: 2.5 }}>
                <TextField
                  {...fieldProps("date")}
                  label="Date souhaitée *"
                  type="date"
                  required
                  onChange={(e) => {
                    const date = e.target.value;
                    const day = getWeekday(date);
                    const slots = getAvailableSlots(date);

                    setValues((prev) => ({
                      ...prev,
                      date,
                      time: slots.includes(prev.time) ? prev.time : "",
                    }));

                    setErrors((prev) => ({
                      ...prev,
                      date:
                        day === 0
                          ? "La clinique est fermée le dimanche."
                          : undefined,
                      time: undefined,
                    }));

                    setServerError("");
                  }}
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: {
                      min: todayStr(),
                      max: maxDateStr(),
                      onClick: openPicker,
                    },
                  }}
                />
              </Box>

              {/* Interactive Time Slot Picker */}
              <Box
                id="time"
                tabIndex={-1}
                sx={{
                  p: 2.5,
                  mb: 3,
                  borderRadius: 3,
                  bgcolor: "#F6F8FB",
                  border: "1px solid",
                  borderColor: errors.time ? "error.main" : "divider",
                  outline: "none",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 1.5,
                  }}
                >
                  <Typography
                    sx={{ fontWeight: 700, fontSize: 14.5, color: "#0A2540" }}
                  >
                    Créneau horaire souhaité *
                  </Typography>
                  {values.time && (
                    <Chip
                      label={`Sélectionné : ${values.time}`}
                      size="small"
                      color="primary"
                    />
                  )}
                </Box>

                {!values.date ? (
                  <Typography variant="body2" color="text.secondary">
                    Choisissez d’abord une date ci-dessus pour afficher les
                    créneaux disponibles.
                  </Typography>
                ) : weekday === 0 ? (
                  <Alert severity="warning" sx={{ borderRadius: 2 }}>
                    La clinique est fermée le dimanche. Sélectionnez un autre
                    jour (lundi au samedi).
                  </Alert>
                ) : (
                  <Box sx={{ display: "grid", gap: 2 }}>
                    {morningSlots.length > 0 && (
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            color: "text.secondary",
                            display: "block",
                            mb: 1,
                          }}
                        >
                          Matin (09:00 – 12:30)
                        </Typography>
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                          {morningSlots.map((slot) => {
                            const selected = values.time === slot;
                            return (
                              <Button
                                key={slot}
                                type="button"
                                size="small"
                                variant={selected ? "contained" : "outlined"}
                                onClick={() => {
                                  setValues((prev) => ({
                                    ...prev,
                                    time: slot,
                                  }));
                                  setErrors((prev) => ({
                                    ...prev,
                                    time: undefined,
                                  }));
                                  setServerError("");
                                }}
                                sx={{
                                  minWidth: 74,
                                  bgcolor: selected
                                    ? "primary.main"
                                    : "#FFFFFF",
                                  borderColor: selected
                                    ? "primary.main"
                                    : "divider",
                                  color: selected ? "#FFFFFF" : "#0A2540",
                                }}
                              >
                                {slot}
                              </Button>
                            );
                          })}
                        </Box>
                      </Box>
                    )}

                    {afternoonSlots.length > 0 && (
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            color: "text.secondary",
                            display: "block",
                            mb: 1,
                          }}
                        >
                          Après-midi (13:00 – 17:30)
                        </Typography>
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                          {afternoonSlots.map((slot) => {
                            const selected = values.time === slot;
                            return (
                              <Button
                                key={slot}
                                type="button"
                                size="small"
                                variant={selected ? "contained" : "outlined"}
                                onClick={() => {
                                  setValues((prev) => ({
                                    ...prev,
                                    time: slot,
                                  }));
                                  setErrors((prev) => ({
                                    ...prev,
                                    time: undefined,
                                  }));
                                  setServerError("");
                                }}
                                sx={{
                                  minWidth: 74,
                                  bgcolor: selected
                                    ? "primary.main"
                                    : "#FFFFFF",
                                  borderColor: selected
                                    ? "primary.main"
                                    : "divider",
                                  color: selected ? "#FFFFFF" : "#0A2540",
                                }}
                              >
                                {slot}
                              </Button>
                            );
                          })}
                        </Box>
                      </Box>
                    )}
                  </Box>
                )}

                {errors.time && (
                  <Typography
                    color="error"
                    variant="caption"
                    sx={{ display: "block", mt: 1.5, fontWeight: 600 }}
                  >
                    {errors.time}
                  </Typography>
                )}
              </Box>

              {/* Quick Reason Suggestions */}
              <Box sx={{ mb: 1.5 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    display: "block",
                    mb: 1,
                  }}
                >
                  Suggestions rapides de motif :
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {REASON_SUGGESTIONS.map((item) => (
                    <Chip
                      key={item}
                      label={item}
                      size="small"
                      clickable
                      onClick={() => {
                        setValues((prev) => ({ ...prev, reason: item }));
                        setErrors((prev) => ({ ...prev, reason: undefined }));
                      }}
                      color={values.reason === item ? "primary" : "default"}
                      variant={values.reason === item ? "filled" : "outlined"}
                      sx={{
                        borderColor:
                          values.reason === item ? "primary.main" : "divider",
                      }}
                    />
                  ))}
                </Box>
              </Box>

              <TextField
                {...fieldProps("reason")}
                label="Motif de la consultation *"
                placeholder="Ex : consultation générale, pédiatrie, contrôle, vaccination"
                sx={{ mt: 1 }}
                slotProps={{ htmlInput: { maxLength: 255 } }}
              />

              <TextField
                {...fieldProps("notes")}
                label="Précisions utiles pour le médecin (optionnel)"
                multiline
                rows={3}
                placeholder="Symptômes récents, disponibilités alternatives, demandes particulières..."
                slotProps={{ htmlInput: { maxLength: 1000 } }}
              />
            </Paper>

            {/* HONEYPOT */}
            <Box
              aria-hidden="true"
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "1px",
                height: "1px",
                margin: "-1px",
                padding: 0,
                overflow: "hidden",
                clipPath: "inset(50%)",
                whiteSpace: "nowrap",
                border: 0,
                opacity: 0,
                pointerEvents: "none",
              }}
            >
              <label>
                Ne pas remplir
                <input
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={handleChange("website")}
                />
              </label>
            </Box>

            {/* SERVER ERROR */}
            <AnimatePresence>
              {serverError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <Alert severity="error" sx={{ mb: 2.5, borderRadius: 3 }}>
                    {serverError}
                  </Alert>
                </motion.div>
              )}
            </AnimatePresence>

            {/* SUBMIT */}
            <Button
              component={motion.button}
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={sending}
              whileTap={{ scale: 0.985 }}
              endIcon={!sending ? <ArrowForwardIcon /> : null}
              sx={{ py: 1.75, fontSize: 16, borderRadius: 3 }}
            >
              {sending ? (
                <>
                  <CircularProgress
                    size={20}
                    color="inherit"
                    sx={{ mr: 1.25 }}
                  />
                  Envoi de votre demande...
                </>
              ) : (
                "Envoyer ma demande de rendez-vous"
              )}
            </Button>
          </Box>

          {/* STICKY SUMMARY SIDEBAR */}
          <Box
            sx={{
              position: { lg: "sticky" },
              top: { lg: 100 },
              display: "grid",
              gap: 3,
            }}
          >
            <Card sx={{ p: 3.5, borderRadius: 4, bgcolor: "#FFFFFF" }}>
              <Typography variant="overline" sx={{ color: "primary.main" }}>
                Récapitulatif
              </Typography>
              <Typography variant="h5" sx={{ color: "#0A2540", mb: 2.5 }}>
                Votre demande
              </Typography>

              <Box sx={{ display: "grid", gap: 1.75, fontSize: 14 }}>
                <Box
                  sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}
                >
                  <CalendarMonthOutlinedIcon
                    sx={{ fontSize: 19, color: "primary.main", mt: 0.2 }}
                  />
                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block" }}
                    >
                      Date souhaitée
                    </Typography>
                    <Typography sx={{ fontWeight: 700, color: "#0A2540" }}>
                      {values.date || "Non sélectionnée"}
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}
                >
                  <AccessTimeOutlinedIcon
                    sx={{ fontSize: 19, color: "primary.main", mt: 0.2 }}
                  />
                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block" }}
                    >
                      Créneau horaire
                    </Typography>
                    <Typography sx={{ fontWeight: 700, color: "#0A2540" }}>
                      {values.time || "À choisir"}
                    </Typography>
                  </Box>
                </Box>

                <Divider />

                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block" }}
                  >
                    Motif
                  </Typography>
                  <Typography sx={{ fontWeight: 600, color: "#0A2540" }}>
                    {values.reason || "Non précisé"}
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  mt: 3,
                  p: 2,
                  borderRadius: 2.5,
                  bgcolor: "#EBF3FE",
                  display: "flex",
                  gap: 1.25,
                }}
              >
                <BadgeOutlinedIcon
                  sx={{ color: "primary.main", fontSize: 20, mt: 0.2 }}
                />
                <Typography
                  sx={{ fontSize: 13, color: "#0A2540", lineHeight: 1.55 }}
                >
                  <strong>Rappel :</strong> présentez votre CIN à l’accueil le
                  jour du rendez-vous.
                </Typography>
              </Box>
            </Card>

            <Card
              sx={{
                p: 3.5,
                borderRadius: 4,
                bgcolor: "#0A2540",
                color: "#FFFFFF",
              }}
            >
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}
              >
                <VerifiedUserOutlinedIcon
                  sx={{ color: "#7CC4FA", fontSize: 20 }}
                />
                <Typography variant="h6">Horaires & Assistance</Typography>
              </Box>
              <Box
                sx={{
                  display: "grid",
                  gap: 0.75,
                  fontSize: 13.5,
                  color: "rgba(255,255,255,0.8)",
                  mb: 2.5,
                }}
              >
                {OPENING_HOURS.map(({ day, hours }) => (
                  <Box
                    key={day}
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>{day}</span>
                    <strong
                      style={{
                        color: hours === "Fermé" ? "#FCA5A5" : "#FFFFFF",
                      }}
                    >
                      {hours}
                    </strong>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ borderColor: "rgba(255,255,255,0.14)", mb: 2 }} />

              <Typography
                sx={{ fontSize: 13, color: "rgba(255,255,255,0.75)", mb: 1.25 }}
              >
                Besoin d’un créneau urgent ou d’aide ?
              </Typography>
              <Button
                component="a"
                href={CLINIC_INFO.phoneHref}
                variant="outlined"
                fullWidth
                startIcon={<PhoneOutlinedIcon />}
                sx={{
                  color: "#FFFFFF",
                  borderColor: "rgba(255,255,255,0.3)",
                  "&:hover": {
                    borderColor: "#FFFFFF",
                    bgcolor: "rgba(255,255,255,0.08)",
                  },
                }}
              >
                {CLINIC_INFO.phoneDisplay}
              </Button>
              <Button
                component={RouterLink}
                to="/guide-patient"
                size="small"
                fullWidth
                sx={{ mt: 1, color: "#93C5FD" }}
              >
                Consulter le guide patient
              </Button>
            </Card>
          </Box>
        </Box>
      </Container>
    </>
  );
}
