import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Spinner } from "react-bootstrap";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { FaMoneyBillWave, FaShoppingBag, FaCheckCircle, FaClock } from "react-icons/fa";
import HeaderAdmin from "../../../components/HeaderAdmin";
import Footer from "../../../components/footer";
import "./style.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Tooltip,
  Legend
);

function AdminDashboardPage() {
  const API_URL = process.env.REACT_APP_API_URL;
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_URL}/admin/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const data = await res.json();
        setStats(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Lỗi khi tải dữ liệu dashboard:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchStats();
    return () => controller.abort();
  }, [API_URL, token]);

  if (loading || !stats) {
    return (
      <>
        <HeaderAdmin />
        <div className="dashboard-wrapper d-flex justify-content-center align-items-center">
          <Spinner animation="border" variant="primary" />
        </div>
      </>
    );
  }

  const totalRevenue = (stats.revenueByMonth || []).reduce(
    (sum, item) => sum + (item.total || 0),
    0
  );
  const { pending = 0, confirmed = 0, completed = 0, cancelled = 0 } =
    stats.orderStatus || {};
  const totalOrders = pending + confirmed + completed + cancelled;
  const processedOrders = confirmed + completed;

  const formatCompactVND = (value) => {
    if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B₫`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M₫`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K₫`;
    return `${value}₫`;
  };

  const revenueChart = {
    labels: stats.revenueByMonth.map((r) => r.month),
    datasets: [
      {
        label: "Doanh thu",
        data: stats.revenueByMonth.map((r) => r.total),
        backgroundColor: "rgba(37, 99, 235, 0.85)",
        hoverBackgroundColor: "#1d4ed8",
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 44,
      },
    ],
  };

  const revenueOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#0f172a",
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => ` Doanh thu: ${Number(ctx.raw).toLocaleString("vi-VN")} ₫`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#64748b", font: { size: 12 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: "#f1f5f9" },
        border: { display: false },
        ticks: {
          color: "#64748b",
          font: { size: 12 },
          callback: (val) => formatCompactVND(val),
        },
      },
    },
  };

  const orderStatusChart = {
    labels: ["Chờ duyệt", "Đã duyệt", "Hoàn tất", "Đã hủy"],
    datasets: [
      {
        label: "Số đơn",
        data: [pending, confirmed, completed, cancelled],
        backgroundColor: ["#94a3b8", "#3b82f6", "#10b981", "#ef4444"],
        borderColor: "#ffffff",
        borderWidth: 3,
        hoverOffset: 6,
      },
    ],
  };

  const orderStatusOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "66%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 18,
          color: "#334155",
          font: { size: 12, weight: "600" },
        },
      },
      tooltip: {
        backgroundColor: "#0f172a",
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const pct = totalOrders > 0 ? ((ctx.raw / totalOrders) * 100).toFixed(1) : 0;
            return ` ${ctx.label}: ${ctx.raw} đơn (${pct}%)`;
          },
        },
      },
    },
  };

  const topProductsChart = {
    labels: stats.topProducts.map((p) => p.name),
    datasets: [
      {
        label: "Số lượng bán",
        data: stats.topProducts.map((p) => p.sold),
        backgroundColor: ["#4f46e5", "#2563eb", "#0ea5e9", "#14b8a6", "#f59e0b"],
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 28,
      },
    ],
  };

  const topProductsOptions = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#0f172a",
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => ` Đã bán: ${ctx.raw} sản phẩm`,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: "#f1f5f9" },
        border: { display: false },
        ticks: { precision: 0, color: "#64748b" },
      },
      y: {
        grid: { display: false },
        ticks: { color: "#1e293b", font: { size: 12, weight: "600" } },
      },
    },
  };

  return (
    <>
      <HeaderAdmin />
      <div className="dashboard-wrapper">
        <Container>
          <div className="dashboard-header">
            <div>
              <h2 className="dashboard-title">Thống kê tổng quan</h2>
              <p className="dashboard-subtitle">
                Theo dõi doanh thu, trạng thái đơn hàng và sản phẩm bán chạy
              </p>
            </div>
          </div>

          {/* 4 KPI Summary Cards */}
          <Row className="g-3 mb-4">
            <Col xs={12} sm={6} lg={3}>
              <Card className="kpi-card">
                <div className="kpi-card-body">
                  <div>
                    <div className="kpi-label">Tổng doanh thu</div>
                    <h4 className="kpi-value text-primary">
                      {totalRevenue.toLocaleString("vi-VN")}₫
                    </h4>
                  </div>
                  <div
                    className="kpi-icon-box"
                    style={{ backgroundColor: "#eff6ff", color: "#2563eb" }}
                  >
                    <FaMoneyBillWave />
                  </div>
                </div>
              </Card>
            </Col>

            <Col xs={12} sm={6} lg={3}>
              <Card className="kpi-card">
                <div className="kpi-card-body">
                  <div>
                    <div className="kpi-label">Tổng đơn hàng</div>
                    <h4 className="kpi-value">{totalOrders}</h4>
                  </div>
                  <div
                    className="kpi-icon-box"
                    style={{ backgroundColor: "#f5f3ff", color: "#7c3aed" }}
                  >
                    <FaShoppingBag />
                  </div>
                </div>
              </Card>
            </Col>

            <Col xs={12} sm={6} lg={3}>
              <Card className="kpi-card">
                <div className="kpi-card-body">
                  <div>
                    <div className="kpi-label">Đã duyệt / Hoàn tất</div>
                    <h4 className="kpi-value text-success">{processedOrders}</h4>
                  </div>
                  <div
                    className="kpi-icon-box"
                    style={{ backgroundColor: "#ecfdf5", color: "#10b981" }}
                  >
                    <FaCheckCircle />
                  </div>
                </div>
              </Card>
            </Col>

            <Col xs={12} sm={6} lg={3}>
              <Card className="kpi-card">
                <div className="kpi-card-body">
                  <div>
                    <div className="kpi-label">Chờ duyệt</div>
                    <h4 className="kpi-value text-warning">{pending}</h4>
                  </div>
                  <div
                    className="kpi-icon-box"
                    style={{ backgroundColor: "#fffbeb", color: "#f59e0b" }}
                  >
                    <FaClock />
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Charts Row 1 */}
          <Row className="g-4 mb-4">
            <Col lg={7}>
              <Card className="chart-card">
                <div className="chart-card-header">
                  <h5 className="chart-card-title">Doanh thu theo tháng</h5>
                  <span className="chart-card-badge">VNĐ</span>
                </div>
                <div className="chart-container-bar">
                  <Bar data={revenueChart} options={revenueOptions} />
                </div>
              </Card>
            </Col>

            <Col lg={5}>
              <Card className="chart-card">
                <div className="chart-card-header">
                  <h5 className="chart-card-title">Trạng thái đơn hàng</h5>
                  <span className="chart-card-badge">{totalOrders} đơn</span>
                </div>
                <div className="chart-container-doughnut">
                  <Doughnut data={orderStatusChart} options={orderStatusOptions} />
                </div>
              </Card>
            </Col>
          </Row>

          {/* Charts Row 2 */}
          <Row>
            <Col>
              <Card className="chart-card">
                <div className="chart-card-header">
                  <h5 className="chart-card-title">Top 5 sản phẩm bán chạy</h5>
                  <span className="chart-card-badge">Số lượng đã bán</span>
                </div>
                <div className="chart-container-horizontal">
                  <Bar data={topProductsChart} options={topProductsOptions} />
                </div>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
      <Footer />
    </>
  );
}

export default AdminDashboardPage;