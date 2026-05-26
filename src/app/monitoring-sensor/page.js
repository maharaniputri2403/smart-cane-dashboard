"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  LayoutDashboard,
  MapPinned,
  Activity,
  LogOut,
  Menu,
  UserCircle2,
  Accessibility,
  Shield,
  Clock3,
  Radio,
  AlertTriangle,
  TriangleAlert,
  Bell,
Info,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { supabase } from "../../lib/supabase";

export default function MonitoringSensor() {

  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] =
    useState(true);

  const [dataSensor, setDataSensor] =
    useState(null);
    
const [currentTime, setCurrentTime] =
  useState("");

  const [historyData, setHistoryData] =
    useState([]);

  // =========================
  // GET DATA TERBARU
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
  // GET HISTORY
  // =========================

  async function getHistory() {

    const { data, error } =
      await supabase
        .from("tongkat_tunanetra_pintar")
        .select("*")
        .order("id", {
          ascending: false,
        })
        .limit(15);

    if (!error) {

      setHistoryData(data);

    }
  }

  // =========================
  // REALTIME
  // =========================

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
// REALTIME
// =========================

useEffect(() => {

  getData();

  getHistory();

  const channel = supabase
    .channel("monitoring-sensor")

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

        getHistory();

      }
    )

    .subscribe();

  return () => {

    supabase.removeChannel(channel);

  };

}, []);

  // =========================
  // LOADING
  // =========================

  if (!dataSensor) {

    return (

      <div className="min-h-screen bg-[#020817] flex items-center justify-center text-white text-4xl font-bold">

        Loading Monitoring Sensor...

      </div>

    );
  }

  // =========================
  // MINI CHART
  // =========================

  const miniHalangan =
    historyData
      .slice()
      .reverse()
      .map((item) => ({
        value: item.jarak_sensor1,
      }));

  const miniLubang =
    historyData
      .slice()
      .reverse()
      .map((item) => ({
        value: item.jarak_sensor2,
      }));

  // =========================
  // GRAFIK BESAR
  // =========================

  const grafikHalangan =
    historyData
      .slice()
      .reverse()
      .map((item, index) => ({
        time: `${10 + index}:${15 + index}`,
        value: item.jarak_sensor1,
      }));

  const grafikLubang =
    historyData
      .slice()
      .reverse()
      .map((item, index) => ({
        time: `${10 + index}:${15 + index}`,
        value: item.jarak_sensor2,
      }));

  return (

    <div className="min-h-screen bg-[#020817] text-white flex">

      {/* ================= SIDEBAR ================= */}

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
    justify-between
    transition-all
    duration-300
  `}
>

        <div>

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

<div className="px-4 mt-10 space-y-3">

  {/* DASHBOARD */}

  <div
    onClick={() => router.push("/")}
    className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 cursor-pointer transition-all duration-300"
  >

    <LayoutDashboard size={24} />

    {sidebarOpen && (

      <span className="text-lg">

        Dashboard

      </span>

    )}

  </div>

  {/* LOKASI GPS */}

  <div
    onClick={() => router.push("/lokasi-gps")}
    className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 cursor-pointer transition-all duration-300"
  >

    <MapPinned size={24} />

    {sidebarOpen && (

      <span className="text-lg">

        Lokasi GPS

      </span>

    )}

  </div>

  {/* MONITORING SENSOR */}

  <div
    onClick={() =>
      router.push("/monitoring-sensor")
    }
    className="bg-blue-600 rounded-2xl px-5 py-4 flex items-center gap-4 cursor-pointer"
  >

    <Activity size={24} />

    {sidebarOpen && (

      <span className="text-lg font-medium">

        Monitoring Sensor

      </span>

    )}

  </div>

  {/* RIWAYAT DATA */}

  <div
    onClick={() =>
      router.push("/riwayat-data")
    }
    className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 cursor-pointer transition-all duration-300"
  >

    <Bell size={24} />

    {sidebarOpen && (

      <span className="text-lg">

        Riwayat Data

      </span>

    )}

  </div>

  {/* INFORMASI SISTEM */}

  <div
    onClick={() =>
      router.push("/informasi-sistem")
    }
    className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 cursor-pointer transition-all duration-300"
  >

    <Info size={24} />

    {sidebarOpen && (

      <span className="text-lg">

        Informasi Sistem

      </span>

    )}

  </div>

</div>

        </div>

        {/* LOGOUT */}

<div className="p-5 border-t border-[#13203a]">

  <button
    onClick={async () => {

      await supabase.auth.signOut();

      router.push("/login");

    }}
    className="
      w-full
      bg-red-500/10
      border
      border-red-500
      rounded-2xl
      py-4
      flex
      items-center
      justify-center
      gap-3
      hover:bg-red-500
      hover:text-white
      transition-all
      duration-300
      text-red-400
      font-semibold
      text-lg
    "
  >

    <LogOut size={22} />

    {sidebarOpen && (

      <span>

        Logout

      </span>

    )}

  </button>

</div>

</aside>

      {/* ================= MAIN ================= */}

      <main className="flex-1 p-6 overflow-y-auto">

        {/* HEADER */}

        <div className="flex justify-between items-center mb-8">

          <div className="flex items-center gap-5">

            <button
              onClick={() =>
                setSidebarOpen(
                  !sidebarOpen
                )
              }
              className="bg-[#071226] border border-[#13203a] w-14 h-14 rounded-2xl flex items-center justify-center"
            >

              <Menu size={28} />

            </button>

            <div>

              <h1 className="text-5xl font-bold">

                Monitoring Sensor

              </h1>

              <p className="text-gray-400 text-lg mt-2">

                Monitoring realtime sensor tongkat pintar

              </p>

            </div>

          </div>

         <div className="flex items-center gap-6">

  {/* JAM */}

  <div className="text-right">

    <div className="flex items-center gap-2 text-gray-300 justify-end">

      <Clock3 size={18} />

      <span className="text-lg">

        {currentTime}

      </span>

    </div>

  </div>

  {/* ADMIN */}

  <div className="flex items-center gap-4 bg-[#071226] border border-[#13203a] rounded-2xl px-5 py-3">

    <UserCircle2
      size={45}
      className="text-cyan-400"
    />
            <div>

              <h2 className="text-xl font-bold">

                Admin

              </h2>

              <p className="text-green-400">

                Online

              </p>

            </div>

          </div>

        </div>

         </div>

        {/* STATUS BAR */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6 flex justify-between items-center">

            <div>

              <p className="text-gray-400 text-lg">

                Status Sistem

              </p>

              <h2
                className={`text-4xl font-bold mt-3 ${
                  Date.now() -
                    new Date(
                      dataSensor?.created_at ||
                        Date.now()
                    ).getTime() <
                  10000
                    ? "text-green-400"
                    : "text-white"
                }`}
              >

                {Date.now() -
                  new Date(
                    dataSensor?.created_at ||
                      Date.now()
                  ).getTime() <
                10000
                  ? "Aktif"
                  : "Offline"}

              </h2>

            </div>

            <Shield
              size={50}
              className="text-green-400"
            />

          </div>

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6 flex justify-between items-center">

            <div>

              <p className="text-gray-400 text-lg">

                Update Terakhir

              </p>

              <h2 className="text-cyan-400 text-3xl font-bold mt-3">

                {new Date(
                  dataSensor?.created_at ||
                    Date.now()
                ).toLocaleTimeString("id-ID")}

              </h2>

            </div>

            <Clock3
              size={50}
              className="text-cyan-400"
            />

          </div>

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6 flex justify-between items-center">

            <div>

              <p className="text-gray-400 text-lg">

                Update Realtime

              </p>

              <h2 className="text-violet-400 text-4xl font-bold mt-3">

                1000 ms

              </h2>

            </div>

            <Radio
              size={50}
              className="text-violet-400"
            />

          </div>

        </div>

        {/* CARD SENSOR */}

       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

  {/* HALANGAN */}

  <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

    <div className="flex justify-between items-start">

      <div>

        <h2 className="text-2xl font-bold">

          Sensor Halangan

        </h2>

        <p className="text-gray-400 text-sm mt-1">

          Ultrasonik HC-SR04

        </p>

      </div>

      <AlertTriangle
        size={34}
        className="text-red-400"
      />

    </div>

    <h1 className="text-6xl font-bold text-cyan-400 mt-6">

      {dataSensor?.jarak_sensor1} cm

    </h1>

    <p className="text-gray-400 text-lg mt-2">

      Jarak Halangan

    </p>

    <div
      className={`mt-4 inline-block px-4 py-2 rounded-xl text-lg font-bold ${
        dataSensor?.status_halangan ===
        "Bahaya"
          ? "bg-red-500/20 text-red-400"
          : "bg-yellow-500/20 text-yellow-400"
      }`}
    >

      {dataSensor?.status_halangan}

    </div>

    <div className="mt-5 h-[90px]">

      <ResponsiveContainer width="100%" height="100%">

        <AreaChart data={miniHalangan}>

          <Area
            type="monotone"
            dataKey="value"
            stroke="#06b6d4"
            fill="#06b6d4"
            fillOpacity={0.15}
            strokeWidth={4}
          />

        </AreaChart>

      </ResponsiveContainer>

    </div>

    <div className="border-t border-[#13203a] pt-4 mt-4 space-y-2">

      <div className="flex justify-between text-lg">

        <span className="text-gray-400">

          Status:

        </span>

        <span className="text-cyan-400 font-semibold">

          {dataSensor?.status_halangan}

        </span>

      </div>

      <div className="flex justify-between text-lg">

        <span className="text-gray-400">

          Update:

        </span>

        <span className="text-white">

          {new Date(
            dataSensor?.created_at
          ).toLocaleTimeString("id-ID")}

        </span>

      </div>

    </div>

  </div>

  {/* LUBANG */}

  <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

    <div className="flex justify-between items-start">

      <div>

        <h2 className="text-2xl font-bold">

          Sensor Lubang

        </h2>

        <p className="text-gray-400 text-sm mt-1">

          Ultrasonik HC-SR04

        </p>

      </div>

      <TriangleAlert
        size={34}
        className="text-orange-400"
      />

    </div>

    <h1 className="text-6xl font-bold text-orange-400 mt-6">

      {dataSensor?.jarak_sensor2} cm

    </h1>

    <p className="text-gray-400 text-lg mt-2">

      Deteksi Lubang

    </p>

    <div
      className={`mt-4 inline-block px-4 py-2 rounded-xl text-lg font-bold ${
        dataSensor?.status_lubang ===
        "Lubang"
          ? "bg-red-500/20 text-red-400"
          : "bg-yellow-500/20 text-yellow-400"
      }`}
    >

      {dataSensor?.status_lubang}

    </div>

    <div className="mt-5 h-[90px]">

      <ResponsiveContainer width="100%" height="100%">

        <AreaChart data={miniLubang}>

          <Area
            type="monotone"
            dataKey="value"
            stroke="#f97316"
            fill="#f97316"
            fillOpacity={0.15}
            strokeWidth={4}
          />

        </AreaChart>

      </ResponsiveContainer>

    </div>

    <div className="border-t border-[#13203a] pt-4 mt-4 space-y-2">

      <div className="flex justify-between text-lg">

        <span className="text-gray-400">

          Status:

        </span>

        <span className="text-orange-400 font-semibold">

          {dataSensor?.status_lubang}

        </span>

      </div>

      <div className="flex justify-between text-lg">

        <span className="text-gray-400">

          Update:

        </span>

        <span className="text-white">

          {new Date(
            dataSensor?.created_at
          ).toLocaleTimeString("id-ID")}

        </span>

      </div>

    </div>

  </div>

  {/* DETEKSI HALANGAN */}

  <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6 flex flex-col justify-between">

    <div>

      <div className="flex justify-between items-center">

        <h2 className="text-2xl font-bold">

          Deteksi Halangan

        </h2>

        <div className="w-4 h-4 rounded-full bg-cyan-400 animate-pulse"></div>

      </div>

      <h1
        className={`text-6xl font-bold mt-8 ${
          dataSensor?.status_halangan ===
          "Bahaya"
            ? "text-red-400"
            : "text-green-400"
        }`}
      >

        {dataSensor?.status_halangan}

      </h1>

      <p className="text-gray-400 text-lg mt-4">

        Monitoring objek depan realtime

      </p>

    </div>

    <div className="mt-10">

      <div className="w-full h-3 bg-[#13203a] rounded-full overflow-hidden">

        <div
          className={`h-full rounded-full ${
  dataSensor?.jarak_sensor1 === 0
    ? "bg-green-400 w-1/3"
    : dataSensor?.jarak_sensor1 < 20
    ? "bg-red-400 w-full"
    : dataSensor?.jarak_sensor1 < 50
    ? "bg-yellow-400 w-2/3"
    : "bg-green-400 w-1/3"
}`}
        ></div>

      </div>

      <div className="mt-3 text-lg text-cyan-400 font-semibold">

        Status Sensor Halangan

      </div>

    </div>

  </div>

  {/* DETEKSI LUBANG */}

  <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6 flex flex-col justify-between">

    <div>

      <div className="flex justify-between items-center">

        <h2 className="text-2xl font-bold">

          Deteksi Lubang

        </h2>

        <div className="w-4 h-4 rounded-full bg-violet-400 animate-pulse"></div>

      </div>

      <h1
        className={`text-6xl font-bold mt-8 ${
          dataSensor?.status_lubang ===
          "Lubang"
            ? "text-red-400"
            : "text-green-400"
        }`}
      >

        {dataSensor?.status_lubang}

      </h1>

      <p className="text-gray-400 text-lg mt-4">

        Monitoring permukaan jalan realtime

      </p>

    </div>

    <div className="mt-10">

      <div className="w-full h-3 bg-[#13203a] rounded-full overflow-hidden">

        <div
          className={`h-full rounded-full ${
  dataSensor?.jarak_sensor2 < 55
    ? "bg-green-400 w-1/3"
    : dataSensor?.jarak_sensor2 >= 55 &&
      dataSensor?.jarak_sensor2 <= 59
    ? "bg-yellow-400 w-2/3"
    : "bg-red-400 w-full"
}`}
        ></div>

      </div>

      <div className="mt-3 text-lg text-violet-400 font-semibold">

        Status Sensor Lubang

      </div>

    </div>

  </div>

</div>

        {/* GRAFIK */}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">

          {/* HALANGAN */}

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <h2 className="text-3xl font-bold mb-6">

              Grafik Halangan

            </h2>

            <div className="h-[320px]">

              <ResponsiveContainer width="100%" height="100%">

                <LineChart data={grafikHalangan}>

                  <XAxis
                    dataKey="time"
                    stroke="#94a3b8"
                  />

                  <YAxis stroke="#94a3b8" />

                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#3b82f6"
                    strokeWidth={4}
                  />

                </LineChart>

              </ResponsiveContainer>

            </div>

          </div>

          {/* LUBANG */}

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <h2 className="text-3xl font-bold mb-6">

              Grafik Lubang

            </h2>

            <div className="h-[320px]">

              <ResponsiveContainer width="100%" height="100%">

<LineChart data={grafikLubang}>

  <XAxis
    dataKey="time"
    stroke="#94a3b8"
  />

  <YAxis stroke="#94a3b8" />

  <Tooltip />

  <Line
    type="monotone"
    dataKey="value"
    stroke="#f97316"
    strokeWidth={4}
  />

</LineChart>

              </ResponsiveContainer>

            </div>

          </div>

        </div>

      </main>

    </div>

  );
}