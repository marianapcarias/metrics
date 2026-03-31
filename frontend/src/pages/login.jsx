import "./login.css";
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError("Email ou senha inválidos");
    }
  };

  return (
    <div className="login-page">


      <main className="login-container">
        <div className="login-card">
          <div className="flex justify-center mt-4 mb-6">
            <svg
              viewBox="0 0 219.11 60"
              className="h-12 w-auto"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g fill="#3D7BD5">
                <polygon points="13.43 55.52 13.43 60 0 60 0 46.57 4.48 46.57 4.48 55.52 13.43 55.52"/>
                <polygon points="61.79 0 61.79 13.43 57.31 13.43 57.31 4.48 48.36 4.48 48.36 0 61.79 0"/>
                <path d="M8.92,8.86h9.8l12.01,18.16,12.01-18.16h9.85v42.01h-9.35v-27.51l-12.62,18.71h-.11l-12.62-18.82v27.62h-8.97V8.86Z"/>
                <path d="M92.44,34.71v2.63h-22.66c.44,3.73,2.91,6.2,6.97,6.2,3.02,0,5.05-1.04,5.98-2.74h9.11c-1.76,5.71-7.35,9.88-15.2,9.88-9.6,0-15.91-6.31-15.91-15.86s6.2-15.91,15.86-15.91,15.86,6.25,15.86,15.8ZM83.39,31.47c-.6-3.46-3.29-5.43-6.8-5.43s-5.98,2.25-6.69,5.43h13.5Z"/>
                <path d="M99.74,19.46v-9.66h8.56v9.66h6.64v7.24h-6.64v23.43h-8.56v-23.43h-5.76v-7.24h5.76Z"/>
                <path d="M128.54,19.46v4.22c1.98-3.07,5.49-4.94,10.81-4.94v9h-3.46c-5.05,0-7.35,2.41-7.35,7.63v14.76h-8.56v-30.67h8.56Z"/>
                <path d="M153.17,10.79c0,2.8-1.98,5.16-5.16,5.16s-5.1-2.36-5.1-5.16,1.92-5.16,5.1-5.16,5.16,2.3,5.16,5.16ZM152.34,18.74v31.38h-8.56v-31.38c1.1.82,2.36,1.26,4.28,1.26s3.18-.44,4.28-1.26Z"/>
                <path d="M187.45,31.58h-9c-.33-3.13-2.69-5.43-6.14-5.43-4.06,0-6.86,3.13-6.86,8.67s2.8,8.61,6.86,8.61c3.46,0,5.82-2.25,6.14-5.38h9c-.22,7.08-6.31,12.84-15.14,12.84-9.88,0-15.8-6.42-15.8-16.07s5.93-16.07,15.8-16.07c8.83,0,14.92,5.71,15.14,12.84Z"/>
                <path d="M218.45,29.11h-8.56c-.06-2.03-1.81-3.51-4.72-3.51s-4.28,1.04-4.28,2.47.66,2.14,4.11,2.74l4.11.66c7.9,1.32,9.99,4.88,9.99,9.55,0,5.98-4.77,9.77-13.44,9.77-9.33,0-13.99-4.44-13.99-10.59h8.5c.06,2.19,1.81,3.79,5.82,3.79,3.02,0,4.55-1.04,4.55-2.58,0-1.65-.82-2.47-4.44-3.07l-4.28-.71c-7.24-1.15-9.49-4.77-9.49-9.16,0-5.43,4.44-9.6,12.95-9.6s13.17,4.44,13.17,10.26Z"/>
              </g>
            </svg>
          </div>
         <h4 className="text-xl font-semibold text-center">
        Sistema Visualizador de Medidas
        </h4>
          <p className="subtitle">
           
          </p>

          <form onSubmit={handleLogin}>
            <label>Email</label>
            <input
              type="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Senha</label>
            <input
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <span className="error">{error}</span>}

            <button className="w-full bg-[#3a6bca] text-white py-3 rounded-xl">
  Entrar
</button>
          </form>
        </div>
      </main>
    </div>
  );
}
