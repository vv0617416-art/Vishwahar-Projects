import { Link } from "react-router-dom";

function Home() {

    return (

        <div>

            {/* Hero Section */}

            <section className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-24">

                <div className="max-w-7xl mx-auto px-6 text-center">

                    <h1 className="text-5xl font-bold mb-6">

                        Explore The World With Us

                    </h1>

                    <p className="text-xl mb-8">

                        Discover amazing destinations, book unforgettable tours,
                        and travel with confidence.

                    </p>

                    <Link
                        to="/packages"
                        className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100"
                    >
                        Explore Packages
                    </Link>

                </div>

            </section>

            {/* Why Choose Us */}

            <section className="max-w-7xl mx-auto py-20 px-6">

                <h2 className="text-4xl font-bold text-center mb-12">

                    Why Choose Us

                </h2>

                <div className="grid md:grid-cols-3 gap-8">

                    <div className="shadow-lg rounded-xl p-8 text-center">

                        <h3 className="text-2xl font-semibold mb-4">

                            Best Destinations

                        </h3>

                        <p>

                            Choose from the most popular travel destinations
                            around the world.

                        </p>

                    </div>

                    <div className="shadow-lg rounded-xl p-8 text-center">

                        <h3 className="text-2xl font-semibold mb-4">

                            Affordable Pricing

                        </h3>

                        <p>

                            Get the best travel experience at competitive prices.

                        </p>

                    </div>

                    <div className="shadow-lg rounded-xl p-8 text-center">

                        <h3 className="text-2xl font-semibold mb-4">

                            24 / 7 Support

                        </h3>

                        <p>

                            Our support team is available anytime during your trip.

                        </p>

                    </div>

                </div>

            </section>

            {/* Statistics */}

            <section className="bg-blue-50 py-20">

                <div className="max-w-7xl mx-auto px-6">

                    <div className="grid md:grid-cols-4 gap-8 text-center">

                        <div>

                            <h2 className="text-5xl font-bold text-blue-600">

                                1000+

                            </h2>

                            <p className="mt-3">

                                Happy Travelers

                            </p>

                        </div>

                        <div>

                            <h2 className="text-5xl font-bold text-blue-600">

                                150+

                            </h2>

                            <p className="mt-3">

                                Tour Packages

                            </p>

                        </div>

                        <div>

                            <h2 className="text-5xl font-bold text-blue-600">

                                50+

                            </h2>

                            <p className="mt-3">

                                Tour Guides

                            </p>

                        </div>

                        <div>

                            <h2 className="text-5xl font-bold text-blue-600">

                                25+

                            </h2>

                            <p className="mt-3">

                                Countries

                            </p>

                        </div>

                    </div>

                </div>

            </section>

            {/* CTA */}

            <section className="py-20">

                <div className="max-w-5xl mx-auto text-center">

                    <h2 className="text-4xl font-bold mb-6">

                        Ready For Your Next Adventure?

                    </h2>

                    <p className="text-lg text-gray-600 mb-8">

                        Book your dream vacation today and create unforgettable memories.

                    </p>

                    <Link
                        to="/packages"
                        className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700"
                    >
                        Book Now
                    </Link>

                </div>

            </section>

        </div>

    );

}

export default Home;