// Source design: PROD-104 (images/PROD-104.jpeg)

import CheckCircle from "@mui/icons-material/CheckCircle";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  CssBaseline,
  Stack,
  TextField,
  ThemeProvider,
  Typography,
  createTheme,
} from "@mui/material";
import { useState, type Ref } from "react";

const theme = createTheme({
  palette: {
    primary: {
      main: "#2f67c8",
    },
    background: {
      default: "#fbfcfe",
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: {
    borderRadius: 10,
  },
});

interface SubscriptionRowProps {
  label: string;
  value: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  loading?: boolean;
  onChange?: (value: string) => void;
  onSubmit?: () => void;
  inputRef?: Ref<HTMLInputElement>;
}

function SubscriptionRow({
  label,
  value,
  placeholder,
  error,
  disabled = false,
  loading = false,
  onChange,
  onSubmit,
  inputRef,
}: SubscriptionRowProps) {
  return (
    <Box>
      <Typography
        component="label"
        sx={{
          display: "block",
          mb: 1.25,
          color: "text.primary",
          fontSize: { xs: 20, sm: 23 },
          fontWeight: 500,
          lineHeight: 1.25,
        }}
      >
        {label}
      </Typography>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={{ xs: 1.25, sm: 2.25 }}
      >
        <TextField
          inputRef={inputRef}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          error={Boolean(error)}
          helperText={error}
          onChange={(event) => onChange?.(event.target.value)}
          fullWidth
          variant="outlined"
          slotProps={{
            formHelperText: {
              sx: { mx: 0, mt: 0.75, fontSize: 17 },
            },
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              height: 62,
              bgcolor: "background.paper",
              borderRadius: 1.25,
              fontSize: { xs: 18, sm: 23 },
              "& fieldset": {
                borderWidth: 1,
              },
            },
            "& .MuiInputBase-input": {
              px: 2,
            },
          }}
        />
        <Button
          variant="contained"
          disableElevation
          disabled={disabled}
          onClick={onSubmit}
          sx={{
            flex: "0 0 162px",
            height: 62,
            borderRadius: 1.25,
            textTransform: "none",
            fontSize: { xs: 19, sm: 23 },
            fontWeight: 700,
            bgcolor: loading ? "grey.400" : "primary.main",
            "&:hover": {
              bgcolor: loading ? "grey.400" : "primary.dark",
            },
          }}
        >
          {loading ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 1.5,
              }}
            >
              <CircularProgress size={20} thickness={4} color="inherit" />
              <span>Subscribe</span>
            </Box>
          ) : (
            "Subscribe"
          )}
        </Button>
      </Stack>
    </Box>
  );
}

function App() {
  const [invalidValue, setInvalidValue] = useState("invalid-email");
  const [submittedValue, setSubmittedValue] = useState("you@example.com");

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        component="main"
        sx={{
          minHeight: "100vh",
          bgcolor: "background.default",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: 800,
            mx: "auto",
            px: { xs: 3, sm: 0 },
            pt: { xs: 4, sm: "66px" },
            pb: 6,
          }}
        >
          <Stack spacing={{ xs: 5, sm: "50px" }}>
            <Box>
              <Typography
                sx={{
                  mb: 1.75,
                  color: "text.secondary",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                Default
              </Typography>
              <SubscriptionRow
                label="Email address"
                value="you@example.com"
                placeholder="you@example.com"
                onSubmit={() => undefined}
              />
            </Box>

            <Box>
              <Typography
                sx={{
                  mb: 1.75,
                  color: "text.secondary",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                Validation Error
              </Typography>
              <SubscriptionRow
                label="Email address"
                value={invalidValue}
                error="Enter a valid email address"
                onChange={setInvalidValue}
                onSubmit={() => undefined}
              />
            </Box>

            <Box>
              <Typography
                sx={{
                  mb: 1.75,
                  color: "text.secondary",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                Submission Error
              </Typography>
              <Alert
                severity="error"
                icon={false}
                sx={{
                  mb: 2.25,
                  height: 62,
                  alignItems: "center",
                  border: 1,
                  borderColor: "error.light",
                  borderRadius: 1.25,
                  bgcolor: "#fff2f4",
                  color: "#8f1d2c",
                  fontSize: 20,
                  "& .MuiAlert-message": {
                    px: 0,
                  },
                }}
              >
                This email is already subscribed.
              </Alert>
              <SubscriptionRow
                label="Email address"
                value={submittedValue}
                onChange={setSubmittedValue}
                onSubmit={() => undefined}
              />
            </Box>

            <Box>
              <Typography
                sx={{
                  mb: 1.75,
                  color: "text.secondary",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                Loading
              </Typography>
              <SubscriptionRow
                label="Email address"
                value="you@example.com"
                placeholder="you@example.com"
                disabled
                loading
              />
            </Box>

            <Box>
              <Typography
                sx={{
                  mb: 2,
                  color: "text.secondary",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                Success
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1.5,
                  color: "text.primary",
                }}
              >
                <CheckCircle
                  sx={{
                    fontSize: 30,
                    color: "success.main",
                    fill: "currentColor",
                  }}
                />
                <Typography sx={{ fontSize: 25, fontWeight: 700 }}>
                  Thanks for subscribing!
                </Typography>
              </Box>
            </Box>
          </Stack>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
