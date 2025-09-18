import React, { useEffect, useState, useContext } from "react";
import { assets } from "../../assets/assets";
import { AdminContext } from "../../context/AdminContext";
import { AppContext } from "../../context/AppContext";

const AllAppointments = () => {
  const { aToken, appointments, cancelAppointment, getAllAppointments } =
    useContext(AdminContext);
  const { slotDateFormat, calculateAge, currency } = useContext(AppContext);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    if (aToken) {
      getAllAppointments();
    }
  }, [aToken]);

  // Filtered appointments
const getPatientById = (id) => patients.find(p => p.id === id) || { name: "Unknown", image: "/default-patient.png", dob: null };
const getDoctorById = (id) => doctors.find(d => d.id === id) || { name: "Unknown", image: "/default-doctor.png" };

const filteredAppointments = (appointments || []).filter((item) => {
  const patient = getPatientById(item.patient_id);
  const doctor = getDoctorById(item.doctor_id);

  const patientName = patient.name.toLowerCase();
  const doctorName = doctor.name.toLowerCase();

  const matchesSearch =
    patientName.includes(search.toLowerCase()) ||
    doctorName.includes(search.toLowerCase());

  const matchesStatus =
    statusFilter === "All" ||
    (statusFilter === "Completed" && item.is_completed) ||
    (statusFilter === "Cancelled" && item.cancelled) ||
    (statusFilter === "Active" && !item.cancelled && !item.is_completed);

  return matchesSearch && matchesStatus;
});

  return (
    <div className="w-full max-w-7xl m-5 space-y-5">
      {/* Title + Export */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <p className="text-xl font-semibold text-gray-700">
          All Appointments
        </p>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-700 transition">
          ⬇️ Export CSV
        </button>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <input
          type="text"
          placeholder="Search patient/doctor..."
          className="px-3 py-2 border rounded-lg w-60 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Appointments Table */}
      <div className="bg-white border rounded-lg text-sm max-h-[75vh] overflow-y-auto">
        {/* Header */}
        <div className="hidden sm:grid grid-cols-[0.5fr_3fr_1fr_3fr_3fr_1fr_1fr] py-3 px-6 border-b bg-gray-50 sticky top-0 z-10">
          <p>#</p>
          <p>Patient</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Doctor</p>
          <p>Fees</p>
          <p>Status</p>
        </div>

        {/* Rows */}
        {filteredAppointments.length > 0 ? (
          filteredAppointments.map((item, index) => (
            <div
              key={index}
              className="flex flex-wrap justify-between sm:grid sm:grid-cols-[0.5fr_3fr_1fr_3fr_3fr_1fr_1fr] items-center text-gray-600 py-3 px-6 border-b hover:bg-gray-50"
            >
              <p className="max-sm:hidden">{index + 1}</p>

              {/* Patient */}
              <div className="flex items-center gap-2">
                <img
                  src={item.userData.image}
                  className="w-8 h-8 rounded-full"
                  alt=""
                />
                <p className="font-medium">{item.userData.name}</p>
              </div>

              {/* Age */}
              <p className="max-sm:hidden">
                {calculateAge(item.userData.dob)}
              </p>

              {/* Date & Time */}
              <p>
                {slotDateFormat(item.slotDate)}, {item.slotTime}
              </p>

              {/* Doctor */}
              <div className="flex items-center gap-2">
                <img
                  src={item.docData.image}
                  className="w-8 h-8 rounded-full bg-gray-200"
                  alt=""
                />
                <p className="font-medium">{item.docData.name}</p>
              </div>

              {/* Fees */}
              <p className="font-semibold">
                {currency}
                {item.amount}
              </p>

              {/* Status */}
              {item.cancelled ? (
                <span className="px-3 py-1 text-xs rounded-full bg-red-100 text-red-600 font-medium">
                  Cancelled
                </span>
              ) : item.isCompleted ? (
                <span className="px-3 py-1 text-xs rounded-full bg-green-100 text-green-600 font-medium">
                  Completed
                </span>
              ) : (
                <button
                  onClick={() => cancelAppointment(item._id)}
                  className="px-3 py-1 text-xs rounded-full bg-yellow-100 text-yellow-600 font-medium hover:bg-yellow-200 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          ))
        ) : (
          <p className="text-center py-6 text-gray-500">
            No appointments found.
          </p>
        )}
      </div>
    </div>
  );
};

export default AllAppointments;
