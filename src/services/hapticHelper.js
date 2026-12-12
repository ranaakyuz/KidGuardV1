import { Vibration } from "react-native";

const HapticHelper = {
  light: () => {
    try {
      Vibration.vibrate(20);
    } catch (e) {}
  },
  success: () => {
    try {
      Vibration.vibrate([0, 40, 30, 40]);
    } catch (e) {}
  },
  error: () => {
    try {
      Vibration.vibrate([0, 60, 40, 60]);
    } catch (e) {}
  },
  celebration: () => {
    try {
      Vibration.vibrate([0, 80, 50, 80, 50, 100]);
    } catch (e) {}
  },
};

export default HapticHelper;