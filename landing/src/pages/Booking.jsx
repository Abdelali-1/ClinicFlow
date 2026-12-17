import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import {
  bookingSchema,
  maxDateStr,
  todayStr,
  getAvailableSlots,
} from "../validation.js";
import { mapServerErrors, sendRequest, toPayload } from "../api.js";

const getWeekday = (date) => {
  if (!date) return null;

  const [year, month, day] = date.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

// opens the calendar when the user clicks anywhere in a date field
const openPicker = (e) => {
  try {
    e.currentTarget.showPicker?.();
  } catch {
    /* browser without showPicker: the native icon still works */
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
  website: "", // honeypot
};

const gridSx = {
  display: "grid",
  gridTemplateColumns: {
    xs: "1fr",
    sm: "repeat(2, minmax(0, 1fr))",
  },
  gap: 2,
};

const inputSx = {
  "& .MuiInputBase-root": {
    backgroundColor: "#fff",
    color: "#222",
  },
  "& .MuiInputBase-input": {
    color: "#222 !important",
    WebkitTextFillColor: "#222 !important",
    opacity: 1,
  },
  "& .MuiInputBase-input::placeholder": {
    color: "#777",
    opacity: 1,
  },
  "& .MuiInputLabel-root": {
    color: "#555",
  },
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "#cbd5e1",
  },
  "& .MuiInputBase-input:-webkit-autofill": {
    WebkitTextFillColor: "#222 !important",
    transition: "background-color 9999s ease-in-out 0s",
  },
  "& input[type='date']": {
    colorScheme: "light",
  },
  "& input::-webkit-calendar-picker-indicator": {
    opacity: 1,
    cursor: "pointer",
  },
};

function SectionTitle({ n, children }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: "50%",
          bgcolor: "secondary.main",
          color: "#fff",
          display: "grid",
          placeItems: "center",
          fontWeight: 800,
          flexShrink: 0,
        }}
      >
        {n}
      </Box>
      <Typography variant="h5" fontWeight={700}>
        {children}
      </Typography>
    </Box>
  );
}

