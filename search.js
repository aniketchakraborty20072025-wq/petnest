/* =========================================
   PETNEST SEARCH ENGINE
========================================= */

window.PetNestSearch = (() => {

    function normalize(value) {

        return String(value || "")
            .trim()
            .toLowerCase();

    }


    function matchesText(listing, query) {

        if (!query) {
            return true;
        }

        const searchableText = [
            listing.title,
            listing.location,
            listing.city,
            listing.type,
            listing.host?.name,
            listing.description
        ]
            .join(" ")
            .toLowerCase();

        return searchableText.includes(query);

    }


    function matchesLocation(listing, location) {

        if (!location) {
            return true;
        }

        const searchLocation =
            normalize(location);

        return (
            normalize(listing.location)
                .includes(searchLocation)
            ||
            normalize(listing.city)
                .includes(searchLocation)
        );

    }


    function matchesPetType(listing, type) {

        if (!type || type === "all") {
            return true;
        }

        return listing.type === type;

    }


    function matchesPrice(listing, maxPrice) {

        if (
            !maxPrice ||
            maxPrice === "all"
        ) {
            return true;
        }

        return (
            Number(listing.price)
            <= Number(maxPrice)
        );

    }


    function matchesCategory(listing, category) {

        if (
            !category ||
            category === "all"
        ) {
            return true;
        }

        if (category === "premium") {

            return (
                listing.price >= 1200 ||
                listing.rating >= 4.9
            );

        }

        return listing.type === category;

    }


    function filterListings(listings, filters = {}) {

        const query =
            normalize(filters.query);

        const location =
            normalize(filters.location);

        const type =
            filters.type || "all";

        const maxPrice =
            filters.maxPrice || "all";

        const category =
            filters.category || "all";


        return listings.filter(listing => {

            return (
                matchesText(
                    listing,
                    query
                )
                &&
                matchesLocation(
                    listing,
                    location
                )
                &&
                matchesPetType(
                    listing,
                    type
                )
                &&
                matchesPrice(
                    listing,
                    maxPrice
                )
                &&
                matchesCategory(
                    listing,
                    category
                )
            );

        });

    }


    function sortListings(
        listings,
        sortBy
    ) {

        const result =
            [...listings];


        switch (sortBy) {

            case "price-low":

                return result.sort(
                    (a, b) =>
                        a.price - b.price
                );


            case "price-high":

                return result.sort(
                    (a, b) =>
                        b.price - a.price
                );


            case "rating":

                return result.sort(
                    (a, b) =>
                        b.rating - a.rating
                );


            case "recommended":

            default:

                return result.sort(
                    (a, b) => {

                        const scoreA =
                            a.rating * 10 +
                            Math.min(
                                a.reviews,
                                50
                            ) * 0.05;

                        const scoreB =
                            b.rating * 10 +
                            Math.min(
                                b.reviews,
                                50
                            ) * 0.05;

                        return scoreB - scoreA;

                    }
                );

        }

    }


    return {

        normalize,

        filterListings,

        sortListings

    };

})();
