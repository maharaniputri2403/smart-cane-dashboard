"use client";

import { useEffect, useState } from "react";

import dynamic from "next/dynamic";

import { useRouter } from "next/navigation";

import {
  LayoutDashboard,
  MapPinned,
  Activity,
  Bell,
  Info,
  LogOut,
  ShieldCheck,
  Wifi,
  MapPin,
  TriangleAlert,
  Volume2,
  Waves,
  Clock3,
  UserCircle2,
  Menu,
  AlertTriangle,
  Radio,
  CircleGauge,
  Accessibility,
  Route,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  Tooltip,
  YAxis,
  AreaChart,
  Area,
} from "recharts";

import { supabase } from "../lib/supabase";

// =========================
// MAP
// =========================

const MapRealtime = dynamic(
  () => import("../components/MapRealtime"),
  {
    ssr: false,
  }
);

export default function Home() {

  const router = useRouter();

  const [dataSensor, setDataSensor] = useState(null);

  const [historyData, setHistoryData] = useState([]);

  const [todayData, setTodayData] =
  useState([]);

  const [currentTime, setCurrentTime] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(true);

  // =========================
  // JAM REALTIME WIB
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

    const { data, error } = await supabase
      .from("tongkat_tunanetra_pintar")
      .select("*")
      .order("id", { ascending: false })
      .limit(1);

    if (!error && data.length > 0) {

      setDataSensor(data[0]);
    }
  }

   // =========================
  // GET HISTORY
  // =========================

  async function getHistory() {

    const { data, error } = await supabase
      .from("tongkat_tunanetra_pintar")
      .select("*")
      .order("id", {
        ascending: false,
      })
      .limit(10);

    if (!error) {

      setHistoryData(data);

    } else {

      console.log(
        "Error Get History:",
        error
      );

    }
  }

  // =========================
  // GET TODAY DATA
  // =========================

  async function getTodayData() {

    const today =
      new Date()
        .toISOString()
        .split("T")[0];

    const { data, error } =
      await supabase
        .from(
          "tongkat_tunanetra_pintar"
        )
        .select("*")
        .gte(
          "created_at",
          `${today}T00:00:00`
        )
        .order("id", {
          ascending: false,
        });

    if (!error) {

      setTodayData(data);

    } else {

      console.log(
        "Error Get Today Data:",
        error
      );

    }
  }

  // =========================
  // LOGOUT
  // =========================

  async function handleLogout() {

    await supabase.auth.signOut();

    router.push("/login");
  }

  // =========================
  // REALTIME
  // =========================

  useEffect(() => {

    async function checkUser() {

      const { data } =
        await supabase.auth.getSession();

      if (!data.session) {

        router.push("/login");
      }
    }

    checkUser();

    getData();

    getHistory();

    getTodayData();

    const channel = supabase
      .channel("realtime-monitoring")

      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "tongkat_tunanetra_pintar",
        },

        () => {

          getData();

          getHistory();

          getTodayData();
        }
      )

      .subscribe();

    return () => {

      supabase.removeChannel(channel);
    };

  }, [router]);

   // =========================
  // DATA GRAFIK
  // =========================

  const chartData = historyData
    .slice()
    .reverse()
    .map((item) => ({

      time: new Date(
        item.created_at
      ).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),

      jarak: item.jarak_sensor1 || 0,

    }));

// =========================
// MINI WAVEFORM
// =========================

const miniChart = historyData
  .slice(0, 10)
  .reverse()
  .map((item) => ({
    halangan: item.jarak_sensor1 || 0,
    lubang: item.jarak_sensor2 || 0,
  }));

  // =========================
// STATUS ONLINE
// =========================

const isOnline =

  dataSensor &&

  Date.now() -
    new Date(
      dataSensor?.created_at
    ).getTime()

  <

  5 * 60 * 1000;

// =========================
// STATUS GPS
// =========================

const gpsOnline =

  isOnline &&

  Number(dataSensor?.latitude) !== 0 &&
