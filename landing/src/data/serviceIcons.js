import MedicalServicesOutlinedIcon from "@mui/icons-material/MedicalServicesOutlined";
import ChildCareOutlinedIcon from "@mui/icons-material/ChildCareOutlined";
import BiotechOutlinedIcon from "@mui/icons-material/BiotechOutlined";
import VaccinesOutlinedIcon from "@mui/icons-material/VaccinesOutlined";
import MonitorHeartOutlinedIcon from "@mui/icons-material/MonitorHeartOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";

export const SERVICE_ICONS = {
  "consultation-generale": MedicalServicesOutlinedIcon,
  pediatrie: ChildCareOutlinedIcon,
  "analyses-prelevements": BiotechOutlinedIcon,
  vaccination: VaccinesOutlinedIcon,
  "maladies-chroniques": MonitorHeartOutlinedIcon,
  "suivi-controle": FactCheckOutlinedIcon,
};

export const getServiceIcon = (id) =>
  SERVICE_ICONS[id] || MedicalServicesOutlinedIcon;
