"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  Menu,
  UserCircle2,
  Clock3,
  LayoutDashboard,
  MapPinned,
  Activity,
  Bell,
  Info,
  LogOut,
  Accessibility,
  Search,
  FileDown,
  Filter,
  TriangleAlert,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

export default function RiwayatData() {

  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] =
    useState(true);

  const [currentTime, setCurrentTime] =
    useState("");

  const [dataRiwayat, setDataRiwayat] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [filterStatus, setFilterStatus] =
    useState("Semua");

  const [currentPage, setCurrentPage] =
    useState(1);

  const [dataPerPage, setDataPerPage] =
  useState(10);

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
// AUTO DELETE DATA LAMA
// =========================

async function autoDeleteOldData() {

  const { data } =
    await supabase
      .from("tongkat_tunanetra_pintar")
      .select("id")
      .order("id", {
        ascending: false,
      });

  if (data && data.length > 5000) {

    const deleteIds =
      data
        .slice(5000)
        .map((item) => item.id);

    await supabase
      .from("tongkat_tunanetra_pintar")
      .delete()
      .in("id", deleteIds);

  }

}

// =========================
// GET DATA
// =========================

async function getData() {

  // HAPUS DATA LAMA
  await autoDeleteOldData();

  // AMBIL DATA TERBARU
  const { data, error } =
    await supabase
      .from("tongkat_tunanetra_pintar")
      .select("*")
      .order("id", {
        ascending: false,
      })
      .range(0, 5000);

  if (!error) {

    setDataRiwayat(data);

  }

}

  // =========================
  // REALTIME
  // =========================

  useEffect(() => {

    getData();

    const channel = supabase
      .channel("riwayat-data")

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

        }
      )

      .subscribe();

    return () => {

      supabase.removeChannel(channel);

    };

  }, []);

  // =========================
  // FILTER DATA
  // =========================

  const filteredData =
    dataRiwayat.filter((item) => {

      const cocokSearch =
        item.tujuan
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          );

      const cocokStatus =

  filterStatus === "Semua"

    ? true

    : filterStatus === "Halangan"

    ? item.status_halangan !== "Aman"

    : filterStatus === "Lubang"

    ? item.status_lubang !== "Aman"

    : item.status_halangan === "Aman" &&
      item.status_lubang === "Aman";

      return (
        cocokSearch &&
        cocokStatus
      );

    });

  // =========================
  // PAGINATION
  // =========================

  const totalPages = Math.ceil(
    filteredData.length / dataPerPage
  );

  const startIndex =
    (currentPage - 1) * dataPerPage;

  const currentData =
    filteredData.slice(
      startIndex,
      startIndex + dataPerPage
    );

  // =========================
  // STATISTIK
  // =========================

  const totalBahaya =
    dataRiwayat.filter(
      (item) =>
        item.status_halangan ===
          "Bahaya" ||
        item.status_lubang ===
          "Lubang"
    ).length;

  const totalAman =
    dataRiwayat.filter(
      (item) =>
        item.status_halangan ===
          "Aman" &&
        item.status_lubang ===
          "Aman"
    ).length;

  // =========================
  // EXPORT CSV
  // =========================

  function exportCSV() {

    const header = [
      "Waktu",
      "Jarak Halangan",
      "Jarak Lubang",
      "Status Halangan",
      "Status Lubang",
      "Latitude",
      "Longitude",
      "Tujuan",
    ];

    const rows = dataRiwayat.map(
      (item) => [
        item.created_at,
        item.jarak_sensor1,
        item.jarak_sensor2,
        item.status_halangan,
        item.status_lubang,
        item.latitude,
        item.longitude,
        item.tujuan,
      ]
    );

    const csvContent =
      [header, ...rows]
        .map((e) => e.join(","))
        .join("\n");

    const blob = new Blob(
      [csvContent],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const link =
      document.createElement("a");

    link.href =
      URL.createObjectURL(blob);

    link.download =
      "riwayat_data.csv";

    link.click();
  }

  // =========================
  // LOGOUT
  // =========================

  async function handleLogout() {

    await supabase.auth.signOut();

    router.push("/login");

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

          <div className="bg-blue-600 rounded-2xl px-5 py-4 flex items-center gap-4 shadow-xl shadow-blue-500/20 cursor-pointer">

            <Bell size={24} />

            <span className="text-lg">

              Riwayat Data

            </span>

          </div>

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

                Riwayat Data

              </h1>

              <p className="text-gray-400 mt-2 text-lg">

                Menampilkan seluruh data sensor realtime dan histori monitoring perangkat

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

        {/* STATISTIK */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <p className="text-gray-400 text-lg">

              Total Data

            </p>

            <h1 className="text-5xl font-bold mt-4 text-cyan-400">

              {dataRiwayat.length}

            </h1>

          </div>

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <p className="text-gray-400 text-lg">

              Status Aman

            </p>

            <h1 className="text-5xl font-bold mt-4 text-green-400">

              {totalAman}

            </h1>

          </div>

          <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6">

            <p className="text-gray-400 text-lg">

              Status Bahaya

            </p>

            <h1 className="text-5xl font-bold mt-4 text-red-400">

              {totalBahaya}

            </h1>

          </div>

        </div>

        {/* FILTER */}

        <div className="bg-[#071226] border border-[#13203a] rounded-3xl p-6 mb-6 flex flex-col xl:flex-row gap-5 justify-between">

          <div className="flex items-center gap-4 flex-1 bg-[#0b172d] border border-[#13203a] rounded-2xl px-5">

            <Search size={24} />

            <input
              type="text"
              placeholder="Cari tujuan lokasi..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              className="bg-transparent outline-none w-full h-16 text-lg"
            />

          </div>

          <div className="flex items-center gap-4">

            <div className="flex items-center gap-3 bg-[#0b172d] border border-[#13203a] rounded-2xl px-5 h-16">

              <Filter size={22} />

             <select
  value={filterStatus}
  onChange={(e) =>
    setFilterStatus(e.target.value)
  }
  className="
    bg-[#0b172d]
    border
    border-[#13203a]
    rounded-xl
    px-4
    py-3
    text-white
    outline-none
  "
>

  <option value="Semua">
    Semua
  </option>

  <option value="Halangan">
    Halangan
  </option>

  <option value="Lubang">
    Lubang
  </option>

  <option value="Aman">
    Aman
  </option>

</select>

            </div>

            <button
              onClick={exportCSV}
              className="bg-blue-600 hover:bg-blue-700 transition rounded-2xl px-6 h-16 flex items-center gap-3 text-lg font-semibold"
            >

              <FileDown size={22} />

              Export CSV

            </button>

          </div>

        </div>

        {/* TABLE */}

        <div className="bg-[#071226] border border-[#13203a] rounded-3xl overflow-hidden">

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-[#0b172d]">

                <tr className="text-left">

                  {[
                    "Waktu",
                    "Halangan",
                    "Lubang",
                    "Status Halangan",
                    "Status Lubang",
                    "Latitude",
                    "Longitude",
                    "Tujuan",
                  ].map((item, index) => (

                    <th
                      key={index}
                      className="px-6 py-5 text-lg"
                    >

                      {item}

                    </th>

                  ))}

                </tr>

              </thead>

              <tbody>

                {currentData.map(
                  (item, index) => (

                    <tr
                      key={index}
                      className="border-t border-[#13203a] hover:bg-[#0b172d] transition"
                    >

                      <td className="px-6 py-5">

                        {new Date(
                          item.created_at
                        ).toLocaleString(
                          "id-ID"
                        )}

                      </td>

                      <td className="px-6 py-5 text-cyan-400 font-semibold">

                        {item.jarak_sensor1} cm

                      </td>

                      <td className="px-6 py-5 text-orange-400 font-semibold">

                        {item.jarak_sensor2} cm

                      </td>

                      <td className="px-6 py-5">

                        <span
                          className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                            item.status_halangan ===
                            "Bahaya"
                              ? "bg-red-500/20 text-red-400"
                              : item.status_halangan ===
                                "Waspada"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-green-500/20 text-green-400"
                          }`}
                        >

                          {
                            item.status_halangan
                          }

                        </span>

                      </td>

                      <td className="px-6 py-5">

                        <span
                          className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                            item.status_lubang ===
                            "Lubang"
                              ? "bg-red-500/20 text-red-400"
                              : "bg-green-500/20 text-green-400"
                          }`}
                        >

                          {
                            item.status_lubang
                          }

                        </span>

                      </td>

                      <td className="px-6 py-5">

                        {item.latitude}

                      </td>

                      <td className="px-6 py-5">

                        {item.longitude}

                      </td>

                      <td className="px-6 py-5 text-cyan-400 font-medium">

                        {item.tujuan}

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        </div>

{/* PAGINATION */}

<div className="flex flex-col xl:flex-row items-center justify-between gap-5 mt-8 bg-[#071226] border border-[#13203a] rounded-3xl px-6 py-5">

  {/* LEFT */}

  <div className="flex items-center gap-4">

    {/* PREV */}

    <button
      onClick={() => {

        if (currentPage > 1) {

          setCurrentPage(
            currentPage - 1
          );

        }

      }}
      className="
        w-12 h-12
        rounded-xl
        bg-[#0b172d]
        border border-[#13203a]
        hover:bg-[#13203a]
        transition
      "
    >

      ←

    </button>

    {/* PAGE INPUT */}

    <div className="flex items-center gap-3">

      <span className="text-gray-400 text-lg">

        Page

      </span>

      <input
        type="number"
        value={currentPage}
        min={1}
        max={totalPages}
        onChange={(e) => {

          const page =
            Number(e.target.value);

          if (
            page >= 1 &&
            page <= totalPages
          ) {

            setCurrentPage(page);

          }

        }}
        className="
          w-24
          bg-[#0b172d]
          border border-[#13203a]
          rounded-xl
          px-4 py-3
          text-center
          text-lg
          outline-none
        "
      />

      <span className="text-gray-400 text-lg">

        of {totalPages}

      </span>

    </div>

    {/* NEXT */}

    <button
      onClick={() => {

        if (
          currentPage < totalPages
        ) {

          setCurrentPage(
            currentPage + 1
          );

        }

      }}
      className="
        w-12 h-12
        rounded-xl
        bg-[#0b172d]
        border border-[#13203a]
        hover:bg-[#13203a]
        transition
      "
    >

      →

    </button>

  </div>

  {/* RIGHT */}

  <div className="flex items-center gap-5">

    {/* ROWS */}

    <select
      value={dataPerPage}
      onChange={(e) => {

        setDataPerPage(
          Number(e.target.value)
        );

        setCurrentPage(1);

      }}
      className="
        bg-[#0b172d]
        border border-[#13203a]
        rounded-xl
        px-4 py-3
        text-white
        outline-none
      "
    >

      <option value={10}>
        10 rows
      </option>

      <option value={25}>
        25 rows
      </option>

      <option value={50}>
        50 rows
      </option>

    </select>

    {/* TOTAL */}

    <div className="text-gray-300 text-lg">

      {dataRiwayat.length.toLocaleString(
        "id-ID"
      )} records

    </div>

  </div>

</div>

      </main>

    </div>
  );
}