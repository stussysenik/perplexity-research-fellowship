import { SafeAreaProvider } from "react-native-safe-area-context";
import { WarrantProofScreen } from "./src/WarrantProofScreen";

export default function App() {
  return (
    <SafeAreaProvider>
      <WarrantProofScreen />
    </SafeAreaProvider>
  );
}
