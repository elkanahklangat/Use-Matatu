const routes = [
    {
        id: "44",
        number: "44",
        origin: "Kasarani",
        destination: "CBD",
        via: "Thika Road",
        duration: "38 min",
        fare: "KSh 100",
        stops: ["Kasarani", "Roysambu", "TRM", "Pangani", "CBD"]
    },
    {
        id: "126",
        number: "126",
        origin: "Rongai",
        destination: "CBD",
        via: "Lang'ata Road",
        duration: "52 min",
        fare: "KSh 80",
        stops: ["Rongai", "Karen", "Bomas", "Lang'ata", "CBD"]
    },
    {
        id: "106",
        number: "106",
        origin: "Westlands",
        destination: "CBD",
        via: "Waiyaki Way",
        duration: "29 min",
        fare: "KSh 60",
        stops: ["Westlands", "ABC Place", "Kangemi", "Museum Hill", "CBD"]
    }
];

const knownPlaces = [
    "CBD", "Kasarani", "Rongai", "Westlands", "Mwiki", "Githurai",
    "Roysambu", "Karen", "Lang'ata", "Ngong", "Kibera", "Embakasi",
    "Umoja", "Kayole", "Donholm", "Buruburu", "South B", "South C",
    "Kilimani", "Lavington", "Ruiru", "Thika"
];

