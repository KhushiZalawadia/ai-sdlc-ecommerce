import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import type { FormEvent } from "react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useLoginMutation } from "../api/authApi";
import { useAppDispatch } from "../store/hooks";
import { setAuthUser } from "../store/authSlice";
import { writeStoredAuthUser } from "../store/authPersistence";
import "./LoginPage.scss";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getLoginErrorMessage(error: unknown): string {
  if (!isRecord(error)) {
    return "Unable to sign in. Please try again.";
  }

  if ("status" in error && error.status === 401) {
    return "Email or password is incorrect.";
  }

  if ("data" in error && isRecord(error.data) && isRecord(error.data.error)) {
    const message = error.data.error.message;
    if (typeof message === "string" && message.length > 0) {
      return message;
    }
  }

  return "Unable to sign in. Please try again.";
}

function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");

    const normalizedEmail = email.trim();
    const nextEmailError = !normalizedEmail
      ? "Email is required."
      : !emailPattern.test(normalizedEmail)
        ? "Enter a valid email address."
        : "";
    const nextPasswordError = password.length === 0 ? "Password is required." : "";

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) {
      return;
    }

    let response;
    try {
      response = await login({ email: normalizedEmail, password }).unwrap();
    } catch (error) {
      setSubmitError(getLoginErrorMessage(error));
      return;
    }

    try {
      writeStoredAuthUser(response);
    } catch {
      setSubmitError(
        "Unable to save your sign-in on this device. Check browser storage and try again.",
      );
      return;
    }

    dispatch(setAuthUser(response));
    navigate(searchParams.get("returnTo") === "/checkout" ? "/checkout" : "/", {
      replace: true,
    });
  };

  return (
    <Box component="main" className="login-page">
      <Paper component="section" elevation={0} className="login-page__card">
        <Typography component="h1" className="login-page__wordmark">
          Kartly
        </Typography>

        <Box
          component="form"
          className="login-page__form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isLoading}
        >
          <TextField
            type="email"
            label="Email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setEmailError("");
              setSubmitError("");
            }}
            error={emailError.length > 0}
            helperText={emailError}
            fullWidth
            required
          />

          <TextField
            type="password"
            label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setPasswordError("");
              setSubmitError("");
            }}
            error={passwordError.length > 0}
            helperText={passwordError}
            fullWidth
            required
          />

          {submitError ? (
            <Alert severity="error" className="login-page__error" role="alert">
              {submitError}
            </Alert>
          ) : null}

          <Button
            type="submit"
            variant="contained"
            className="login-page__button"
            disabled={isLoading}
            fullWidth
            startIcon={
              isLoading ? (
                <CircularProgress
                  size={18}
                  color="inherit"
                  aria-label="Signing in"
                />
              ) : undefined
            }
          >
            {isLoading ? "Signing in..." : "Login"}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default LoginPage;
