// Nicholas Kulju

import { useState } from "react";
import "./SignUpForm.css";
import Footer from "./Footer";
import { AUTH_URL } from "../config";
import { useNavigate } from "react-router-dom";

function validate(form, mode) {
    const error = {
        name: "",
        username: "",
        password: "",
        confirmPass: ""
    };

    const passwordPattern = /^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).{6,}$/;

    const name = form.name.trim();
    const username = form.username.trim();

    if (mode === "register") {
        if (name.length < 2) {
            error.name = "Name must be at least 2 characters";
        } else if (/[<>]/.test(name)) {
            error.name = "Name cannot contain < or >";
        }

        if (username.length < 2) {
            error.username = "Username must be at least 2 characters";
        }

        if (!passwordPattern.test(form.password)) {
            error.password = "Password must be at least 6 characters and contain at least one digit, one upper case letter, and one lower case letter";
        }

        if (form.confirmPass !== form.password) {
            error.confirmPass = "Passwords must match";
        }
    } else {
        if (username.length < 2) {
            error.username = "Enter your username";
        }

        if (!form.password) {
            error.password = "Enter your password";
        }
    }

    return error;
}

function SignUpForm({ onAuthSuccess }) {
    const navigate = useNavigate();

    const initialForm = {
        name: "",
        username: "",
        password: "",
        confirmPass: ""
    };

    const initialError = {
        name: "",
        username: "",
        password: "",
        confirmPass: "",
        general: ""
    };

    const [mode, setMode] = useState("login");
    const [form, setForm] = useState(initialForm);
    const [errorMessage, setError] = useState(initialError);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));

        setError(prev => ({
            ...prev,
            [name]: "",
            general: ""
        }));

        setMessage("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const errors = validate(form, mode);
        setError(errors);
        setMessage("");

        if (Object.values(errors).some(error => error !== "")) {
            return;
        }

        setLoading(true);

        const path = mode === "login" ? "login" : "register";

        try {
            const response = await fetch(`${AUTH_URL}/${path}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    ...(mode === "register" && {
                        name: form.name.trim()
                    }),
                    username: form.username.trim(),
                    password: form.password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setError({
                    ...initialError,
                    general: data.error || "Authentication failed. Please try again."
                });
                return;
            }

            if (mode === "register") {
                setMode("login");

                setForm({
                    ...initialForm,
                    username: form.username
                });

                setMessage("Account created successfully. Please log in.");
                setError(initialError);
            } else {
                setForm(initialForm);
                setError(initialError);
                onAuthSuccess?.(data);
                navigate("/");
            }

        } catch (err) {
            setError({
                ...initialError,
                general: "Unable to connect to the server. Please try again."
            });
        } finally {
            setLoading(false);
        }
    }

    function toggleMode() {
        setMode(prev => prev === "login" ? "register" : "login");
        setForm(initialForm);
        setError(initialError);
        setMessage("");
    }

    return (
        <>
            <form className="sign-up-form" onSubmit={handleSubmit}>
                <h2>{mode === "login" ? "Log in" : "Sign up"}</h2>

                {errorMessage.general && (
                    <p className="field-error">
                        {errorMessage.general}
                    </p>
                )}

                {message && (
                    <p className="status-message">
                        {message}
                    </p>
                )}

                {mode === "register" && (
                    <div className="form-row">
                        <label htmlFor="name">Name</label>
                        <input
                            id="name"
                            name="name"
                            className={errorMessage.name ? "invalid" : ""}
                            value={form.name}
                            type="text"
                            required
                            onChange={handleChange}
                        />
                        {errorMessage.name && (
                            <span className="field-error">
                                {errorMessage.name}
                            </span>
                        )}
                    </div>
                )}

                <div className="form-row">
                    <label htmlFor="username">Username</label>
                    <input
                        id="username"
                        name="username"
                        className={errorMessage.username ? "invalid" : ""}
                        value={form.username}
                        type="text"
                        required
                        onChange={handleChange}
                    />
                    {errorMessage.username && (
                        <span className="field-error">
                            {errorMessage.username}
                        </span>
                    )}
                </div>

                <div className="form-row">
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        name="password"
                        className={errorMessage.password ? "invalid" : ""}
                        value={form.password}
                        type="password"
                        required
                        onChange={handleChange}
                    />
                    {errorMessage.password && (
                        <span className="field-error">
                            {errorMessage.password}
                        </span>
                    )}
                </div>

                {mode === "register" && (
                    <div className="form-row">
                        <label htmlFor="confirmPass">Confirm password</label>
                        <input
                            id="confirmPass"
                            name="confirmPass"
                            className={errorMessage.confirmPass ? "invalid" : ""}
                            value={form.confirmPass}
                            type="password"
                            required
                            onChange={handleChange}
                        />
                        {errorMessage.confirmPass && (
                            <span className="field-error">
                                {errorMessage.confirmPass}
                            </span>
                        )}
                    </div>
                )}

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                >
                    {loading
                        ? "Please wait..."
                        : mode === "login"
                            ? "Log in"
                            : "Create Account"}
                </button>
            </form>

            <div className="auth-toggle">
                {mode === "login"
                    ? "Don't have an account? "
                    : "Already have an account? "}

                <button type="button" onClick={toggleMode}>
                    {mode === "login" ? "Sign up" : "Log in"}
                </button>
            </div>

            <Footer />
        </>
    );
}

export default SignUpForm;
