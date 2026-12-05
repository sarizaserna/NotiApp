
import React, { useMemo, useState, useEffect } from "react";
import {
  Search,
  Filter,
  MapPin,
  Clock3,
  Loader2,
  X,
  Trash2,
  Image as ImageIcon,
  Video,
  CalendarDays,
  Tag,
  ChevronDown,
  FileText,
} from "lucide-react";

import {
  fetchReports,
  fetchMyReports,
  deleteReport,
} from "../services/api";

import ReportsMap from "./ReportsMap";
import "./Reports.css";

const BACKEND_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

function Reports({ reports: parentReports = [], showToast }) {
  const [reportsList, setReportsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Todos");
  const [selected, setSelected] = useState(null);
  const [myReportIds, setMyReportIds] = useState([]);
  const [deletingReport, setDeletingReport] = useState(false);

  // Cargar reportes
  useEffect(() => {
    let isMounted = true;

    const loadReports = async () => {
      setLoading(true);

      try {
        const data = await fetchReports();

        if (isMounted) {
          const reports = Array.isArray(data)
            ? data
            : Array.isArray(data?.reports)
              ? data.reports
              : [];

          setReportsList(reports);
        }
      } catch (error) {
        console.error("Error al cargar reportes:", error);

        if (isMounted) {
          setReportsList(
            Array.isArray(parentReports) ? parentReports : []
          );

          showToast?.(
            "No se pudieron cargar los reportes.",
            "error"
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadReports();

    return () => {
      isMounted = false;
    };
  }, []);

  // Identificar reportes del usuario conectado
  useEffect(() => {
    let isMounted = true;

    const loadMyReports = async () => {
      if (!localStorage.getItem("token")) {
        setMyReportIds([]);
        return;
      }

      try {
        const data = await fetchMyReports();

        const ownReports = Array.isArray(data)
          ? data
          : Array.isArray(data?.reports)
            ? data.reports
            : [];

        if (isMounted) {
          setMyReportIds(
            ownReports.map((report) => String(report.id))
          );
        }
      } catch (error) {
        console.error(
          "Error al consultar reportes propios:",
          error
        );

        if (isMounted) setMyReportIds([]);
      }
    };

    loadMyReports();

    return () => {
      isMounted = false;
    };
  }, []);

  // URL de imágenes y videos
  const getMediaUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;

    return `${BACKEND_URL}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const isVideo = (url) => {
    if (!url) return false;

    const cleanUrl = url.toLowerCase().split("?")[0];

    return (
      cleanUrl.endsWith(".mp4") ||
      cleanUrl.endsWith(".mov") ||
      cleanUrl.endsWith(".webm")
    );
  };

  const getStatusLabel = (value) => {
    return String(value || "pendiente")
      .replace(/_/g, " ")
      .toLowerCase();
  };

  const statusClass = (value) => {
    const normalized = getStatusLabel(value);

    if (normalized === "resuelto") {
      return "report-status status-completed";
    }

    if (normalized === "en proceso") {
      return "report-status status-progress";
    }

    if (normalized === "rechazado") {
      return "report-status status-rejected";
    }

    if (normalized === "asignado") {
      return "report-status status-assigned";
    }

    return "report-status status-pending";
  };

  const formatDate = (value) => {
    if (!value) return "Fecha no disponible";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return date.toLocaleDateString("es-CO", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getReportLocation = (report) => {
    return (
      report.ubicacionTexto ||
      report.ubicacion_texto ||
      report.direccion ||
      report.location ||
      "Ubicación no disponible"
    );
  };

  const getReportDate = (report) => {
    return (
      report.creadoEn ||
      report.created_at ||
      report.date ||
      null
    );
  };

  // Búsqueda y filtros
  const filteredReports = useMemo(() => {
    return reportsList.filter((report) => {
      const code = String(
        report.codigo || report.code || report.id || ""
      );

      const type = String(
        report.tipo || report.type || ""
      );

      const location = getReportLocation(report);

      const currentStatus = getStatusLabel(
        report.estado || report.status
      );

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        code.toLowerCase().includes(searchText) ||
        type.toLowerCase().replace(/_/g, " ").includes(searchText) ||
        location.toLowerCase().includes(searchText);

      const matchesStatus =
        status === "Todos" ||
        currentStatus === status.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [reportsList, search, status]);

  // Eliminar reporte propio
  const handleDeleteReport = async (reportId) => {
    if (deletingReport) return;

    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar este reporte? Esta acción no se puede deshacer."
    );

    if (!confirmed) return;

    try {
      setDeletingReport(true);

      await deleteReport(reportId);

      setReportsList((previous) =>
        previous.filter(
          (report) => String(report.id) !== String(reportId)
        )
      );

      setMyReportIds((previous) =>
        previous.filter(
          (id) => String(id) !== String(reportId)
        )
      );

      setSelected(null);

      showToast?.(
        "Reporte eliminado correctamente.",
        "success"
      );
    } catch (error) {
      console.error("Error al eliminar reporte:", error);

      if (showToast) {
        showToast(
          error.message || "No se pudo eliminar el reporte.",
          "error"
        );
      } else {
        window.alert(
          error.message || "No se pudo eliminar el reporte."
        );
      }
    } finally {
      setDeletingReport(false);
    }
  };

  // Detalle del reporte
  const renderReportDetail = (report) => {
    const reportCode =
      report.codigo || report.code || report.id;

    const reportType =
      report.tipo || report.type || "No especificada";

    const reportStatus =
      report.estado || report.status || "pendiente";

    const reportDescription =
      report.descripcion ||
      report.description ||
      "Sin descripción disponible.";

    const reportLocation = getReportLocation(report);
    const reportDate = getReportDate(report);

    const isMyReport = myReportIds.includes(
      String(report.id)
    );

    return (
      <section className="report-detail-panel">
        <div className="report-detail-header">
          <div>
            <span className="report-detail-eyebrow">
              Información del reporte
            </span>

            <h3>{reportCode}</h3>
          </div>

          <button
            type="button"
            className="report-close-button"
            onClick={() => setSelected(null)}
            aria-label="Cerrar detalle"
          >
            <X size={17} />
          </button>
        </div>

        <div className="report-detail-grid">
          <div className="report-detail-item">
            <span className="report-detail-label">
              <Tag size={14} />
              Categoría
            </span>

            <strong>
              {reportType.replace(/_/g, " ")}
            </strong>
          </div>

          <div className="report-detail-item">
            <span className="report-detail-label">
              <Clock3 size={14} />
              Estado
            </span>

            <span className={statusClass(reportStatus)}>
              {getStatusLabel(reportStatus)}
            </span>
          </div>

          <div className="report-detail-item report-detail-full">
            <span className="report-detail-label">
              <FileText size={14} />
              Descripción
            </span>

            <p>{reportDescription}</p>
          </div>

          <div className="report-detail-item">
            <span className="report-detail-label">
              <MapPin size={14} />
              Ubicación
            </span>

            <p>{reportLocation}</p>
          </div>

          <div className="report-detail-item">
            <span className="report-detail-label">
              <CalendarDays size={14} />
              Fecha de radicado
            </span>

            <p>{formatDate(reportDate)}</p>
          </div>

          {report.prioridad && (
            <div className="report-detail-item">
              <span className="report-detail-label">
                Prioridad
              </span>

              <p className="report-priority-value">
                {report.prioridad}
              </p>
            </div>
          )}
        </div>

        {isMyReport && (
          <div className="report-detail-actions">
            <button
              type="button"
              className="report-delete-button"
              onClick={() => handleDeleteReport(report.id)}
              disabled={deletingReport}
            >
              {deletingReport ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Trash2 size={15} />
              )}

              {deletingReport
                ? "Eliminando..."
                : "Eliminar mi reporte"}
            </button>
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="reports-page">
      <header className="reports-heading">
        <div>
          <span className="reports-eyebrow">
            NOTIAPP BOGOTÁ
          </span>

          <h1>Consulta de reportes</h1>

          <p>
            Consulta la información y el estado de los reportes
            registrados en la plataforma.
          </p>
        </div>

        <div className="reports-total">
          <FileText size={19} />
          <div>
            <strong>{filteredReports.length}</strong>
            <span>reportes encontrados</span>
          </div>
        </div>
      </header>

      <div className="reports-map-container">
        <ReportsMap reports={reportsList} />
      </div>

      <section className="reports-filter-panel">
        <div className="reports-search-box">
          <Search size={17} />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código, categoría o ubicación..."
            aria-label="Buscar reportes"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpiar búsqueda"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="reports-status-filter">
          <Filter size={16} />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filtrar por estado"
          >
            <option value="Todos">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Asignado">Asignado</option>
            <option value="En proceso">En proceso</option>
            <option value="Resuelto">Resuelto</option>
            <option value="Rechazado">Rechazado</option>
          </select>

          <ChevronDown size={15} />
        </div>
      </section>

      {loading ? (
        <div className="reports-loading">
          <Loader2 size={30} className="animate-spin" />
          <p>Cargando reportes...</p>
        </div>
      ) : (
        <section className="reports-list">
          <div className="reports-list-heading">
            <div>
              <h2>Reportes registrados</h2>
              <p>Selecciona un reporte para consultar sus detalles.</p>
            </div>

            <span>{filteredReports.length} resultados</span>
          </div>

          {filteredReports.length > 0 ? (
            filteredReports.map((report) => {
              const rawUrl =
                report.urlImagen ||
                report.imageUrl ||
                report.image ||
                report.url_imagen;

              const mediaUrl = getMediaUrl(rawUrl);
              const hasVideo = isVideo(mediaUrl);

              const reportCode =
                report.codigo || report.code || report.id;

              const reportType =
                report.tipo ||
                report.type ||
                "Categoría no especificada";

              const reportDescription =
                report.descripcion ||
                report.description ||
                "Sin descripción disponible.";

              const reportStatus =
                report.estado || report.status || "pendiente";

              const reportDate = getReportDate(report);
              const reportLocation = getReportLocation(report);

              const isSelected =
                selected &&
                String(selected.id) === String(report.id);

              return (
                <article
                  className={`report-list-entry ${
                    isSelected ? "report-entry-selected" : ""
                  }`}
                  key={report.id || reportCode}
                >
                  <div className="report-list-card">
                    <div className="report-list-content">
                      <div className="report-list-top">
                        <div className="report-code">
                          <span>REPORTE</span>
                          <strong>{reportCode}</strong>
                        </div>

                        <span className={statusClass(reportStatus)}>
                          {getStatusLabel(reportStatus)}
                        </span>
                      </div>

                      <h3 className="report-list-title">
                        {reportType.replace(/_/g, " ")}
                      </h3>

                      <p className="report-list-description">
                        {reportDescription}
                      </p>

                      <div className="report-list-meta">
                        <span title={reportLocation}>
                          <MapPin size={14} />
                          {reportLocation}
                        </span>

                        <span>
                          <CalendarDays size={14} />
                          {formatDate(reportDate)}
                        </span>
                      </div>

                      <div className="report-list-actions">
                        <button
                          type="button"
                          className="report-detail-button"
                          onClick={() =>
                            setSelected(isSelected ? null : report)
                          }
                        >
                          {isSelected ? "Cerrar detalle" : "Ver detalle"}
                          <ChevronDown
                            size={15}
                            className={isSelected ? "chevron-open" : ""}
                          />
                        </button>
                      </div>
                    </div>

                    {mediaUrl && (
                      <div className="report-media-thumbnail">
                        {hasVideo ? (
                          <>
                            <video
                              src={mediaUrl}
                              muted
                              preload="metadata"
                              playsInline
                            />

                            <span className="report-media-label">
                              <Video size={13} />
                              Video
                            </span>
                          </>
                        ) : (
                          <>
                            <img
                              src={mediaUrl}
                              alt={`Evidencia de ${reportType}`}
                              loading="lazy"
                            />

                            <span className="report-media-label">
                              <ImageIcon size={13} />
                              Foto
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {isSelected && renderReportDetail(report)}
                </article>
              );
            })
          ) : (
            <div className="reports-empty">
              <Search size={34} />
              <h3>No encontramos reportes</h3>
              <p>
                Intenta cambiar el texto de búsqueda o los filtros.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default Reports;
