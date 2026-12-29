import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { SnackbarProvider } from "./components/ui/M3Snackbar";
import { PwaProvider } from "./components/PwaManager";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <ThemeProvider>
      <SnackbarProvider>
        <PwaProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </PwaProvider>
      </SnackbarProvider>
    </ThemeProvider>
  </BrowserRouter>
);
