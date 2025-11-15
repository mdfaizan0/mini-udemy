export default function ProgressBar({ progress }) {
    return (
        <div className="w-full h-2 bg-gray-200 rounded">
            <div
                className="h-full bg-blue-600 rounded"
                style={{ width: `${progress}%` }}
            ></div>
        </div>
    );
}