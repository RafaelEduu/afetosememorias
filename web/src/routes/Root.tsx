import { BrowserRouter, Route, Routes } from "react-router-dom";
import App from "../App";
import { EventDetails } from "../components/EventDetails";
import EventImages from "../components/EventImages";
import LoginPage from "../components/LoginPage";
import { NotFound } from "./NotFound";
import { PrivateRoute } from "./PrivateRoute";

export const Root = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <PrivateRoute>
              <App />
            </PrivateRoute>
          }
        />
        <Route
          path="/event/:id"
          element={
            <PrivateRoute>
              <EventDetails />
            </PrivateRoute>
          }
        />

        <Route
          path="/images/:id"
          element={
            <PrivateRoute>
              <EventImages />
            </PrivateRoute>
          }
        />

        <Route path="/login" element={<LoginPage />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};
