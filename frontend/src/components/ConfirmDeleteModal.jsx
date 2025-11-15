export default function ConfirmDeleteModal({ label, onClose, onConfirm }) {
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white p-6 rounded shadow-md w-auto">
                <h3 className="text-xl font-semibold mb-4 text-red-600">
                    Delete {label}?
                </h3>

                <div className="mb-4 text-gray-700">
                    <p>This action will delete all the associated lessons.</p>
                    <p className="text-xl font-semibold mb-4 text-black py-2">Are you sure?</p>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-200 rounded"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}