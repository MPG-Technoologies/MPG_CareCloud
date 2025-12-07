"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Patient = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  sex: string | null;
  date_of_birth: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
};

type Appointment = {
  id: string;
  scheduled_at: string;
  status: string | null;
  reason: string | null;
};

type Admission = {
  id: string;
  admission_date: string;
  discharge_date: string | null;
  ward: string | null;
  room: string | null;
  bed: string | null;
  diagnosis: string | null;
};

export default function PatientDetailsPage() {
  const params = useParams<{ id: string }>();
  const patientId = params?.id as string | undefined;

  const supabase = getSupabaseBrowserClient();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!patientId) {
      setErrorMsg("Missing patient id.");
      setLoading(false);
      return;
    }

    async function load() {
      setLoading(true);
      setErrorMsg(null);

      const [
        { data: patientData, error: patientError },
        { data: apptData, error: apptError },
        { data: admData, error: admError },
      ] = await Promise.all([
        supabase
          .from("patients")
          .select(
            "id, first_name, last_name, sex, date_of_birth, phone, email, address, created_at"
          )
          .eq("id", patientId)
          .maybeSingle(),
        supabase
          .from("appointments")
          .select("id, scheduled_at, status, reason")
          .eq("patient_id", patientId)
          .order("scheduled_at", { ascending: false }),
        supabase
          .from("admissions")
          .select(
            "id, admission_date, discharge_date, ward, room, bed, diagnosis"
          )
          .eq("patient_id", patientId)
          .order("admission_date", { ascending: false }),
      ]);

      const firstErrorMessage =
        patientError?.message || apptError?.message || admError?.message;

      if (firstErrorMessage) {
        console.error("Patient details error:", firstErrorMessage, {
          patientError,
          apptError,
          admError,
        });
        setErrorMsg(firstErrorMessage);
        setLoading(false);
        return;
      }

      setPatient(patientData ?? null);
      setAppointments(apptData ?? []);
      setAdmissions(admData ?? []);
      setLoading(false);
    }

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId]);

  function formatName(p: Patient | null) {
    if (!p) return "";
    const parts = [p.first_name, p.last_name].filter(Boolean);
    return parts.length ? parts.join(" ") : "Unnamed patient";
  }

  function formatDate(date: string | null) {
    if (!date) return "—";
    return new Date(date).toLocaleString();
  }

  if (!patientId) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Patient"
          description="Invalid patient id in URL."
        />
        <p className="text-sm text-red-600">Missing patient id.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={patient ? formatName(patient) : "Patient"}
        description="Patient overview: demographics, appointments, and admissions."
      />

      <div className="text-xs text-slate-500 mb-2">
        <Link
          href="/dashboard/patients"
          className="underline-offset-2 hover:underline"
        >
          ← Back to patients
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading patient details...</p>
      ) : errorMsg ? (
        <p className="text-sm text-red-600">Error: {errorMsg}</p>
      ) : !patient ? (
        <p className="text-sm text-slate-500">
          Patient not found. It may have been deleted.
        </p>
      ) : (
        <>
          {/* Demographics */}
          <Card>
            <CardHeader>
              <CardTitle>Demographics</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3 md:grid-cols-2 text-sm">
                <div>
                  <dt className="text-slate-500">Name</dt>
                  <dd className="text-slate-900">{formatName(patient)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Sex</dt>
                  <dd className="text-slate-900">{patient.sex ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Date of birth</dt>
                  <dd className="text-slate-900">
                    {patient.date_of_birth
                      ? new Date(patient.date_of_birth).toLocaleDateString()
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Registered</dt>
                  <dd className="text-slate-900">
                    {formatDate(patient.created_at)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Phone</dt>
                  <dd className="text-slate-900">{patient.phone ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Email</dt>
                  <dd className="text-slate-900">{patient.email ?? "—"}</dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="text-slate-500">Address</dt>
                  <dd className="text-slate-900">
                    {patient.address ?? "—"}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Appointments */}
          <Card>
            <CardHeader>
              <CardTitle>Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              {appointments.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No appointments recorded for this patient yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-3 py-2 text-left font-medium text-slate-600">
                          Date &amp; time
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600">
                          Status
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600">
                          Reason
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((a) => (
                        <tr
                          key={a.id}
                          className="border-b border-slate-100 hover:bg-slate-50"
                        >
                          <td className="px-3 py-2 text-slate-900">
                            {formatDate(a.scheduled_at)}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {a.status ?? "—"}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {a.reason ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Admissions */}
          <Card>
            <CardHeader>
              <CardTitle>Admissions</CardTitle>
            </CardHeader>
            <CardContent>
              {admissions.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No admissions recorded for this patient yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-3 py-2 text-left font-medium text-slate-600">
                          Admission date
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600">
                          Discharge date
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600">
                          Location
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600">
                          Diagnosis
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {admissions.map((adm) => (
                        <tr
                          key={adm.id}
                          className="border-b border-slate-100 hover:bg-slate-50"
                        >
                          <td className="px-3 py-2 text-slate-900">
                            {formatDate(adm.admission_date)}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {formatDate(adm.discharge_date)}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {[adm.ward, adm.room, adm.bed]
                              .filter(Boolean)
                              .join(" / ") || "—"}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {adm.diagnosis ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