function normalizePlace(place) {
    return place.trim().toLocaleLowerCase();
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function setupTripForm() {
    const form = document.getElementById("routeForm");
    if (!form) return;

    const originInput = document.getElementById("origin");
    const destinationInput = document.getElementById("destination");
    const routeSelect = document.getElementById("routeChoice");
    const stageSelect = document.getElementById("boardingStage");
    const seatSelect = document.getElementById("seatPreference");
    const routeMessage = document.getElementById("routeMessage");
    const seatMessage = document.getElementById("seatMessage");
    let matchingRoutes = [];
    const presetRoute = routes.find(route => route.id === new URLSearchParams(window.location.search).get("route"));

    if (presetRoute) {
        originInput.value = presetRoute.origin;
        destinationInput.value = presetRoute.destination;
    }

    function refreshStages() {
        const selectedRoute = routes.find(route => route.id === routeSelect.value);
        stageSelect.replaceChildren();

        if (!selectedRoute) {
            stageSelect.add(new Option("Choose a route first", ""));
            stageSelect.disabled = true;
            seatMessage.textContent = "Choose a route and stage for guidance.";
            return;
        }

        selectedRoute.stops.slice(0, -1).forEach(stop => {
            stageSelect.add(new Option(stop, stop));
        });
        stageSelect.disabled = false;
        refreshSeatGuidance();
    }

    function refreshSeatGuidance() {
        const selectedRoute = routes.find(route => route.id === routeSelect.value);
        if (!selectedRoute || !stageSelect.value) {
            seatMessage.textContent = "Choose a route and stage for guidance.";
            return;
        }

        const stageIndex = selectedRoute.stops.indexOf(stageSelect.value);
        const remainingStops = selectedRoute.stops.length - 1 - stageIndex;
        const suggestedSeat = remainingStops <= 2 ? "front" : "rear";
        const seatLabel = suggestedSeat === "front" ? "front, closer to the door" : "rear for the longer ride";
        seatMessage.textContent = seatSelect.value === "recommended"
            ? `Suggested: ${seatLabel}. This is guidance only; follow the operator's instructions.`
            : "Seat choice is a preference only; follow the operator's instructions.";
    }

    function refreshRoutes() {
        const origin = originInput.value.trim();
        const destination = destinationInput.value.trim();
        const originKnown = knownPlaces.some(place => normalizePlace(place) === normalizePlace(origin));
        const destinationKnown = knownPlaces.some(place => normalizePlace(place) === normalizePlace(destination));

        routeSelect.replaceChildren();
        matchingRoutes = [];

        if (!origin || !destination) {
            routeSelect.add(new Option("Choose your places first", ""));
            routeMessage.textContent = "Type or choose your current place and destination.";
        } else if (!originKnown || !destinationKnown) {
            routeSelect.add(new Option("Place not discovered yet", ""));
            routeMessage.textContent = "That place has not been discovered yet. Try a Nairobi place from the list.";
        } else if (normalizePlace(origin) === normalizePlace(destination)) {
            routeSelect.add(new Option("Choose a different destination", ""));
            routeMessage.textContent = "Choose two different places for your trip.";
        } else {
            matchingRoutes = routes.filter(route =>
                normalizePlace(route.origin) === normalizePlace(origin) &&
                normalizePlace(route.destination) === normalizePlace(destination)
            );

            if (matchingRoutes.length === 0) {
                routeSelect.add(new Option("Route not discovered yet", ""));
                routeMessage.textContent = "We have not discovered a route between these places yet.";
            } else {
                routeSelect.add(new Option("Choose a matching route", ""));
                matchingRoutes.forEach(route => {
                    routeSelect.add(new Option(`Route ${route.number} · via ${route.via}`, route.id));
                });
                routeMessage.textContent = "Choose a route to see its boarding stages.";
            }
        }

        routeSelect.disabled = matchingRoutes.length === 0;
        if (matchingRoutes.length === 1) {
            routeSelect.value = matchingRoutes[0].id;
        }
        refreshStages();
    }

    [originInput, destinationInput].forEach(input => {
        input.addEventListener("input", refreshRoutes);
        input.addEventListener("change", refreshRoutes);
    });
    routeSelect.addEventListener("change", refreshStages);
    stageSelect.addEventListener("change", refreshSeatGuidance);
    seatSelect.addEventListener("change", refreshSeatGuidance);
    refreshRoutes();
    if (presetRoute) {
        routeSelect.value = presetRoute.id;
        refreshStages();
    }

    form.addEventListener("submit", event => {
        event.preventDefault();
        if (!originInput.value.trim() || !destinationInput.value.trim()) {
            routeMessage.textContent = "Choose both your current place and destination.";
            return;
        }

        const selectedRoute = routes.find(route => route.id === routeSelect.value);
        if (!selectedRoute) {
            routeMessage.textContent = "A route for this trip has not been discovered yet.";
            return;
        }
        if (!stageSelect.value) {
            routeMessage.textContent = "Choose a boarding stage on this route.";
            return;
        }

        const stageIndex = selectedRoute.stops.indexOf(stageSelect.value);
        const remainingStops = selectedRoute.stops.length - 1 - stageIndex;
        const recommendedSeat = remainingStops <= 2 ? "Front" : "Rear";
        const seat = seatSelect.value === "recommended"
            ? recommendedSeat
            : seatSelect.options[seatSelect.selectedIndex].text.split(" ·")[0];
        const params = new URLSearchParams({
            route: selectedRoute.id,
            from: originInput.value.trim(),
            to: destinationInput.value.trim(),
            stage: stageSelect.value,
            seat
        });
        window.location.href = `routes.html?${params.toString()}`;
    });
}

function setupFeedbackForm() {
    const form = document.getElementById("feedbackForm");
    if (!form) return;

    const message = document.getElementById("feedbackMessage");
    const status = document.getElementById("feedbackStatus");

    form.addEventListener("submit", event => {
        event.preventDefault();
        const feedback = message.value.trim();
        if (!feedback) {
            status.textContent = "Please add a message before saving your feedback.";
            return;
        }

        try {
            window.localStorage.setItem("useMatatuFeedback", feedback);
            status.textContent = "Feedback saved in this browser only. It has not been sent to the Use Matatu team.";
            message.value = "";
        } catch (error) {
            status.textContent = "We could not save feedback in this browser. Please try again later.";
        }
    });
}

function setupTour() {
    const tour = document.getElementById("tour");
    if (!tour) return;

    const steps = [
        {
            target: "planner",
            eyebrow: "Plan with confidence",
            title: "Choose your journey",
            description: "Pick your current place and destination to see the Nairobi routes included in this prototype."
        },
        {
            target: "problem",
            eyebrow: "Why Use Matatu",
            title: "A connection for the city",
            description: "We want to make it easier for commuters and matatu operators to find one another."
        },
        {
            target: "feedback",
            eyebrow: "Help shape what comes next",
            title: "Your ideas matter",
            description: "Share feedback to help guide future improvements. In this prototype, feedback stays in your browser."
        }
    ];
    const title = document.getElementById("tourTitle");
    const description = document.getElementById("tourDescription");
    const eyebrow = document.getElementById("tourEyebrow");
    const count = document.getElementById("tourCount");
    const nextButton = document.getElementById("nextTour");
    let currentStep = 0;

    function renderStep() {
        const step = steps[currentStep];
        document.querySelectorAll(".tour-highlight").forEach(element => element.classList.remove("tour-highlight"));
        const target = document.querySelector(`[data-tour="${step.target}"]`);
        target.classList.add("tour-highlight");
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        eyebrow.textContent = step.eyebrow;
        title.textContent = step.title;
        description.textContent = step.description;
        count.textContent = `${currentStep + 1} / ${steps.length}`;
        nextButton.innerHTML = currentStep === steps.length - 1
            ? 'Finish tour <span aria-hidden="true">→</span>'
            : 'Continue <span aria-hidden="true">→</span>';
    }

    function closeTour() {
        tour.hidden = true;
        document.querySelectorAll(".tour-highlight").forEach(element => element.classList.remove("tour-highlight"));
        try {
            window.localStorage.setItem("useMatatuTourSeen", "true");
        } catch (error) {
            console.warn("Tour preference could not be saved in this browser.", error);
        }
    }

    function startTour() {
        currentStep = 0;
        tour.hidden = false;
        renderStep();
    }

    nextButton.addEventListener("click", () => {
        if (currentStep === steps.length - 1) {
            closeTour();
            return;
        }
        currentStep += 1;
        renderStep();
    });
    document.getElementById("dismissTour").addEventListener("click", closeTour);
    document.getElementById("startTour").addEventListener("click", startTour);
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !tour.hidden) closeTour();
    });

    let tourSeen = false;
    try {
        tourSeen = window.localStorage.getItem("useMatatuTourSeen") === "true";
    } catch (error) {
        console.warn("Tour preference could not be read from this browser.", error);
    }
    if (!tourSeen) startTour();
}

function createTextElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    return element;
}

function renderRouteCard(route, selectedTrip) {
    const article = document.createElement("article");
    article.className = "route-card vehicle-card";

    const top = document.createElement("div");
    top.className = "route-top";
    top.append(createTextElement("span", "status sample-status", "Sample listing · not live"));
    article.append(top);

    const line = document.createElement("div");
    line.className = "route-line";
    line.append(createTextElement("span", "route-number", route.number));
    const details = document.createElement("div");
    details.append(createTextElement("h2", "", `${route.origin} → ${route.destination}`));
    details.append(createTextElement("p", "", `Via ${route.via}`));
    line.append(details);
    article.append(line);

    const meta = document.createElement("div");
    meta.className = "route-meta";
    const time = document.createElement("div");
    time.append(createTextElement("strong", "", route.duration));
    time.append(createTextElement("span", "", "Sample trip time"));
    const fare = document.createElement("div");
    fare.append(createTextElement("strong", "", route.fare));
    fare.append(createTextElement("span", "", "Sample fare"));
    meta.append(time, fare);
    article.append(meta);

    const info = document.createElement("div");
    info.className = "vehicle-info";
    const stageText = selectedTrip && selectedTrip.stage
        ? `Your boarding stage: ${selectedTrip.stage}`
        : `Stages: ${route.stops.slice(0, -1).join(" · ")}`;
    const seatText = selectedTrip && selectedTrip.seat
        ? `Seat guidance: ${selectedTrip.seat}`
        : "Seat guidance: choose your boarding stage in the trip planner.";
    info.append(createTextElement("p", "", stageText));
    info.append(createTextElement("p", "", seatText));
    info.append(createTextElement("p", "", "Operating hours: confirm with the operator; live hours are not connected."));
    info.append(createTextElement("p", "", "Operator contact: not available in this prototype."));
    article.append(info);

    const planLink = document.createElement("a");
    planLink.className = "find-button route-plan-link";
    planLink.href = `commuter.html?route=${encodeURIComponent(route.id)}`;
    planLink.append(document.createTextNode("Plan this route"));
    planLink.append(createTextElement("span", "", "→"));
    article.append(planLink);
    return article;
}

function setupRouteResults() {
    const results = document.getElementById("routeResults");
    if (!results) return;

    const params = new URLSearchParams(window.location.search);
    const routeId = params.get("route");
    const route = routes.find(item => item.id === routeId);
    const summary = document.getElementById("resultsSummary");
    const title = document.getElementById("resultsTitle");
    let shownRoutes = routes;
    let trip = null;

    if (routeId && !route) {
        title.textContent = "Route not discovered yet";
        summary.textContent = "That route is not included in this prototype. Try a supported trip from the planner.";
        shownRoutes = [];
    } else if (route) {
        trip = {
            from: params.get("from"),
            to: params.get("to"),
            stage: params.get("stage"),
            seat: params.get("seat")
        };
        title.textContent = `${trip.from || route.origin} to ${trip.to || route.destination}`;
        summary.textContent = `Route ${route.number} · ${route.duration} · sample fare ${route.fare}. These details are not live service data.`;
        shownRoutes = [route];
    }

    results.replaceChildren();
    shownRoutes.forEach(item => results.append(renderRouteCard(item, trip)));
    if (shownRoutes.length === 0) {
        const emptyMessage = createTextElement("p", "empty-results", "No matching route is available yet.");
        const plannerLink = document.createElement("a");
        plannerLink.href = "commuter.html";
        plannerLink.textContent = "Choose another trip";
        emptyMessage.append(" ", plannerLink);
        results.append(emptyMessage);
    }
}

setupTripForm();
setupFeedbackForm();
setupTour();
setupRouteResults();
