const accountDialog = document.querySelector("#account-dialog");
const signupForm = document.querySelector("#signup-form");
const loginForm = document.querySelector("#login-form");
const resetForm = document.querySelector("#reset-form");
const accountHeading = document.querySelector("#account-heading");
const accountIntro = document.querySelector("#account-intro");
const accountNotice = document.querySelector("#account-notice");

function openAccountForm(type) {
  const isSignup = type === "signup";
  const isLogin = type === "login";
  signupForm.hidden = !isSignup;
  loginForm.hidden = !isLogin;
  resetForm.hidden = type !== "reset";
  accountHeading.textContent = isSignup
    ? "Create your account"
    : isLogin
      ? "Welcome back"
      : "Reset your password";
  accountIntro.textContent = isSignup
    ? "Sign up to keep your account and future orders together."
    : isLogin
      ? "Log in to continue to your Worthly & Co. account."
      : "Enter your email address to request a password reset.";
  accountNotice.hidden = true;
  if (!accountDialog.open) {
    accountDialog.showModal();
    document.body.classList.add("modal-open");
  }
}

document.querySelectorAll("[data-account]").forEach((button) => {
  button.addEventListener("click", () => {
    openAccountForm(button.dataset.account === "Sign up" ? "signup" : "login");
  });
});

document.querySelectorAll("[data-switch-account]").forEach((button) => {
  button.addEventListener("click", () => {
    openAccountForm(button.dataset.switchAccount);
  });
});

const signupName = document.querySelector("#signup-name");
const signupEmail = document.querySelector("#signup-email");
const signupPassword = document.querySelector("#signup-password");
const signupPasswordConfirmation = document.querySelector(
  "#signup-confirm-password",
);

function setFieldError(input, message) {
  const error = document.querySelector(`#${input.id}-error`);
  error.textContent = message;
  input.classList.toggle("is-invalid", Boolean(message));
}

function validateSignupForm() {
  const nameIsValid = signupName.value.trim() !== "";
  const emailIsValid =
    signupEmail.value.trim() !== "" && signupEmail.validity.valid;
  const passwordIsValid = signupPassword.value.length >= 8;
  const passwordsMatch =
    signupPassword.value === signupPasswordConfirmation.value;

  setFieldError(
    signupName,
    nameIsValid ? "" : "Full name is required.",
  );
  setFieldError(
    signupEmail,
    emailIsValid ? "" : "Enter a valid email address.",
  );
  setFieldError(
    signupPassword,
    passwordIsValid ? "" : "Password must be at least 8 characters.",
  );
  setFieldError(
    signupPasswordConfirmation,
    passwordsMatch ? "" : "Passwords do not match.",
  );

  return nameIsValid && emailIsValid && passwordIsValid && passwordsMatch;
}

let signupValidationStarted = false;

signupForm.addEventListener("input", () => {
  if (signupValidationStarted) {
    validateSignupForm();
  }
});

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  signupValidationStarted = true;
  if (!validateSignupForm()) {
    return;
  }

  accountNotice.textContent =
    "This form is a preview. Authentication is not connected, so your information was not sent or saved.";
  accountNotice.hidden = false;
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  accountNotice.textContent =
    "This form is a preview. Authentication is not connected, so your information was not sent or saved.";
  accountNotice.hidden = false;
});

resetForm.addEventListener("submit", (event) => {
  event.preventDefault();
  accountNotice.textContent =
    "Password reset is not connected yet, so no reset email was sent.";
  accountNotice.hidden = false;
});

document
  .querySelector("#dialog-close")
  .addEventListener("click", () => accountDialog.close());

accountDialog.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
});
