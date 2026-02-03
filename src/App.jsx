import { useEffect, useState } from "react";
import LoadingScreen from "./LoadingScreen";
import Home from "./Home";

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  return loading ? <LoadingScreen /> : <Home />;
}

export default App;