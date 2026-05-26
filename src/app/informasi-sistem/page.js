"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  LayoutDashboard,
  MapPinned,
  Activity,
  Bell,
  Info,
  LogOut,
  Menu,
  Clock3,
  UserCircle2,
  Cpu,
  Radio,
  Database,
  Wifi,
  Accessibility,
  Speaker,
  Volume2,
  ShieldCheck,
  Map,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

export default function InformasiSistem() {

  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] =
    useState(true);

  const [currentTime, setCurrentTime] =
    useState("");

  const [dataSensor, setDataSensor] =
    useState(null);

  const [totalData, setTotalData] =
    useState(0);

  // =========================
  // JAM REALTIME
  // =========================

  useEffect(() => {

    const interval = setInterval(() => {

      const now = new Date();

      setCurrentTime(
        now.toLocaleString("id-ID", {
          timeZone: "Asia/Jakarta",
        })
      );

    }, 1000);

    return () => clearInterval(interval);

  }, []);

  // =========================
  // GET DATA
  // =========================

  async function getData() {

    const { data, error } =
      await supabase
        .from("tongkat_tunanetra_pintar")
        .select("*")
        .order("id", {
          ascending: false,
        })
        .limit(1);

    if (!error && data.length > 0) {

      setDataSensor(data[0]);

    }
  }

  // =========================
  // GET TOTAL DATA
  // =========================

  async function getTotalData() {

    const { count } =
      await supabase
        .from("tongkat_tunanetra_pintar")
        .select("*", {
          count: "exact",
          head: true,
        });

    setTotalData(count || 0);

  }

  // =========================
  // REALTIME
  // =========================

  useEffect(() => {

    getData();

    getTotalData();

    const channel = supabase
      .channel("informasi-sistem")

      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table:
            "tongkat_tunanetra_pintar",
        },

        () => {

          getData();

          getTotalData();

        }
      )

      .subscribe();

    return () => {

      supabase.removeChannel(channel);

    };

  }, []);

  const isOnline =

  dataSensor &&

  Date.now() -
    new Date(
      dataSensor?.created_at
    ).getTime()

  <

  5 * 60 * 1000;

  // =========================
  // LOGOUT
  // =========================

  async function handleLogout() {

    await supabase.auth.signOut();

    router.push("/login");

  }

  // =========================
  // LOADING
  // =========================

  if (!dataSensor) {

    return (

      <div className="min-h-screen bg-[#020817] flex items-center justify-center text-white text-4xl">

        Loading Informasi Sistem...

      </div>

    );
  }

  return (

    <div className="min-h-screen bg-[#020817] text-white flex overflow-hidden">

      {/* SIDEBAR */}

      <aside
        className={`
          ${
            sidebarOpen
              ? "w-[270px]"
              : "w-0 overflow-hidden"
          }
          bg-[#020b1b]
          border-r
          border-[#13203a]
          hidden
          lg:flex
          flex-col
          transition-all
          duration-300
        `}
      >

        {/* LOGO */}

        <div className="p-7 border-b border-[#13203a]">

          <div className="flex items-center gap-4">

            <div
              className="
              w-16
              h-16
              rounded-full
              border-[3px]
              border-cyan-400
              flex
              items-center
              justify-center
              bg-[#091427]
              shadow-[0_0_25px_rgba(34,211,238,0.6)]
            "
            >

              <svg
                width="38"
                height="38"
                viewBox="0 0 64 64"
                fill="none"
              >

                <circle
                  cx="28"
                  cy="12"
                  r="5"
                  fill="white"
                />

                <path
                  d="M28 18 L28 34"
                  stroke="white"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                <path
                  d="M28 24 L38 32"
                  stroke="white"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                <path
                  d="M40 34 L52 52"
                  stroke="white"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                <path
                  d="M28 34 L22 50"
                  stroke="white"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                <path
                  d="M28 34 L36 50"
                  stroke="white"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

              </svg>

            </div>

            {sidebarOpen && (

              <div>

                <h1 className="text-4xl font-bold">

                  Smart Cane

                </h1>

                <p className="text-gray-400 text-sm mt-1">

                  Tongkat Pintar Tunanetra

                </p>

              </div>

            )}

          </div>

        </div>

        {/* MENU */}

        <div className="flex-1 p-5 space-y-4">

          <div
            onClick={() => router.push("/")}
            className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition cursor-pointer"
          >

            <LayoutDashboard size={24} />

            <span className="text-lg">

              Dashboard

            </span>

          </div>

          <div
            onClick={() =>
              router.push("/lokasi-gps")
            }
            className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition cursor-pointer"
          >

            <MapPinned size={24} />

            <span className="text-lg">

              Lokasi GPS

            </span>

          </div>

          <div
            onClick={() =>
              router.push(
                "/monitoring-sensor"
              )
            }
            className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition cursor-pointer"
          >

            <Activity size={24} />

            <span className="text-lg">

              Monitoring Sensor

            </span>

          </div>

          <div
            onClick={() =>
              router.push(
                "/riwayat-data"
              )
            }
            className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition cursor-pointer"
          >

            <Bell size={24} />

            <span className="text-lg">

              Riwayat Data

            </span>

          </div>

          <div className="bg-blue-600 rounded-2xl px-5 py-4 flex items-center gap-4 shadow-xl shadow-blue-500/20 cursor-pointer">

            <Info size={24} />

            <span className="text-lg">

              Informasi Sistem

            </span>

          </div>

        </div>

        {/* LOGOUT */}

        <div className="p-5 border-t border-[#13203a]">

          <button
            onClick={handleLogout}
            className="w-full bg-[#071226] border border-red-500 text-red-400 hover:bg-red-600 hover:text-white transition rounded-2xl p-4 flex items-center justify-center gap-3"
          >

            <LogOut size={22} />

            Logout

          </button>

        </div>

      </aside>

      {/* MAIN */}

      <main className="flex-1 overflow-y-auto p-7">

        {/* HEADER */}

        <div className="flex justify-between items-center mb-7">

          <div className="flex items-center gap-5">

            <button
              onClick={() =>
                setSidebarOpen(
                  !sidebarOpen
                )
              }
              className="bg-[#071226] border border-[#13203a] p-4 rounded-2xl"
            >

              <Menu size={26} />

            </button>

            <div>

              <h1 className="text-5xl font-bold">

                Informasi Sistem

              </h1>

              <p className="text-gray-400 mt-2 text-lg">

                Informasi perangkat, hardware, dan status sistem realtime Smart Cane

              </p>

            </div>

          </div>

          <div className="flex items-center gap-6">

            <div className="text-right">

              <div className="flex items-center gap-2 text-gray-300 justify-end">

                <Clock3 size={18} />

                <span className="text-lg">

                  {currentTime}

                </span>

              </div>

            </div>

            <div className="bg-[#071226] border border-[#13203a] rounded-2xl px-5 py-3 flex items-center gap-4">

              <UserCircle2
                size={52}
                className="text-blue-400"
              />

              <div>

                <h2 className="text-xl font-bold">

                  Admin

                </h2>

                <p className="text-green-400">

                  ● Online

                </p>

              </div>

            </div>

          </div>

        </div>

        {/* TOP STATUS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-7">

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <p className="text-gray-400 text-lg">

              Status Perangkat

            </p>

            <h1
  className={`text-5xl font-bold mt-4 ${
    isOnline
      ? "text-green-400"
      : "text-red-400"
  }`}
>

  {isOnline
    ? "Aktif"
    : "Offline"}

</h1>

           <p className="text-gray-400 mt-3">

  {isOnline
    ? "Sistem monitoring berjalan realtime"
    : "Perangkat tidak aktif"}

</p>

          </div>

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <p className="text-gray-400 text-lg">

              Versi Sistem

            </p>

            <h1 className="text-5xl font-bold text-cyan-400 mt-4">

              v1.0

            </h1>

            <p className="text-gray-400 mt-3">

              Smart Cane IoT Dashboard

            </p>

          </div>

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <p className="text-gray-400 text-lg">

              Total Data

            </p>

            <h1 className="text-5xl font-bold text-orange-400 mt-4">

              {totalData}

            </h1>

            <p className="text-gray-400 mt-3">

              Data realtime tersimpan di database

            </p>

          </div>

        </div>

        {/* GRID */}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-7">

          {/* INFORMASI PERANGKAT */}

          <div className="xl:col-span-1 bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <h2 className="text-3xl font-bold mb-7">

              INFORMASI PERANGKAT

            </h2>

            <div className="space-y-5">

              {[
                {
                  label:
                    "Nama Alat",
                  value:
                    "Smart Cane",
                  icon: (
                    <Accessibility />
                  ),
                  color:
                    "text-cyan-400",
                },

                {
                  label:
                    "Jenis Alat",
                  value:
                    "Tongkat Pintar IoT",
                  icon: (
                    <ShieldCheck />
                  ),
                  color:
                    "text-green-400",
                },

                {
                  label:
                    "Status Perangkat",
                  value:
  isOnline
    ? "Aktif"
    : "Offline",
                  icon: (
                    <Wifi />
                  ),
                  color:
  isOnline
    ? "text-green-400"
    : "text-red-400",
                },

                {
                  label:
                    "Versi Sistem",
                  value:
                    "v1.0",
                  icon: (
                    <Cpu />
                  ),
                  color:
                    "text-orange-400",
                },
              ].map(
                (
                  item,
                  index
                ) => (

                  <div
                    key={index}
                    className="bg-[#0b172d] border border-[#13203a] rounded-2xl p-5 flex items-center gap-5"
                  >

                    <div
                      className={`${item.color}`}
                    >

                      {item.icon}

                    </div>

                    <div>

                      <p className="text-gray-400 text-sm">

                        {
                          item.label
                        }

                      </p>

                      <h2
                        className={`text-xl font-bold mt-1 ${item.color}`}
                      >

                        {
                          item.value
                        }

                      </h2>

                    </div>

                  </div>

                )
              )}

            </div>

          </div>

          {/* HARDWARE */}

          <div className="xl:col-span-1 bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <h2 className="text-3xl font-bold mb-7">

              SPESIFIKASI HARDWARE

            </h2>

            <div className="space-y-5">

              {[
  {
    name: "ESP32",
    icon: <Cpu size={30} />,
  },

  {
    name: "HC-SR04",
    icon: <Radio size={30} />,
  },

  {
    name: "GPS Neo-7M",
    icon: <Map size={30} />,
  },

].map((item, index) => (

  <div
    key={index}
    className="
      bg-[#0b172d]
      border
      border-[#13203a]
      rounded-3xl
      px-6
      py-7
      flex
      items-center
      justify-between
    "
  >

    <div className="flex items-center gap-5">

      <div className="text-cyan-400">

        {item.icon}

      </div>

      <div>

        <h2 className="text-2xl font-bold">

          {item.name}

        </h2>

        <p className="text-gray-400 text-base mt-1">

          Hardware Monitoring System

        </p>

      </div>

    </div>

    <div
      className={`text-lg font-bold px-4 py-2 rounded-xl ${
        isOnline
          ? "bg-green-500/15 text-green-400"
          : "bg-red-500/15 text-red-400"
      }`}
    >

      {isOnline
        ? "Aktif"
        : "Offline"}

    </div>

  </div>

))}

            </div>

          </div>

          {/* STATUS REALTIME */}

<div className="xl:col-span-1 bg-[#071226] border border-[#13203a] rounded-3xl p-6">

  <h2 className="text-3xl font-bold mb-7">

    STATUS SISTEM REALTIME

  </h2>

  <div className="space-y-5">

    {[
      {
        title: "ESP32 Online",

        value:
          isOnline
            ? "Connected"
            : "Disconnected",
      },

      {
        title: "GPS Aktif",

        value:
          isOnline
            ? "Realtime"
            : "Offline",
      },

      {
        title: "Sensor Aktif",

        value:
          isOnline
            ? "Monitoring"
            : "Tidak Aktif",
      },

      {
        title: "Supabase Connected",

        value: "Database Online",
      },
    ].map((item, index) => (

      <div
        key={index}
        className="bg-[#0b172d] border border-[#13203a] rounded-2xl p-5"
      >

        <div className="flex justify-between items-center">

          <div>

            <p className="text-gray-400 text-sm">

              {item.title}

            </p>

            <h2
              className={`text-2xl font-bold mt-2 ${
                item.value === "Disconnected" ||
                item.value === "Offline" ||
                item.value === "Tidak Aktif"
                  ? "text-red-400"
                  : "text-green-400"
              }`}
            >

              {item.value}

            </h2>

          </div>

          <div
            className={`w-5 h-5 rounded-full animate-pulse ${
              item.value === "Disconnected" ||
              item.value === "Offline" ||
              item.value === "Tidak Aktif"
                ? "bg-red-400"
                : "bg-green-400"
            }`}
          ></div>

        </div>

      </div>

    ))}

  </div>

</div>

        </div>

      </main>

    </div>
  );
}