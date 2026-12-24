import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import { supabase } from "./lib/supabase";
import { useAdminAuth } from "./hooks/useAdminAuth";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import RecipeForm from "./pages/RecipeForm";
import FoodsList from "./pages/FoodsList";
import FoodForm from "./pages/FoodForm";
import Users from "./pages/Users";
import Features from "./pages/Features";
import Messages from "./pages/Messages";
import Consultations from "./pages/Consultations";

function App() {
  const { status, isAuthorized, retry } = useAdminAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError(false);

    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  }

  if (status === "loading" || (status === "authorized" && !isAuthorized)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-text-secondary">
          Provera pristupa...
        </div>
      </div>
    );
  }

  if (status === "denied" || status === "error") {
    const denied = status === "denied";

    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-surface rounded-2xl p-8 border border-border text-center">
          <h1 className="text-2xl font-bold mb-3">
            {denied ? "Pristup odbijen" : "Provera nije uspela"}
          </h1>

          <p className="text-text-secondary text-sm mb-6">
            {denied
              ? "Ovaj nalog nema pristup administratorskom panelu."
              : "Trenutno nije moguće proveriti administratorske privilegije."}
          </p>

          {signOutError && (
            <p className="text-red-400 text-sm mb-4">
              Odjava nije uspela. Pokušaj ponovo.
            </p>
          )}

          <div className="space-y-3">
            {!denied && (
              <button
                onClick={retry}
                disabled={signingOut}
                className="w-full bg-primary text-background font-bold py-3 rounded-lg disabled:opacity-50"
              >
                Pokušaj ponovo
              </button>
            )}

            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="w-full border border-border rounded-lg py-3 font-medium disabled:opacity-50"
            >
              {signingOut ? "Odjava..." : "Odjavi se"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={isAuthorized ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/"
          element={isAuthorized ? <Dashboard /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/recipes/new"
          element={isAuthorized ? <RecipeForm /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/recipes/:id"
          element={isAuthorized ? <RecipeForm /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/foods"
          element={isAuthorized ? <FoodsList /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/foods/new"
          element={isAuthorized ? <FoodForm /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/foods/:id"
          element={isAuthorized ? <FoodForm /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/users"
          element={isAuthorized ? <Users /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/features"
          element={isAuthorized ? <Features /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/messages"
          element={isAuthorized ? <Messages /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/consultations"
          element={
            isAuthorized ? <Consultations /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="*"
          element={<Navigate to={isAuthorized ? "/" : "/login"} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
