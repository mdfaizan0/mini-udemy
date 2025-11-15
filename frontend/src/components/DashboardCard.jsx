export default function DashboardCard({
    thumb,
    title,
    purchaseDate,
    amountPaid,
    students,
    revenue,
    price,
    footerElement,
    onClick,
}) {
    return (
        <div
            onClick={onClick}
            className={`bg-white rounded-lg shadow hover:shadow-md transition cursor-pointer overflow-hidden`}
        >
            {thumb && (
                <img
                    src={thumb}
                    alt={title}
                    className="w-full h-40 object-cover"
                />
            )}

            <div className="p-4">
                <h2 className="text-lg font-semibold text-gray-800">
                    {title}
                </h2>

                {/* Info Section */}
                <div className="mt-2 text-sm text-gray-600 space-y-1">
                    {purchaseDate && (
                        <p>
                            Purchased:{" "}
                            <span className="font-medium text-gray-700">
                                {new Date(purchaseDate).toLocaleDateString()}
                            </span>
                        </p>
                    )}

                    {amountPaid !== undefined && (
                        <p>
                            Paid:{" "}
                            <span className="font-medium text-gray-700">
                                ₹{amountPaid}
                            </span>
                        </p>
                    )}

                    {students !== undefined && (
                        <p>
                            Students Enrolled:{" "}
                            <span className="font-medium text-gray-700">
                                {students}
                            </span>
                        </p>
                    )}

                    {price !== undefined && (
                        <p>
                            Price:{" "}
                            <span className="font-medium text-gray-700">
                                ₹{price}
                            </span>
                        </p>
                    )}
                    
                    {revenue !== undefined && (
                        <p>
                            Revenue:{" "}
                            <span className="font-medium text-gray-700">
                                ₹{revenue}
                            </span>
                        </p>
                    )}
                </div>

                {/* Footer custom slot */}
                {footerElement && <div className="mt-4">{footerElement}</div>}
            </div>
        </div>
    );
}