export default function Booking() {
  const navigate = useNavigate();

  const [values, setValues] = useState({ ...EMPTY });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [sending, setSending] = useState(false);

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

  // used by the honeypot
  const handleChange = (name) => (event) => {
    const value = event.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError("");
  };

  const props = (name) => ({
    id: name,
    name,
    value: values[name] ?? "",
    onChange: (e) => {
      const { value } = e.target;
      setValues((prev) => ({ ...prev, [name]: value }));
    },
    onBlur: () => {
      const fieldError = errorsOf(values)[name];
      setErrors((prev) => ({ ...prev, [name]: fieldError }));
    },
    error: Boolean(errors[name]),
    helperText: errors[name] || " ",
    fullWidth: true,
    sx: inputSx,
  });

  const submit = async (event) => {
    event.preventDefault();
    setServerError("");

    const result = bookingSchema.safeParse(values);

    if (!result.success) {
      const validationErrors = errorsOf(values);
      setErrors(validationErrors);
      document.getElementById(Object.keys(validationErrors)[0])?.focus();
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
        document.getElementById(Object.keys(serverErrors)[0])?.focus();
      } 
      else if (err.status === 429) {
        setServerError("Trop de demandes. Réessayez plus tard.");
      } 
      else if (err.status) {
        setServerError("Une erreur est survenue. Réessayez dans un instant.");
      } 
      else {
        setServerError(
          "Impossible de joindre le serveur. Vérifiez votre connexion.",
        );
      }
    } 
    finally {
      setSending(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Typography
        variant="overline"
        sx={{
          color: "secondary.main",
          fontWeight: 800,
          letterSpacing: ".14em",
        }}
      >
        Rendez-vous en ligne
      </Typography>

      <Typography
        variant="h2"
        sx={{ fontSize: { xs: 32, md: 44 }, fontWeight: 800, mb: 1 }}
      >
        Demande de rendez-vous
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 4, fontSize: 17 }}>
        Remplissez le formulaire. La clinique confirmera votre rendez-vous.
      </Typography>

      <Box
        component="form"
        onSubmit={submit}
        noValidate
        sx={{ position: "relative" }}
      >
        {/* 1. PATIENT INFORMATION */}
        <Paper
          variant="outlined"
          sx={{ p: { xs: 2.5, sm: 4 }, mb: 3, borderRadius: 4 }}
        >
          <SectionTitle n="1">Vos informations</SectionTitle>

          <Box sx={gridSx}>
            <TextField
              {...props("fullName")}
              label="Nom complet *"
              autoComplete="name"
              slotProps={{ htmlInput: { maxLength: 120 } }}
            />

            <TextField
              {...props("cin")}
              label="CIN *"
              autoComplete="off"
              slotProps={{ htmlInput: { maxLength: 20 } }}
            />
            <TextField
              {...props("phone")}
              label="Téléphone *"
              type="tel"
              autoComplete="tel"
              placeholder="06 12 34 56 78"
              slotProps={{ htmlInput: { maxLength: 25 } }}
            />
            <TextField
              {...props("email")}
              label="Email (optionnel)"
              type="email"
              autoComplete="email"
              helperText={
                errors.email ||
                "Pour recevoir la confirmation de votre rendez-vous"
              }
              slotProps={{ htmlInput: { maxLength: 254 } }}
              sx={{ ...inputSx}}
            />
            <TextField
              {...props("birthDate")}
              label="Date de naissance *"
              type="date"
              autoComplete="bday"
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { max: todayStr(), onClick: openPicker },
              }}
            />
          </Box>

          <TextField
            {...props("address")}
            label="Adresse (optionnel)"
            autoComplete="street-address"
            sx={{ ...inputSx, mt: 2 }}
            slotProps={{ htmlInput: { maxLength: 255 } }}
          />
        </Paper>

        {/* 2. APPOINTMENT INFORMATION */}
        <Paper
          variant="outlined"
          sx={{ p: { xs: 2.5, sm: 4 }, mb: 3, borderRadius: 4 }}
        >
          <SectionTitle n="2">Votre rendez-vous</SectionTitle>

          <Box sx={gridSx}>
            <TextField
              {...props("date")}
              label="Date souhaitée *"
              type="date"
              required
              onChange={(e) => {
                const date = e.target.value;
                const weekday = getWeekday(date);
                const slots = getAvailableSlots(date);

                setValues((prev) => ({
                  ...prev,
                  date,
                  time: slots.includes(prev.time) ? prev.time : "",
                }));

                setErrors((prev) => ({
                  ...prev,
                  date:
                    weekday === 0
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

            <TextField
              {...props("time")}
              label="Heure *"
              select
              required
              disabled={
                !values.date || getAvailableSlots(values.date).length === 0
              }
              slotProps={{
                inputLabel: { shrink: true },
                select: { displayEmpty: true },
              }}
            >
              <MenuItem value="" disabled>
                {!values.date
                  ? "Choisir d'abord une date"
                  : getWeekday(values.date) === 0
                    ? "Clinique fermée le dimanche"
                    : getWeekday(values.date) === 6
                      ? "Créneaux disponibles : 09h00 – 12h30"
                      : "Créneaux disponibles : 09h00 – 17h30"}
              </MenuItem>

              {getAvailableSlots(values.date).map((slot) => (
                <MenuItem key={slot} value={slot}>
                  {slot}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          <TextField
            {...props("reason")}
            label="Motif *"
            placeholder="Ex : consultation, contrôle, vaccination"
            sx={{ ...inputSx, mt: 2 }}
            slotProps={{ htmlInput: { maxLength: 255 } }}
          />

          <TextField
            {...props("notes")}
            label="Informations utiles (optionnel)"
            multiline
            rows={3}
            sx={{ ...inputSx, mt: 2 }}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
          />
        </Paper>

        {/* HONEYPOT: invisible for humans, bots fill it */}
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
              <Alert severity="error" sx={{ mb: 2 }}>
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
          whileTap={{ scale: 0.97 }}
          sx={{ py: 1.7, fontWeight: 700, borderRadius: 3 }}
        >
          {sending ? (
            <>
              <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
              Envoi en cours...
            </>
          ) : (
            "Envoyer ma demande"
          )}
        </Button>
      </Box>
    </Container>
  );
}
