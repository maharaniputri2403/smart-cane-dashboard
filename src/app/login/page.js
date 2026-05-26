"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { supabase } from "../../lib/supabase";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

export default function LoginPage() {

  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  // =========================
  // LOGIN
  // =========================

  async function handleLogin(e) {

    e.preventDefault();

    setLoading(true);

    const { error } =
      await supabase.auth
      .signInWithPassword({

        email,
        password,
      });

    setLoading(false);

    if (error) {

      alert(error.message);

    } else {

      router.push("/");
    }
  }

  // =========================
  // UI
  // =========================

  return (

    <main
      className="
      min-h-screen
      flex
      items-center
      justify-center
      bg-[#030B1C]
      px-5
      relative
      overflow-hidden
    "
    >

      {/* BACKGROUND GLOW */}

      <div
        className="
        absolute
        inset-0
        opacity-40
      "
        style={{
          background:
            "radial-gradient(circle at center, rgba(0,229,255,0.12) 0%, transparent 70%)",
        }}
      />

      {/* CARD */}

      <div
        className="
        relative
        w-full
        max-w-[720px]
        rounded-[18px]
        border
        border-cyan-400/20
        bg-[#08152B]/95
        backdrop-blur-xl
        px-16
        py-14
        shadow-[0_0_60px_rgba(0,255,255,0.08)]
      "
      >

        {/* LOGO */}

        <div className="flex justify-center mb-8">

          <div
            className="
            w-32
            h-32
            rounded-full
            border-[4px]
            border-cyan-400
            flex
            items-center
            justify-center
            bg-[#091427]
            shadow-[0_0_40px_rgba(34,211,238,0.6)]
          "
          >

            <svg
              width="72"
              height="72"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >

              {/* KEPALA */}

              <circle
                cx="28"
                cy="12"
                r="5"
                fill="white"
              />

              {/* BADAN */}

              <path
                d="
                M28 18
                L28 34
                "
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* TANGAN */}

              <path
                d="
                M28 24
                L38 32
                "
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* TONGKAT */}

              <path
                d="
                M40 34
                L52 52
                "
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* KAKI */}

              <path
                d="
                M28 34
                L22 50
                "
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
              />

              <path
                d="
                M28 34
                L36 50
                "
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
              />

            </svg>

          </div>

        </div>

        {/* TITLE */}

        <h1
          className="
          text-center
          text-[58px]
          leading-none
          font-extrabold
          tracking-wide
          text-white
        "
        >

          SMART{" "}

          <span className="text-cyan-400">

            CANE

          </span>

        </h1>

        {/* SUBTITLE */}

        <p
          className="
          text-center
          text-gray-300
          text-[20px]
          mt-4
          mb-10
        "
        >

          Sistem Monitoring Tongkat Tunanetra

        </p>

        {/* FORM */}

        <form
          onSubmit={handleLogin}
          className="space-y-7"
        >

          {/* EMAIL */}

          <div>

            <label
              className="
              block
              text-white
              text-[18px]
              mb-3
            "
            >

              Email

            </label>

            <div className="relative">

              <Mail
                size={24}
                className="
                absolute
                left-5
                top-1/2
                -translate-y-1/2
                text-gray-500
              "
              />

              <input
                type="email"
                placeholder="Masukkan email"
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
                required
                className="
                w-full
                h-16
                rounded-[16px]
                bg-[#0C1D3A]
                border
                border-cyan-400/15
                pl-16
                pr-5
                text-white
                text-[18px]
                outline-none
                shadow-inner
                focus:border-cyan-400
                focus:ring-2
                focus:ring-cyan-400/20
              "
              />

            </div>

          </div>

          {/* PASSWORD */}

          <div>

            <label
              className="
              block
              text-white
              text-[18px]
              mb-3
            "
            >

              Password

            </label>

            <div className="relative">

              <Lock
                size={24}
                className="
                absolute
                left-5
                top-1/2
                -translate-y-1/2
                text-gray-500
              "
              />

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                placeholder="Masukkan password"
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
                required
                className="
                w-full
                h-16
                rounded-[16px]
                bg-[#0C1D3A]
                border
                border-cyan-400/15
                pl-16
                pr-16
                text-white
                text-[18px]
                outline-none
                shadow-inner
                focus:border-cyan-400
                focus:ring-2
                focus:ring-cyan-400/20
              "
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    !showPassword
                  )
                }
                className="
                absolute
                right-5
                top-1/2
                -translate-y-1/2
                text-gray-500
              "
              >

                {showPassword ? (

                  <EyeOff size={26} />

                ) : (

                  <Eye size={26} />

                )}

              </button>

            </div>

          </div>

          {/* BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="
            w-full
            h-16
            rounded-[16px]
            bg-gradient-to-r
            from-blue-600
            to-cyan-400
            text-white
            text-[22px]
            font-bold
            shadow-[0_0_30px_rgba(0,255,255,0.25)]
            hover:scale-[1.01]
            transition
          "
          >

            {loading
              ? "Loading..."
              : "Login"}

          </button>

        </form>

        {/* FOOTER */}

        <p
          className="
          text-center
          text-gray-400
          text-[16px]
          mt-10
        "
        >

          Smart Cane Monitoring System

        </p>

      </div>

    </main>
  );
}