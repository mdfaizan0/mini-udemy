import { formatTime } from "../utils/formatTime.js";

export default function StudentProgressTable({ students }) {

    return (
        <div className="mt-6 border rounded-lg overflow-hidden">
            <table className="w-full text-left">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="px-4 py-2">Student</th>
                        <th className="px-4 py-2">Watched (hh:mm:ss)</th>
                        <th className="px-4 py-2">Total (hh:mm:ss)</th>
                        <th className="px-4 py-2">Progress</th>
                    </tr>
                </thead>

                <tbody>
                    {students.map((s) => (
                        <tr key={s.user_id} className="border-t">
                            <td className="px-4 py-2">{s.name}</td>

                            <td className="px-4 py-2">{formatTime(s.totalWatched)}</td>

                            <td className="px-4 py-2">{formatTime(s.totalDuration)}</td>

                            <td className="px-4 py-2 font-medium">
                                {Math.round(s.progressPercent)}%
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}