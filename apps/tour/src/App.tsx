import { TourViewer } from "./components/TourViewer";
import { CalibrateView } from "./components/CalibrateView";

function App() {
  if (window.location.pathname === "/calibrate") {
    return <CalibrateView />;
  }

  return <TourViewer />;
}

export default App;