Number(dataSensor?.longitude) !== 0;

  // =========================
  // LOADING
  // =========================

  if (!dataSensor) {

    return (

      <div className="bg-[#020817] min-h-screen flex items-center justify-center text-white text-3xl">

        Loading Dashboard...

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

            <div>

              <h1 className="text-4xl font-bold">

                Smart Cane

              </h1>

              <p className="text-gray-400 text-sm mt-1">

                Tongkat Pintar Tunanetra

              </p>

            </div>

          </div>

        </div>

        {/* MENU */}

<div className="flex-1 p-5 space-y-4">

  {/* DASHBOARD */}

  <div
    onClick={() => router.push("/")}
    className="bg-blue-600 rounded-2xl px-5 py-4 flex items-center gap-4 shadow-xl shadow-blue-500/20 cursor-pointer hover:scale-[1.02] transition-all duration-300"
  >

    <LayoutDashboard size={24} />

    <span className="text-lg font-medium">

      Dashboard

    </span>

  </div>

  {/* LOKASI GPS */}

  <div
    onClick={() => router.push("/lokasi-gps")}
    className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition-all duration-300 cursor-pointer hover:translate-x-1"
  >

    <MapPinned size={24} />

    <span className="text-lg font-medium">

      Lokasi GPS

    </span>

  </div>

{/* MONITORING SENSOR */}

<div
  onClick={() => router.push("/monitoring-sensor")}
  className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition-all duration-300 cursor-pointer hover:translate-x-1"
>

  <Activity size={24} />

  <span className="text-lg font-medium">

    Monitoring Sensor

  </span>

</div>

{/* RIWAYAT DATA */}

<div
  onClick={() =>
    router.push("/riwayat-data")
  }
  className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition-all duration-300 cursor-pointer hover:translate-x-1"
>

  <Bell size={24} />

  <span className="text-lg font-medium">

    Riwayat Data

  </span>

</div>

{/* INFORMASI SISTEM */}

<div
  onClick={() =>
    router.push("/informasi-sistem")
  }
  className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition-all duration-300 cursor-pointer hover:translate-x-1"
>

  <Info size={24} />

  <span className="text-lg font-medium">

    Informasi Sistem

  </span>

</div>

</div>

        {/* LOGOUT */}

        <div className="p-5">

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
    setSidebarOpen(!sidebarOpen)
  }
  className="bg-[#071226] border border-[#13203a] p-4 rounded-2xl"
>
              <Menu size={26} />

            </button>

            <div>

              <h1 className="text-5xl font-bold">

                Dashboard

              </h1>

              <p className="text-gray-400 mt-2 text-lg">

                Monitoring Tongkat Pintar Secara Real-Time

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

        {/* STATUS TOP */}

        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-6 mb-7">

                    {[
            {
              title: "STATUS ALAT",

              value:
                isOnline
                  ? "Aktif"
                  : "Offline",

              desc:
                isOnline
                  ? "Perangkat berjalan normal"
                  : "Perangkat tidak aktif",

              icon: <ShieldCheck size={40} />,
            },

            {
              title: "KONEKSI ESP32",

              value:
                isOnline
                  ? "Online"
                  : "Offline",

              desc:
                isOnline
                  ? "ESP32 terhubung ke database realtime"
                  : "ESP32 tidak mengirim data",

              icon: <Wifi size={40} />,
            },

            {
              title: "GPS",

              value:
                gpsOnline
                  ? "Tersambung"
                  : "Offline",

              desc:
                gpsOnline
                  ? "Lokasi realtime aktif"
                  : "GPS tidak mengirim lokasi",

              icon: <MapPin size={40} />,
            },
          ].map((item, index) => (

            <div
              key={index}
              className="bg-[#071226] border border-[#13203a] rounded-3xl p-6 shadow-xl"
            >

              <div className="flex justify-between items-center">

                <div>

                  <p className="text-gray-400">

                    {item.title}

                  </p>

                  <h2
                    className={`text-5xl font-bold mt-3 ${
                      item.value === "Offline"
                        ? "text-white"
                        : "text-green-400"
                    }`}
                  >

                    {item.value}

                  </h2>

                  <p className="text-gray-400 mt-3">

                    {item.desc}

                  </p>

                </div>

                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    item.value === "Offline"

                      ? "bg-white text-black shadow-white/30"

                      : "bg-green-500 text-white shadow-green-500/30"
                  }`}
                >

                  {item.icon}

                </div>

              </div>

            </div>

          ))}

        </div>

        {/* MAIN GRID */}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-7">

          {/* LEFT */}

          <div className="xl:col-span-2 space-y-7">

            {/* MONITORING SENSOR */}

            <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

              <h2 className="text-3xl font-bold mb-6">

                MONITORING SENSOR

              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

                {/* CARD */}

                {[
  {
    title: "JARAK HALANGAN",

    value: `${dataSensor.jarak_sensor1} cm`,

    badge: dataSensor.status_halangan,

    color:
      dataSensor.status_halangan === "Bahaya"
        ? "#ef4444"
        : "#22c55e",

    icon: (
      <AlertTriangle
        className="text-red-400"
        size={28}
      />
    ),
  },

  {
    title: "JARAK LUBANG",

    value: `${dataSensor.jarak_sensor2} cm`,

    badge: dataSensor.status_lubang,

    color:
      dataSensor.status_lubang === "Lubang"
        ? "#f97316"
        : "#22c55e",

    icon: (
      <TriangleAlert
        className="text-orange-400"
        size={28}
      />
    ),
  },

  {
    title: "DETEKSI HALANGAN",

    value: dataSensor.status_halangan,

    badge: "Realtime",

    color:
      dataSensor.status_halangan === "Bahaya"
        ? "#ef4444"
        : "#22c55e",

    icon: (
      <Radio
        className="text-green-400"
        size={28}
      />
    ),
  },

  {
    title: "DETEKSI LUBANG",

    value: dataSensor.status_lubang,

    badge: "Realtime",

    color:
      dataSensor.status_lubang === "Lubang"
        ? "#f97316"
        : "#22c55e",

    icon: (
      <Activity
        className="text-violet-400"
        size={28}
      />
    ),
  },
              ].map((item, index) => (

                  <div
                    key={index}
                    className="bg-[#0b172d] rounded-2xl border border-[#13203a] p-5 flex flex-col justify-between"
                  >

                    <div>

                      <div className="flex justify-between items-start">

                        <p className="text-gray-400 text-sm">
                          {item.title}
                        </p>

                        {item.icon}

                      </div>

                      <h2
                        className="text-4xl font-bold mt-5"
                        style={{
                          color: item.color,
                        }}
                      >
                        {item.value}
                      </h2>

                      <div
                        className="mt-4 inline-block px-4 py-2 rounded-xl text-sm text-white"
                        style={{
                          background: item.color,
                        }}
                      >
                        {item.badge}
                      </div>

                    </div>

                   {/* MINI GRAPH */}

{item.title === "JARAK HALANGAN" ||
item.title === "JARAK LUBANG" ? (

  <div className="h-[70px] mt-6">

    <ResponsiveContainer width="100%" height="100%">

      <AreaChart data={miniChart}>

        <YAxis hide />

        <Tooltip />

        <Area
          type="monotone"
          dataKey={
            item.title === "JARAK LUBANG"
              ? "lubang"
              : "halangan"
          }
          stroke={item.color}
          fill={item.color}
          fillOpacity={0.25}
          strokeWidth={3}
        />

      </AreaChart>

    </ResponsiveContainer>

  </div>

) : null}

                    </div>

                ))}

              </div>

            </div>

            {/* GRAFIK + STATISTIK */}

<div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

  {/* GRAFIK */}

  <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">

    {/* GRAFIK HALANGAN */}

    <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

      <div className="flex justify-between items-center mb-6">

        <h2 className="text-2xl font-bold">

          GRAFIK HALANGAN

        </h2>

        <div className="bg-[#0b172d] border border-[#13203a] px-3 py-1 rounded-xl text-gray-300 text-sm">

          Realtime

        </div>

      </div>

      <div className="h-[280px]">

        <ResponsiveContainer width="100%" height="100%">

          <LineChart data={chartData}>

            <XAxis
              dataKey="time"
              stroke="#94a3b8"
            />

            <YAxis stroke="#94a3b8" />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="jarak"
              stroke="#3b82f6"
              strokeWidth={4}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </div>

    {/* GRAFIK LUBANG */}

    <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

      <div className="flex justify-between items-center mb-6">

        <h2 className="text-2xl font-bold">

          GRAFIK LUBANG

        </h2>

        <div className="bg-[#0b172d] border border-[#13203a] px-3 py-1 rounded-xl text-gray-300 text-sm">

          Realtime

        </div>

      </div>

      <div className="h-[280px]">

        <ResponsiveContainer width="100%" height="100%">

          <LineChart
            data={historyData
              .slice()
              .reverse()
              .map((item) => ({

                time: new Date(
                  item.created_at
                ).toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),

                jarak:
                  item.jarak_sensor2 || 0,
              }))
            }
          >

            <XAxis
              dataKey="time"
              stroke="#94a3b8"
            />

            <YAxis stroke="#94a3b8" />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="jarak"
              stroke="#f97316"
              strokeWidth={4}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </div>

  </div>

              {/* STATISTIK */}

              <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

                <h2 className="text-2xl font-bold mb-6">

                  STATISTIK HARI INI

                </h2>

                <div className="grid grid-cols-2 gap-4">

                 {[
  {
    label: "HALANGAN",

    value: todayData.filter(
      (item) =>
        item.status_halangan === "Bahaya"
    ).length,

    color: "text-red-400",
  },

  {
    label: "LUBANG",

    value: todayData.filter(
      (item) =>
        item.status_lubang === "Lubang"
    ).length,

    color: "text-orange-400",
  },

  {
    label: "AMAN",

    value: todayData.filter(
      (item) =>
        item.status_halangan === "Aman"
    ).length,

    color: "text-green-400",
  },

  {
    label: "NORMAL",

    value: todayData.filter(
      (item) =>
        item.status_lubang === "Aman"
    ).length,

    color: "text-cyan-400",
  },

                  ].map((item, index) => (

                    <div
                      key={index}
                      className="bg-[#0b172d] rounded-2xl p-4"
                    >

                      <p className="text-gray-400 text-sm">

                        {item.label}

                      </p>

                      <h2 className={`text-5xl font-bold mt-3 ${item.color}`}>

                        {item.value}

                      </h2>

                    </div>

                  ))}

                </div>

              </div>

            </div>

            {/* RIWAYAT */}

            <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6 min-h-[450px]">

              <h2 className="text-3xl font-bold mb-6">

                RIWAYAT DATA TERBARU

              </h2>

              <div className="overflow-x-auto">

  <table className="w-full min-w-[1200px]">

                <thead>

  <tr className="border-b border-[#13203a] text-gray-400">

    <th className="p-4 text-left">
      Waktu
    </th>

    <th className="p-4 text-left">
      Jarak Sensor1
    </th>

    <th className="p-4 text-left">
      Jarak Senso2
    </th>

    <th className="p-4 text-left">
      Halangan
    </th>

    <th className="p-4 text-left">
      Lubang
    </th>

    <th className="p-4 text-left">
      Latitude
    </th>

    <th className="p-4 text-left">
      Longitude
    </th>

    <th className="p-4 text-left">
      Tujuan
    </th>

  </tr>

</thead>

                <tbody>

                  {historyData.map((item) => (

                    <tr
                      key={item.id}
                      className="border-b border-[#13203a]"
                    >

                      <td className="p-4">

                        {new Date(item.created_at)
                          .toLocaleString("id-ID", {

                            timeZone: "Asia/Jakarta",

                          })}

                      </td>

                      <td className="p-4">

                        {item.jarak_sensor1} cm

                      </td>

                      <td className="p-4">

                        {item.jarak_sensor2} cm

                      </td>

                      <td className="p-4 text-red-400">

                        {item.status_halangan}

                      </td>

                      <td className="p-4 text-orange-400">

                        {item.status_lubang}

                      </td>

<td className="p-4 text-cyan-400">

  {item.latitude}

</td>

<td className="p-4 text-blue-400">

  {item.longitude}

</td>

<td className="p-4 text-green-400">

  {item.tujuan}

</td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            </div>

          </div>

          {/* RIGHT */}

          <div className="space-y-7 flex flex-col h-full">

            {/* MAP */}

            <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

              <h2 className="text-3xl font-bold mb-6">

                LOKASI GPS

              </h2>

              {Number(dataSensor?.latitude) !== 0 &&
 Number(dataSensor?.longitude) !== 0 ? (

                <MapRealtime
                  latitude={
                    dataSensor.latitude
                  }
                  longitude={
                    dataSensor.longitude
                  }
                  tujuan={
                    dataSensor.tujuan
                  }
                />

              ) : (

                <div className="h-[400px] bg-[#0b172d] rounded-2xl flex items-center justify-center text-gray-400 text-2xl font-semibold">

                  GPS Tidak Aktif

                </div>

              )}

            </div>

{/* KOORDINAT REALTIME */}

<div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

  <h2 className="text-3xl font-bold mb-6">

    KOORDINAT REALTIME

  </h2>

  <div className="space-y-5">

    {/* LATITUDE */}

    <div className="bg-[#0b172d] border border-cyan-500 rounded-2xl p-5">

      <div className="flex items-center gap-4">

        <div className="bg-cyan-500/20 p-4 rounded-2xl">

          <MapPin
            size={30}
            className="text-cyan-400"
          />

        </div>

        <div>

          <p className="text-gray-400 text-sm">

            LATITUDE

          </p>

          <h2 className="text-cyan-400 text-3xl font-bold mt-2 break-all">

            {dataSensor.latitude || "-"}

          </h2>

        </div>

      </div>

    </div>

    {/* LONGITUDE */}

    <div className="bg-[#0b172d] border border-blue-500 rounded-2xl p-5">

      <div className="flex items-center gap-4">

        <div className="bg-blue-500/20 p-4 rounded-2xl">

          <MapPinned
            size={30}
            className="text-blue-400"
          />

        </div>

        <div>

          <p className="text-gray-400 text-sm">

            LONGITUDE

          </p>

          <h2 className="text-blue-400 text-3xl font-bold mt-2 break-all">

            {dataSensor.longitude || "-"}

          </h2>

        </div>

      </div>

    </div>

  </div>

</div>

{/* INFORMASI SISTEM */}

<div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6 flex-1">
  
  <h2 className="text-xl font-bold mb-6">

    INFORMASI SISTEM

  </h2>

  <div className="flex justify-between items-center h-full gap-6">

{/* KIRI */}

<div className="space-y-4 flex-1">

  {/* NAMA PERANGKAT */}

  <div className="bg-[#0b172d] border border-cyan-500 rounded-2xl p-2.5">

    <p className="text-gray-400 text-sm">

      NAMA PERANGKAT

    </p>

    <h2 className="text-cyan-400 text-xl font-bold mt-2">

      Smart Cane

    </h2>

  </div>

 {/* ESP32 */}

<div className="bg-[#0b172d] border border-green-500 rounded-2xl p-2.5">

  <p className="text-gray-400 text-sm">

    ESP32

  </p>

  <h2
    className={`text-xl font-bold mt-2 ${
      isOnline
        ? "text-green-400"
        : "text-white"
    }`}
  >

    {
      isOnline
        ? "Online"
        : "Offline"
    }

  </h2>

</div>

  {/* UPDATE TERAKHIR */}

  <div className="bg-[#0b172d] border border-blue-500 rounded-2xl p-2.5">

    <p className="text-gray-400 text-sm">

      UPDATE TERAKHIR

    </p>

    <h2 className="text-blue-400 text-xl font-bold mt-2 break-all">

      {new Date(
        dataSensor.created_at
      ).toLocaleString("id-ID")}

    </h2>

  </div>

  {/* DATA HARI INI */}

  <div className="bg-[#0b172d] border border-orange-500 rounded-2xl p-2.5">

    <p className="text-gray-400 text-sm">

      DATA HARI INI

    </p>

    <h2 className="text-orange-400 text-xl font-bold mt-2">

      {todayData.length}

    </h2>

  </div>

  {/* TUJUAN */}

  <div className="bg-[#0b172d] border border-green-500 rounded-2xl p-2.5">

    <p className="text-gray-400 text-sm">

      TUJUAN

    </p>

    <h2 className="text-green-400 text-xl font-bold mt-2 break-all">

      {dataSensor.tujuan || "-"}

    </h2>

  </div>

</div>

  </div>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}