import { useState } from "react";

export default function EditModuleModal({ moduleData, onClose, onSave }) {
    const [title, setTitle] = useState(moduleData.title);
    const [description, setDescription] = useState(moduleData.description);

    const handleSubmit = () => {
        if (!title.trim()) {
            alert("Module title is required");
            return;
        }
        onSave({ title, description });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white p-6 rounded shadow-md w-96">
                <h3 className="text-xl font-semibold mb-4">Edit Module</h3>

                <input
                    className="w-full border px-3 py-2 rounded mb-3"
                    placeholder="Module title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <textarea
                    className="w-full border px-3 py-2 rounded mb-3"
                    rows="3"
                    placeholder="Description (optional)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <div className="flex justify-end gap-3">
                    <button onClick={onClose} className="px-3 py-2 bg-gray-200 rounded">
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}