import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function BarChart({ labels, values }) {
    const data = {
        labels,
        datasets: [
            {
                label: "Analytics",
                data: values,
                backgroundColor: "rgba(54, 162, 235, 0.7)",
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: { display: false }
        },
        scales: {
            y: { beginAtZero: true }
        }
    };

    return <Bar data={data} options={options} />;
}