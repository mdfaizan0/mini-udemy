import { useState } from "react";

export default function AddQuizModal({ onClose, onSave }) {
    const [question, setQuestion] = useState("");
    const [options, setOptions] = useState(["", "", "", ""]);
    const [correct, setCorrect] = useState("");

    const updateOption = (index, value) => {
        const updated = [...options];
        updated[index] = value;
        setOptions(updated);
    };

    const handleSubmit = () => {
        if (!question.trim()) return alert("Question is required");
        if (options.some(opt => !opt.trim())) return alert("All options are required");
        if (!correct.trim()) return alert("Correct answer is required");
        if (!options.map(o => o.toLocaleLowerCase()).includes(correct.trim().toLowerCase())) return alert("Correct answer must be one of the options above")

        onSave({
            question_text: question,
            options,
            correct_answer: correct
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white p-6 rounded shadow-md w-[400px]">
                <h3 className="text-xl font-semibold mb-4">Add Quiz Question</h3>

                <textarea
                    className="w-full border px-3 py-2 rounded mb-3"
                    rows="3"
                    placeholder="Question text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                />

                {options.map((opt, i) => (
                    <input
                        key={i}
                        className="w-full border px-3 py-2 rounded mb-2"
                        placeholder={`Option ${i + 1}`}
                        value={opt}
                        onChange={(e) => updateOption(i, e.target.value)}
                    />
                ))}

                <span>Correct Answer:</span>
                <input
                    className="w-full border px-3 py-2 rounded mb-3"
                    placeholder="Correct answer"
                    value={correct}
                    onChange={(e) => setCorrect(e.target.value)}
                />

                <div className="flex justify-end gap-3">
                    <button onClick={onClose} className="px-3 py-2 bg-gray-200 rounded">
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="px-3 py-2 bg-green-600 text-white rounded"
                    >
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
}