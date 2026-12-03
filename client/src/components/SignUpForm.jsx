// Nicholas Kulju
import { useState } from "react";
import "./SignUpForm.css";
import Footer from "./Footer";
import { AUTH_URL } from "../config";

function validate(form) {
    const error = {
        name: "",
        username: "",
        password: "",
        confirmPass: ""
    };

    const passwordPattern = /^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).{6,}$/;

    const name = form.name.trim();
    const username = form.username.trim();
    const password = form.password;
    const confirmPass = form.confirmPass;

    if (name.length < 2) {
        error.name = "Name must be at least 2 characters";
    } else if (/[<>]/.test(name)) {
        error.name = "Name cannot contain < or >";
    }

    if (username.length < 2) {
        error.username = "Username must be at least 2 characters";
    }

    if (!passwordPattern.test(password)) {
        error.password = "Password must be at least 6 characters and contain at least one digit, one upper case letter, and one lower case letter";
    }

    if (confirmPass !== password) {
        error.confirmPass = "Passwords must match";
    }

    return error;
}

function SignUpForm({ onRegistered }) {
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

    const [form, setForm] = useState(initialForm);
    const [errorMessage, setError] = useState(initialError);
    const [username, setUsername] = useState("");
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
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const errors = validate(form);
        setError(errors);

        if (Object.values(errors).some(error => error !== "")) {
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `${AUTH_URL}/register`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: form.name.trim(),
                        username: form.username.trim(),
                        password: form.password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                const serverErrors = { ...initialError };

                if (Array.isArray(data.errors)) {
                    data.errors.forEach(err => {
                        const field = err.path || err.param;

                        if (field && field in serverErrors) {
                            serverErrors[field] = err.msg;
                        }
                    });
                }

                if (data.error) {
                    serverErrors.general = data.error;
                }

                if (!Object.values(serverErrors).some(Boolean)) {
                    serverErrors.general = "Registration failed. Please try again.";
                }

                setError(serverErrors);
                return;
            }

            setUsername(form.username);
            setForm(initialForm);
            setError(initialError);

            onRegistered?.(false);

        } catch (err) {
            setError(prev => ({
                ...prev,
                general: "Unable to connect to the server. Please try again."
            }));
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <form className="sign-up-form" onSubmit={handleSubmit}>
                {username && <h1>Username: {username}</h1>}

                <h2>Sign up</h2>

                {errorMessage.general && (
                    <p className="field-error">
                        {errorMessage.general}
                    </p>
                )}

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

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                >
                    {loading ? "Registering..." : "Confirm"}
                </button>
            </form>

            <Footer />
        </>
    );
}

export default SignUpForm;
