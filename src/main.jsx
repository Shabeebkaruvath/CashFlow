import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { SnackbarProvider } from "./components/ui/M3Snackbar";
import { PwaProvider } from "./components/PwaManager";
import ErrorBoundary from "./components/ErrorBoundary";

ReactDOM.createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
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
  </ErrorBoundary>
);
