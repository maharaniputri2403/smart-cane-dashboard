"use client";

import { useEffect, useState } from "react";

import dynamic from "next/dynamic";

import { useRouter } from "next/navigation";

import {
  Menu,
  UserCircle2,
  Clock3,
  MapPin,
  Navigation,
  LocateFixed,
  Satellite,
  LogOut,
  LayoutDashboard,
  MapPinned,
  Activity,
  Bell,
  Info,
  Waves,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

const MapRealtime = dynamic(
  () => import("../../components/MapRealtime"),
  {
    ssr: false,
  }
);

export default function LokasiGPS() {

  const router = useRouter();

  const [dataSensor, setDataSensor] =
    useState(null);

  const [namaLokasi, setNamaLokasi] =
    useState("Mendeteksi lokasi...");

  const [currentTime, setCurrentTime] =
    useState("");

    const [sidebarOpen, setSidebarOpen] =
  useState(true);

  const [historyLokasi, setHistoryLokasi] =
    useState([]);

  const [gpsAktif, setGpsAktif] =
    useState(false);

  // =========================
  // GET NAMA LOKASI
  // =========================

  async function getLocationName(lat, lon) {

    try {

      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
        {
          headers: {
            "User-Agent": "smart-cane-app",
          },
        }
      );

      const result = await response.json();

      if (result.address) {

        const kota =
          result.address.city ||
          result.address.town ||
          result.address.village ||
          result.address.county ||
          "Lokasi tidak diketahui";

        const provinsi =
          result.address.state || "";

        setNamaLokasi(
          `${kota}, ${provinsi}`
        );
      }

    } catch (error) {

      console.log(error);

      setNamaLokasi(
        "Lokasi tidak ditemukan"
      );
    }
  }

  // =========================
  // JAM WIB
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
  // STATUS GPS REALTIME
  // =========================

  useEffect(() => {

    let timeout;

    const channelGPS = supabase

      .channel("gps-status")

      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "tongkat_tunanetra_pintar",
        },

        () => {

          // GPS AKTIF
          setGpsAktif(true);

          // RESET TIMER
          clearTimeout(timeout);

          // JIKA 15 DETIK TIDAK ADA DATA BARU
          timeout = setTimeout(() => {

            setGpsAktif(false);

          }, 15000);
        }
      )

      .subscribe();

    return () => {

      clearTimeout(timeout);

      supabase.removeChannel(channelGPS);

    };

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

      getLocationName(
        data[0].latitude,
        data[0].longitude
      );
    }
  }

  // =========================
  // GET HISTORY
  // =========================

  async function getHistory() {

    const { data, error } = await supabase
      .from("tongkat_tunanetra_pintar")
      .select("*")
      .order("id", { ascending: false })
      .limit(5);

    if (!error) {

      setHistoryLokasi(data);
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
  // REALTIME DATA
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

    const channel = supabase

      .channel("realtime-lokasi")

      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tongkat_tunanetra_pintar",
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

  }, [router]);

  if (!dataSensor) {

    return (

      <div className="min-h-screen bg-[#020817] flex items-center justify-center text-white text-3xl">

        Loading...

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
    className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition cursor-pointer"
  >

    <LayoutDashboard size={24} />

    <span className="text-lg">

      Dashboard

    </span>

  </div>

  {/* LOKASI GPS */}

  <div
    onClick={() =>
      router.push("/lokasi-gps")
    }
    className="bg-blue-600 rounded-2xl px-5 py-4 flex items-center gap-4 shadow-xl shadow-blue-500/20 cursor-pointer"
  >

    <MapPinned size={24} />

    <span className="text-lg">

      Lokasi GPS

    </span>

  </div>

  {/* MONITORING SENSOR */}

  <div
    onClick={() =>
      router.push("/monitoring-sensor")
    }
    className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition cursor-pointer"
  >

    <Activity size={24} />

    <span className="text-lg">

      Monitoring Sensor

    </span>

  </div>

  {/* RIWAYAT DATA */}

  <div
    onClick={() =>
      router.push("/riwayat-data")
    }
    className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition cursor-pointer"
  >

    <Bell size={24} />

    <span className="text-lg">

      Riwayat Data

    </span>

  </div>

  {/* INFORMASI SISTEM */}

  <div
    onClick={() =>
      router.push("/informasi-sistem")
    }
    className="hover:bg-[#0d1830] rounded-2xl px-5 py-4 flex items-center gap-4 transition cursor-pointer"
  >

    <Info size={24} />

    <span className="text-lg">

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

                Lokasi GPS

              </h1>

              <p className="text-gray-400 mt-2 text-lg">

                Menampilkan lokasi realtime perangkat dan informasi detail koordinat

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

        {/* GRID */}

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">

          {/* MAP */}

          <div className="xl:col-span-3 bg-[#071226] border border-[#13203a] rounded-3xl p-5">

            <h2 className="text-3xl font-bold mb-5 uppercase">

              Peta Lokasi Realtime

            </h2>

            <div className="overflow-hidden rounded-3xl border border-[#13203a]">

              <MapRealtime
  latitude={dataSensor.latitude}
  longitude={dataSensor.longitude}
  tujuan={dataSensor.tujuan}
/>

            </div>

            <div className="mt-5 flex justify-end">

              <button
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps?q=${dataSensor.latitude},${dataSensor.longitude}`,
                    "_blank"
                  )
                }
                className="bg-blue-600 hover:bg-blue-700 transition px-6 py-3 rounded-2xl text-lg font-semibold shadow-lg shadow-blue-500/20"
              >

                Buka di Google Maps

              </button>

            </div>

          </div>

          {/* INFORMASI LOKASI */}

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-5 flex flex-col justify-between">

            <div>

              <h2 className="text-2xl font-bold uppercase mb-6">

                Informasi Lokasi

              </h2>

              <div className="space-y-7">

                {[
                  {
                    icon: <MapPin className="text-blue-400" />,
                    label: "Latitude",
                    value: dataSensor.latitude,
                  },
                  {
                    icon: <Navigation className="text-blue-400" />,
                    label: "Longitude",
                    value: dataSensor.longitude,
                  },
                  {
                    icon: <LocateFixed className="text-blue-400" />,
                    label: "Lokasi",
                    value: namaLokasi,
                  },
                  {
                    icon: <Clock3 className="text-blue-400" />,
                    label: "Update Terakhir",
                    value: currentTime,
                  },
                ].map((item, index) => (

                  <div
                    key={index}
                    className="flex justify-between items-center border-b border-[#13203a] pb-4"
                  >

                    <div className="flex items-center gap-3 text-gray-300">

                      {item.icon}

                      <span className="text-lg">

                        {item.label}

                      </span>

                    </div>

                    <span className="font-semibold text-lg text-right max-w-[180px] break-words">

                      {item.value}

                    </span>

                  </div>

                ))}

              </div>

            </div>

           <div className="mt-8 bg-[#0b172d] border border-[#13203a] rounded-2xl p-5">

  {(() => {

    const gpsOnline =

      dataSensor?.latitude &&
      dataSensor?.longitude &&

      Date.now() -
        new Date(
          dataSensor?.created_at
        ).getTime()

      <

      30000;

    return (

      <>

        <div className="flex justify-between items-center">

          <div>

            <p className="text-gray-400 text-lg">

              Status GPS

            </p>

            <h2
              className={`text-4xl font-bold mt-3 ${
                gpsOnline
                  ? "text-green-400"
                  : "text-red-400"
              }`}
            >

              {gpsOnline
                ? "Aktif"
                : "Offline"}

            </h2>

          </div>

          <Satellite
            size={50}
            className={`${
              gpsOnline
                ? "text-green-400"
                : "text-red-400"
            }`}
          />

        </div>

        <p className="text-gray-400 mt-5 text-lg leading-relaxed">

          {gpsOnline

            ? "GPS berhasil terhubung dan mengirim koordinat realtime ke dashboard monitoring."

            : "GPS tidak aktif atau perangkat tidak mengirim data lokasi realtime."}

        </p>

      </>

    );

  })()}

</div>

</div>

</div>

        {/* HISTORI */}

        <div className="mt-6 bg-[#071226] border border-[#13203a] rounded-3xl p-6">

          <h2 className="text-3xl font-bold uppercase mb-6">

            Histori Pergerakan

          </h2>

          <div className="space-y-6">

            {historyLokasi.map((item, index) => (

              <div
                key={index}
                className="flex items-center justify-between border-b border-[#13203a] pb-5"
              >

                <div className="flex items-center gap-4">

                  <div className="w-4 h-4 rounded-full bg-green-400 shadow-lg shadow-green-400/30"></div>

                 <div>

  <h2 className="text-lg font-semibold">

    {new Date(item.created_at)
      .toLocaleTimeString("id-ID", {
        timeZone: "Asia/Jakarta",
      })}

  </h2>

  <p className="text-gray-400 mt-1">

    {namaLokasi}

  </p>

  <div className="mt-3 text-lg text-cyan-400 space-y-2 font-semibold">

    <p>

      Latitude :
      {" "}
      {item.latitude}

    </p>

    <p>

      Longitude :
      {" "}
      {item.longitude}

    </p>

  </div>

</div>

                </div>

                <span className="text-blue-400 text-lg">

                  GPS Realtime

                </span>

              </div>

            ))}

          </div>

        </div>

      </main>

    </div>
  );
}