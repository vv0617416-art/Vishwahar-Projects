import { Link } from "react-router-dom";

function PackageCard({ pkg }) {
    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">

            <img
                src={pkg.image_url}
                alt={pkg.title}
                className="w-full h-52 object-cover"
            />

            <div className="p-4">

                <h2 className="text-xl font-bold">
                    {pkg.title}
                </h2>

                <p className="text-gray-600 mt-2">
                    {pkg.destination}
                </p>

                <p className="mt-2">
                    {pkg.duration}
                </p>

                <p className="mt-2 font-semibold text-blue-600">
                    ₹ {pkg.package_price}
                </p>

                <Link
                    to={`/packages/${pkg.id}`}
                    className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded"
                >
                    View Details
                </Link>

            </div>

        </div>
    );
}

export default PackageCard;