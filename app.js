/* =========================================
   PETNEST APPLICATION
========================================= */

(() => {

    "use strict";


    /* =====================================
       DATA
    ===================================== */

    const listings =
        window.petNestData.listings;


    /* =====================================
       STATE
    ===================================== */

    const state = {

        filters: {

            query: "",

            location: "",

            type: "all",

            maxPrice: "all",

            category: "all"

        },

        sort: "recommended",

        favorites:
            new Set(
                JSON.parse(
                    localStorage.getItem(
                        "petnest-favorites"
                    ) || "[]"
                )
            ),

        pets:
            JSON.parse(
                localStorage.getItem(
                    "petnest-pets"
                ) || "[]"
            ),

        selectedListingId: null,

        map: null,

        markers: new Map(),

        toastTimer: null

    };


    /* =====================================
       DOM
    ===================================== */

    const $ = selector =>
        document.querySelector(selector);


    const $$ = selector =>
        Array.from(
            document.querySelectorAll(selector)
        );


    const elements = {

        navbar:
            $("#navbar"),

        mobileMenuButton:
            $("#mobileMenuButton"),

        navLinks:
            $("#navLinks"),

        searchForm:
            $("#searchForm"),

        searchLocation:
            $("#searchLocation"),

        searchPetType:
            $("#searchPetType"),

        searchPrice:
            $("#searchPrice"),

        listingGrid:
            $("#listingGrid"),

        emptyState:
            $("#emptyState"),

        resultsText:
            $("#resultsText"),

        sortSelect:
            $("#sortSelect"),

        clearFiltersButton:
            $("#clearFiltersButton"),

        emptyClearButton:
            $("#emptyClearButton"),

        map:
            $("#map"),

        listingModal:
            $("#listingModal"),

        listingModalContent:
            $("#listingModalContent"),

        bookingModal:
            $("#bookingModal"),

        bookingListingName:
            $("#bookingListingName"),

        bookingListingId:
            $("#bookingListingId"),

        bookingForm:
            $("#bookingForm"),

        hostModal:
            $("#hostModal"),

        hostForm:
            $("#hostForm"),

        petModal:
            $("#petModal"),

        petForm:
            $("#petForm"),

        toast:
            $("#toast"),

        toastMessage:
            $("#toastMessage"),

        toastIcon:
            $("#toastIcon"),

        currentYear:
            $("#currentYear")

    };


    /* =====================================
       INITIALIZATION
    ===================================== */

    function init() {

        elements.currentYear.textContent =
            new Date().getFullYear();


        initializeMap();

        renderListings();

        bindEvents();

        updateNavbar();

    }


    /* =====================================
       MAP
    ===================================== */

    function initializeMap() {

        if (
            !elements.map ||
            typeof L === "undefined"
        ) {

            return;

        }


        state.map = L.map(
            elements.map,
            {
                zoomControl: true
            }
        );


        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                maxZoom: 19,

                attribution:
                    '&copy; OpenStreetMap contributors'
            }
        ).addTo(
            state.map
        );


        renderMapMarkers();

    }


    function createMarkerIcon() {

        return L.divIcon({

            className: "",

            html:
                `<div class="pet-marker">🐾</div>`,

            iconSize: [
                34,
                34
            ],

            iconAnchor: [
                17,
                17
            ],

            popupAnchor: [
                0,
                -18
            ]

        });

    }


    function renderMapMarkers() {

        if (!state.map) {
            return;
        }


        state.markers.forEach(marker => {

            marker.remove();

        });


        state.markers.clear();


        const visibleListings =
            getFilteredListings();


        if (!visibleListings.length) {

            state.map.setView(
                [
                    18.5600,
                    73.8000
                ],
                12
            );

            return;

        }


        const bounds = [];


        visibleListings.forEach(
            listing => {

                const marker =
                    L.marker(
                        listing.coordinates,
                        {
                            icon:
                                createMarkerIcon()
                        }
                    )
                    .addTo(
                        state.map
                    );


                marker.bindPopup(
                    `
                        <div class="map-popup">
                            <strong>
                                ${escapeHTML(
                                    listing.title
                                )}
                            </strong>

                            <span>
                                ${escapeHTML(
                                    listing.location
                                )}
                            </span>

                            <div style="margin-top:7px;">
                                <strong>
                                    ₹${listing.price}
                                </strong>
                                <span>
                                    / night
                                </span>
                            </div>
                        </div>
                    `
                );


                marker.on(
                    "click",
                    () => {

                        focusListing(
                            listing.id,
                            false
                        );

                    }
                );


                state.markers.set(
                    listing.id,
                    marker
                );


                bounds.push(
                    listing.coordinates
                );

            }
        );


        if (bounds.length === 1) {

            state.map.setView(
                bounds[0],
                14
            );

        } else {

            state.map.fitBounds(
                bounds,
                {
                    padding: [
                        30,
                        30
                    ]
                }
            );

        }

    }


    function focusListing(
        listingId,
        openPopup = true
    ) {

        const listing =
            listings.find(
                item =>
                    item.id === listingId
            );


        if (!listing) {
            return;
        }


        const marker =
            state.markers.get(
                listingId
            );


        if (
            state.map &&
            marker
        ) {

            state.map.setView(
                listing.coordinates,
                15,
                {
                    animate: true
                }
            );


            if (openPopup) {
                marker.openPopup();
            }

        }


        const card =
            document.querySelector(
                `[data-listing-id="${listingId}"]`
            );


        if (card) {

            card.scrollIntoView({

                behavior: "smooth",

                block: "nearest"

            });


            card.classList.add(
                "listing-highlight"
            );


            setTimeout(() => {

                card.classList.remove(
                    "listing-highlight"
                );

            }, 1200);

        }

    }


    /* =====================================
       FILTERING
    ===================================== */

    function getFilteredListings() {

        const filtered =
            window.PetNestSearch
                .filterListings(
                    listings,
                    state.filters
                );


        return window.PetNestSearch
            .sortListings(
                filtered,
                state.sort
            );

    }


    function renderListings() {

        const visibleListings =
            getFilteredListings();


        elements.listingGrid.innerHTML = "";


        if (!visibleListings.length) {

            elements.emptyState
                .classList
                .remove("hidden");

        } else {

            elements.emptyState
                .classList
                .add("hidden");


            visibleListings.forEach(
                listing => {

                    elements.listingGrid
                        .insertAdjacentHTML(
                            "beforeend",
                            createListingCard(
                                listing
                            )
                        );

                }
            );

        }


        updateResultsText(
            visibleListings.length
        );


        renderMapMarkers();

    }


    function createListingCard(
        listing
    ) {

        const isFavorite =
            state.favorites.has(
                listing.id
            );


        return `

            <article
                class="listing-card"
                data-listing-id="${escapeHTML(
                    listing.id
                )}"
            >

                <div class="listing-image">

                    <img
                        src="${escapeHTML(
                            listing.image
                        )}"
                        alt="${escapeHTML(
                            listing.title
                        )}"
                        loading="lazy"
                    >

                    <div class="image-overlay"></div>


                    <span class="listing-badge">
                        ${escapeHTML(
                            listing.badge
                        )}
                    </span>


                    <button
                        class="
                            favorite-button
                            ${isFavorite ? "active" : ""}
                        "
                        data-action="favorite"
                        data-id="${escapeHTML(
                            listing.id
                        )}"
                        type="button"
                        aria-label="Favorite stay"
                    >
                        ${isFavorite ? "♥" : "♡"}
                    </button>

                </div>


                <div class="listing-content">

                    <div class="listing-topline">

                        <h3 class="listing-title">
                            ${escapeHTML(
                                listing.title
                            )}
                        </h3>

                        <span class="listing-rating">
                            ★ ${listing.rating}
                        </span>

                    </div>


                    <div class="listing-location">
                        📍 ${escapeHTML(
                            listing.location
                        )}
                    </div>


                    <div class="listing-meta">

                        <span class="meta-pill">
                            ${getPetLabel(
                                listing.type
                            )}
                        </span>

                        <span class="meta-pill">
                            ${listing.reviews}
                            reviews
                        </span>

                        ${
                            listing.host.verified
                                ? `
                                    <span class="meta-pill">
                                        ✓ Verified
                                    </span>
                                  `
                                : ""
                        }

                    </div>


                    <div class="listing-bottom">

                        <div class="listing-price">

                            <strong>
                                ₹${listing.price}
                            </strong>

                            <span>
                                / night
                            </span>

                        </div>


                        <button
                            class="view-button"
                            data-action="details"
                            data-id="${escapeHTML(
                                listing.id
                            )}"
                            type="button"
                        >
                            View details
                        </button>

                    </div>

                </div>

            </article>

        `;

    }


    function updateResultsText(
        count
    ) {

        elements.resultsText.textContent =
            count === 0
                ? "No available stays match your search."
                : `${count} ${
                    count === 1
                        ? "stay"
                        : "stays"
                } available`;

    }


    /* =====================================
       EVENT BINDING
    ===================================== */

    function bindEvents() {

        /* Navbar */

        window.addEventListener(
            "scroll",
            updateNavbar
        );


        elements.mobileMenuButton
            .addEventListener(
                "click",
                () => {

                    elements.navLinks
                        .classList
                        .toggle("open");

                }
            );


        /* Search */

        elements.searchForm
            .addEventListener(
                "submit",
                event => {

                    event.preventDefault();

                    state.filters.query =
                        elements.searchLocation
                            .value;

                    state.filters.location =
                        elements.searchLocation
                            .value;

                    state.filters.type =
                        elements.searchPetType
                            .value;

                    state.filters.maxPrice =
                        elements.searchPrice
                            .value;

                    renderListings();

                    document
                        .querySelector(
                            "#explore"
                        )
                        .scrollIntoView({
                            behavior: "smooth"
                        });

                }
            );


        /* Sort */

        elements.sortSelect
            .addEventListener(
                "change",
                event => {

                    state.sort =
                        event.target.value;

                    renderListings();

                }
            );


        /* Clear */

        elements.clearFiltersButton
            .addEventListener(
                "click",
                clearFilters
            );


        elements.emptyClearButton
            .addEventListener(
                "click",
                clearFilters
            );


        /* Categories */

        $$(".category-card")
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        $$(".category-card")
                            .forEach(
                                item =>
                                    item.classList
                                        .remove(
                                            "active"
                                        )
                            );


                        button.classList
                            .add("active");


                        state.filters.category =
                            button.dataset.category;


                        renderListings();

                    }
                );

            });


        /* Listing actions */

        elements.listingGrid
            .addEventListener(
                "click",
                handleListingClick
            );


        /* Host */

        [
            "#openHostButton",
            "#openHostButtonBottom",
            "#footerHostButton"
        ]
            .forEach(selector => {

                const button =
                    $(selector);

                if (button) {

                    button.addEventListener(
                        "click",
                        () =>
                            openModal(
                                "hostModal"
                            )
                    );

                }

            });


        /* Pet */

        $("#listPetButton")
            .addEventListener(
                "click",
                () =>
                    openModal(
                        "petModal"
                    )
            );


        /* Forms */

        elements.bookingForm
            .addEventListener(
                "submit",
                handleBookingSubmit
            );


        elements.hostForm
            .addEventListener(
                "submit",
                handleHostSubmit
            );


        elements.petForm
            .addEventListener(
                "submit",
                handlePetSubmit
            );


        /* Modal close */

        $$("[data-close-modal]")
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        closeModal(
                            button.dataset.closeModal
                        );

                    }
                );

            });


        /* Overlay close */

        $$(".modal-overlay")
            .forEach(overlay => {

                overlay.addEventListener(
                    "click",
                    event => {

                        if (
                            event.target ===
                            overlay
                        ) {

                            closeModal(
                                overlay.id
                            );

                        }

                    }
                );

            });


        /* Escape */

        document.addEventListener(
            "keydown",
            event => {

                if (
                    event.key ===
                    "Escape"
                ) {

                    closeAllModals();

                }

            }
        );

    }


    /* =====================================
       LISTING ACTIONS
    ===================================== */

    function handleListingClick(
        event
    ) {

        const actionButton =
            event.target.closest(
                "[data-action]"
            );


        if (!actionButton) {

            const card =
                event.target.closest(
                    ".listing-card"
                );


            if (card) {

                const id =
                    card.dataset.listingId;

                focusListing(
                    id,
                    true
                );

            }

            return;

        }


        const id =
            actionButton.dataset.id;

        const action =
            actionButton.dataset.action;


        if (action === "favorite") {

            event.stopPropagation();

            toggleFavorite(id);

        }


        if (action === "details") {

            event.stopPropagation();

            openListingDetails(id);

        }

    }


    function toggleFavorite(
        listingId
    ) {

        if (
            state.favorites.has(
                listingId
            )
        ) {

            state.favorites.delete(
                listingId
            );

            showToast(
                "Removed from favorites",
                "♡"
            );

        } else {

            state.favorites.add(
                listingId
            );

            showToast(
                "Added to favorites",
                "♥"
            );

        }


        localStorage.setItem(
            "petnest-favorites",
            JSON.stringify(
                [...state.favorites]
            )
        );


        renderListings();

    }


    /* =====================================
       DETAILS
    ===================================== */

    function openListingDetails(
        listingId
    ) {

        const listing =
            listings.find(
                item =>
                    item.id === listingId
            );


        if (!listing) {
            return;
        }


        state.selectedListingId =
            listingId;


        elements.listingModalContent
            .innerHTML = `

                <img
                    class="modal-listing-image"
                    src="${escapeHTML(
                        listing.image
                    )}"
                    alt="${escapeHTML(
                        listing.title
                    )}"
                >


                <span class="modal-eyebrow">
                    ${escapeHTML(
                        listing.badge
                    )}
                </span>


                <h2 id="listingModalTitle">
                    ${escapeHTML(
                        listing.title
                    )}
                </h2>


                <p>
                    📍 ${escapeHTML(
                        listing.location
                    )}
                </p>


                <div class="modal-detail-grid">

                    <div class="detail-box">

                        <small>
                            Host
                        </small>

                        <strong>
                            ${escapeHTML(
                                listing.host.name
                            )}
                        </strong>

                    </div>


                    <div class="detail-box">

                        <small>
                            Rating
                        </small>

                        <strong>
                            ★ ${listing.rating}
                        </strong>

                    </div>


                    <div class="detail-box">

                        <small>
                            Price
                        </small>

                        <strong>
                            ₹${listing.price}
                        </strong>

                    </div>

                </div>


                <div class="modal-description">

                    ${escapeHTML(
                        listing.description
                    )}

                </div>


                <div class="listing-meta">

                    ${listing.amenities
                        .map(
                            item => `
                                <span class="meta-pill">
                                    ${escapeHTML(
                                        item
                                    )}
                                </span>
                            `
                        )
                        .join("")}

                </div>


                <div class="modal-actions">

                    <button
                        class="secondary-button"
                        id="modalMapButton"
                        type="button"
                    >
                        View on map
                    </button>


                    <button
                        class="primary-button"
                        id="modalBookButton"
                        type="button"
                    >
                        Request booking
                    </button>

                </div>

            `;


        openModal(
            "listingModal"
        );


        $("#modalMapButton")
            .addEventListener(
                "click",
                () => {

                    closeModal(
                        "listingModal"
                    );

                    focusListing(
                        listing.id,
                        true
                    );

                }
            );


        $("#modalBookButton")
            .addEventListener(
                "click",
                () => {

                    closeModal(
                        "listingModal"
                    );

                    openBookingModal(
                        listing
                    );

                }
            );

    }


    /* =====================================
       BOOKING
    ===================================== */

    function openBookingModal(
        listing
    ) {

        state.selectedListingId =
            listing.id;


        elements.bookingListingName
            .textContent =
                `${listing.title} · ₹${listing.price}/night`;


        elements.bookingListingId
            .value =
                listing.id;


        openModal(
            "bookingModal"
        );

    }


    function handleBookingSubmit(
        event
    ) {

        event.preventDefault();


        const listingId =
            elements.bookingListingId
                .value;


        const listing =
            listings.find(
                item =>
                    item.id === listingId
            );


        if (!listing) {

            showToast(
                "Please choose a stay first.",
                "!"
            );

            return;

        }


        const start =
            $("#bookingStart").value;

        const end =
            $("#bookingEnd").value;


        if (
            new Date(end)
            <=
            new Date(start)
        ) {

            showToast(
                "Check-out must be after check-in.",
                "!"
            );

            return;

        }


        closeModal(
            "bookingModal"
        );


        elements.bookingForm.reset();


        showToast(
            `Booking request sent for ${listing.title}.`,
            "✓"
        );

    }


    /* =====================================
       HOST
    ===================================== */

    function handleHostSubmit(
        event
    ) {

        event.preventDefault();


        const hostName =
            $("#hostName").value.trim();

        const city =
            $("#hostCity").value.trim();

        const petType =
            $("#hostPetType").value;

        const price =
            Number(
                $("#hostPrice").value
            );

        const description =
            $("#hostDescription")
                .value
                .trim();


        if (
            !hostName ||
            !city ||
            !petType ||
            !price ||
            !description
        ) {

            showToast(
                "Please complete every field.",
                "!"
            );

            return;

        }


        /*
         * IMPORTANT:
         *
         * The host is created only after
         * the user submits the form.
         *
         * There is no default host.
         */

        const newListing = {

            id:
                `user-stay-${Date.now()}`,

            title:
                `${hostName}'s Pet Stay`,

            host: {

                name:
                    hostName,

                verified:
                    false

            },

            location:
                city,

            city:
                city,

            type:
                petType,

            price:
                price,

            rating:
                0,

            reviews:
                0,

            badge:
                "New host",

            image:
                getDefaultPetImage(
                    petType
                ),

            coordinates:
                getCoordinatesForCity(
                    city
                ),

            description:
                description,

            amenities: [
                "Pet friendly",
                "Home stay"
            ]

        };


        listings.push(
            newListing
        );


        closeModal(
            "hostModal"
        );


        elements.hostForm.reset();


        renderListings();


        showToast(
            "Your stay was created successfully.",
            "✓"
        );

    }


    /* =====================================
       PET
    ===================================== */

    function handlePetSubmit(
        event
    ) {

        event.preventDefault();


        const name =
            $("#petName")
                .value
                .trim();

        const type =
            $("#petType")
                .value;


        if (
            !name ||
            !type
        ) {

            showToast(
                "Please enter your pet details.",
                "!"
            );

            return;

        }


        state.pets.push({

            id:
                `pet-${Date.now()}`,

            name,

            type

        });


        localStorage.setItem(
            "petnest-pets",
            JSON.stringify(
                state.pets
            )
        );


        closeModal(
            "petModal"
        );


        elements.petForm.reset();


        showToast(
            `${name} was added to your pets.`,
            "🐾"
        );

    }


    /* =====================================
       MODALS
    ===================================== */

    function openModal(
        modalId
    ) {

        const modal =
            document.getElementById(
                modalId
            );


        if (!modal) {
            return;
        }


        modal.classList.add(
            "open"
        );


        modal.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body
            .classList
            .add(
                "modal-open"
            );

    }


    function closeModal(
        modalId
    ) {

        const modal =
            document.getElementById(
                modalId
            );


        if (!modal) {
            return;
        }


        modal.classList.remove(
            "open"
        );


        modal.setAttribute(
            "aria-hidden",
            "true"
        );


        const anyOpen =
            $$(".modal-overlay.open")
                .length > 0;


        if (!anyOpen) {

            document.body
                .classList
                .remove(
                    "modal-open"
                );

        }

    }


    function closeAllModals() {

        $$(".modal-overlay.open")
            .forEach(
                modal =>
                    closeModal(
                        modal.id
                    )
            );

    }


    /* =====================================
       FILTER RESET
    ===================================== */

    function clearFilters() {

        state.filters = {

            query: "",

            location: "",

            type: "all",

            maxPrice: "all",

            category: "all"

        };


        state.sort =
            "recommended";


        elements.searchLocation
            .value = "";

        elements.searchPetType
            .value = "all";

        elements.searchPrice
            .value = "all";

        elements.sortSelect
            .value = "recommended";


        $$(".category-card")
            .forEach(
                button => {

                    button.classList
                        .toggle(
                            "active",
                            button.dataset.category ===
                                "all"
                        );

                }
            );


        renderListings();

        showToast(
            "Search filters cleared.",
            "✓"
        );

    }


    /* =====================================
       NAVBAR
    ===================================== */

    function updateNavbar() {

        elements.navbar
            .classList
            .toggle(
                "scrolled",
                window.scrollY > 20
            );

    }


    /* =====================================
       HELPERS
    ===================================== */

    function getPetLabel(
        type
    ) {

        const labels = {

            dog: "Dog friendly",

            cat: "Cat friendly",

            bird: "Bird friendly",

            other: "Flexible"

        };


        return (
            labels[type] ||
            "Pet friendly"
        );

    }


    function getDefaultPetImage(
        type
    ) {

        const images = {

            dog:
                "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1000&q=85",

            cat:
                "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=1000&q=85",

            bird:
                "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1000&q=85",

            other:
                "https://images.unsplash.com/photo-1444212477490-ca407925329e?auto=format&fit=crop&w=1000&q=85"

        };


        return (
            images[type] ||
            images.other
        );

    }


    function getCoordinatesForCity(
        city
    ) {

        const normalized =
            city
                .toLowerCase()
                .trim();


        /*
         * No precise address is invented.
         * These are only broad city-level
         * fallback coordinates.
         */

        const cities = {

            pune: [
                18.5204,
                73.8567
            ],

            mumbai: [
                19.0760,
                72.8777
            ],

            nashik: [
                19.9975,
                73.7898
            ],

            nagpur: [
                21.1458,
                79.0882
            ],

            bengaluru: [
                12.9716,
                77.5946
            ],

            delhi: [
                28.6139,
                77.2090
            ]

        };


        return (
            cities[normalized] ||
            [
                18.5204,
                73.8567
            ]
        );

    }


    function showToast(
        message,
        icon = "✓"
    ) {

        elements.toastMessage
            .textContent =
                message;

        elements.toastIcon
            .textContent =
                icon;


        elements.toast
            .classList
            .add("show");


        clearTimeout(
            state.toastTimer
        );


        state.toastTimer =
            setTimeout(
                () => {

                    elements.toast
                        .classList
                        .remove("show");

                },
                3000
            );

    }


    function escapeHTML(
        value
    ) {

        return String(value ?? "")
            .replace(
                /&/g,
                "&amp;"
            )
            .replace(
                /</g,
                "&lt;"
            )
            .replace(
                />/g,
                "&gt;"
            )
            .replace(
                /"/g,
                "&quot;"
            )
            .replace(
                /'/g,
                "&#039;"
            );

    }


    /* =====================================
       START
    ===================================== */

    document.addEventListener(
        "DOMContentLoaded",
        init
    );

})();
