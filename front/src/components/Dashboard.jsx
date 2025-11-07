// src/components/Dashboard.jsx
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  AreaChart, Area, PieChart, Pie, Cell
} from "recharts";
import "./Style.css";

function Dashboard() {
    const navigate = useNavigate(); // hook para navegar
    //const [usuarios, setUsuarios] = useState([]);

    const handleLogout = () => {
        
        console.log("Sesión cerrada");
        navigate("/"); // redirige al login
    };
    // Datos ficticios
    const barData = [
        { name: "Jan", 2019: 30, 2020: 20 },
        { name: "Feb", 2019: 50, 2020: 40 },
        { name: "Mar", 2019: 45, 2020: 35 },
        { name: "Apr", 2019: 70, 2020: 50 },
        { name: "May", 2019: 90, 2020: 65 },
    ];

    const areaData = [
        { name: "Jan", uv: 40, pv: 24 },
        { name: "Feb", uv: 30, pv: 13 },
        { name: "Mar", uv: 20, pv: 98 },
        { name: "Apr", uv: 27, pv: 39 },
        { name: "May", uv: 18, pv: 48 },
    ];

    const pieData = [
        { name: "Completed", value: 45 },
        { name: "Pending", value: 55 },
    ];

    const COLORS = ["#0088FE", "#FF8042"];

    return (
        <div className="dashboard-container">
        {/* Sidebar */}
        <aside className="sidebar">
            <div className="profile">
            <div className="avatar">👤</div>
            <h4>John Don</h4>
            <p>johndon@company.com</p>
            </div>
            <ul className="menu">
                <li>🏠 Home</li>
                <li>📁 Your Work</li>
                <li>💬 Messages</li>
                <li>🔔 Notifications</li>
                <li>📍 Location</li>
                <li>📊 Graph</li>
                <li onClick={handleLogout} style={{ cursor: "pointer", color: "red" }}>
                    🚪 Cerrar sesión
                </li>
            </ul>
        </aside>

        {/* Main Dashboard */}
        <main className="main-content">
            <h2>Dashboard User</h2>

            {/* Cards */}
            <div className="cards">
            <div className="card">💰 Earnings <h3>$628</h3></div>
            <div className="card">📤 Shares <h3>2434</h3></div>
            <div className="card">👍 Likes <h3>1259</h3></div>
            <div className="card">⭐ Rating <h3>8.5</h3></div>
            </div>

            {/* Charts */}
            <div className="charts">
            <div className="chart-box">
                <h4>Resultados</h4>
                <BarChart width={400} height={250} data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="2019" fill="#8884d8" />
                <Bar dataKey="2020" fill="#82ca9d" />
                </BarChart>
            </div>

            <div className="chart-box">
                <h4>Tendencia</h4>
                <AreaChart width={400} height={250} data={areaData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="uv" stroke="#8884d8" fill="#8884d8" />
                <Area type="monotone" dataKey="pv" stroke="#82ca9d" fill="#82ca9d" />
                </AreaChart>
            </div>

            <div className="chart-box">
                <h4>Progreso</h4>
                <PieChart width={250} height={250}>
                <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                >
                    {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                </PieChart>
            </div>
            </div>
        </main>
        </div>
    );
}

export default Dashboard;
