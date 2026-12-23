// ==========================================
// 1. INVISIBLE MAP BOUNDS
// ==========================================
const kuBounds = L.latLngBounds([17.9800, 79.5300], [18.0400, 79.5700]);

// ==========================================
// 1.5 DYNAMIC CSS FOR THE SLIDESHOW
// ==========================================
const style = document.createElement('style');
style.innerHTML = `
    .slideshow-container { position: relative; width: 100%; height: 180px; overflow: hidden; border-bottom: 3px solid #00e5ff; }
    .slideshow-container img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; animation: fadeAnim 12s infinite; }
    .slideshow-container img:nth-child(1) { animation-delay: 0s; }
    .slideshow-container img:nth-child(2) { animation-delay: 4s; }
    .slideshow-container img:nth-child(3) { animation-delay: 8s; }
    @keyframes fadeAnim {
        0%, 25% { opacity: 1; }
        33%, 92% { opacity: 0; }
        100% { opacity: 1; }
    }
`;
document.head.appendChild(style);

// ==========================================
// 2. PREMIUM MAP THEMES
// ==========================================
const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: '© Esri, Maxar'
});

const streetLight = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap, CartoDB'
});

const streetDark = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap, CartoDB'
});

const map = L.map('map', {
    zoomControl: false,
    maxBounds: kuBounds,
    maxBoundsViscosity: 1.0,
    minZoom: 14,
    layers: [satellite]
}).setView([18.0225, 79.5540], 15);

const baseMaps = {
    "🛰️ Satellite View": satellite,
    "🌙 Dark Mode": streetDark,
    "🗺️ Street Map": streetLight
};
L.control.layers(baseMaps, null, { position: 'bottomright' }).addTo(map);

const mainGateCoords = [18.021570, 79.557421];

// ==========================================
// 3. THE MASTER DATABASE
// ==========================================
const campusData = [
    { id: "gate1", icon: "🏛️", keywords: ["gate 1", "main gate", "entrance"], title: "Main Gate (Gate 1)", person: "University Entrance", coords: [18.021570, 79.557421], instructions: "Primary entrance from the highway.", image: "image/gate1.jpg" },
    { id: "gate2", icon: "🏛️", keywords: ["gate 2", "second gate", "entrance"], title: "Second Gate (Gate 2)", person: "University Entrance", coords: [18.026536, 79.545967], instructions: "Alternative entrance towards Hanamkonda.", image: "image/2ndgate.jpg" },
    { id: "auditorium", icon: "🎭", keywords: ["auditorium", "senate", "hall", "events"], title: "Auditorium", person: "Event Center", coords: [18.023780, 79.549701], instructions: "Main venue for university events and seminars.", image: "image/auditorium.jpg" },
    { id: "guesthouse", icon: "🏨", keywords: ["guest", "house", "vip", "stay"], title: "University Guest House", person: "Hospitality", coords: [18.029797, 79.550164], instructions: "Accommodation for visiting dignitaries.", image: "image/guesthouse.jpg" },
    { id: "uccbm", icon: "💼", keywords: ["commerce", "business", "mba", "uccbm"], title: "Commerce & Business Management", person: "HOD, UCCBM", coords: [18.028206, 79.558135], instructions: "Management and commerce faculty block.", image: "image/uccbm.jpg" },
    { id: "stadium", icon: "🏟️", keywords: ["stadium", "indoor", "yoga", "sports"], title: "Indoor Stadium & Yoga Centre", person: "Sports Authority", coords: [18.026315, 79.546844], instructions: "Indoor sports complex and wellness center.", image: "image/senatehall.jpg" },
    { id: "vcoffice", icon: "👔", keywords: ["vc office", "vice chancellor", "admin"], title: "Vice-Chancellor's Office", person: "Vice-Chancellor", coords: [18.029300, 79.550176], instructions: "Administrative head of the university.", image: "image/vsoffice.jpg" },

    // THE MCA DEPARTMENT WITH 3 IMAGES AS AN ARRAY:
    {
        id: "mca", icon: "💻", keywords: ["mca", "computer", "hod", "software"],
        title: "Computer Science Department", person: "HOD, Computer Science",
        coords: [18.027528485877877, 79.5544033095751], instructions: "Enter the main doors, take the stairs to the 2nd floor.",
        image: ["image/cs.jpg", "image/cs2.jpg", "image/cs3.jpg"]
    },

    { id: "admin", icon: "🏛️", keywords: ["admin", "fee", "clerk", "scholarship", "office", "registrar"], title: "Administrative Block", person: "Fee Clerks / Registrar", coords: [18.0210, 79.5570], instructions: "Ground floor: Fee Counters. First floor: Scholarship inquiries.", image: "image/admin.jpg" },
    { id: "library", icon: "📚", keywords: ["library", "books", "reading", "study"], title: "KU Central Library", person: "Chief Librarian", coords: [18.02951683673968, 79.55138311577555], instructions: "Please maintain silence. ID card required for entry.", image: "image/library.jpg" },
    { id: "engineering", icon: "⚙️", keywords: ["engineering", "btech", "kuce", "mechanical", "civil"], title: "KU College of Engineering", person: "Principal, KUCE", coords: [18.0280, 79.5520], instructions: "Main engineering block. Workshops are located in the rear.", image: "image/engineering.jpg" },
    { id: "canteen", icon: "☕", keywords: ["canteen", "food", "tea", "coffee", "lunch"], title: "University Canteen", person: "Food Court", coords: [18.0230, 79.5540], instructions: "Open from 8:00 AM to 6:00 PM. Cash and UPI accepted.", image: "image/canteen.jpg" },
    { id: "exam", icon: "📝", keywords: ["exams", "results", "memos", "branch"], title: "Examination Branch", person: "Controller of Exams", coords: [18.029301, 79.549346], instructions: "For memos, certificates, and exam queries.", image: "image/exam.jpg" },
    { id: "doa", icon: "🎓", keywords: ["admission", "counseling", "doa"], title: "Directorate of Admissions", person: "Director of Admissions", coords: [18.022901, 79.557376], instructions: "Hub for university counseling and admissions.", image: "image/doa.jpg" },
    { id: "sdlce", icon: "📡", keywords: ["distance", "sdlce", "open"], title: "SDLCE", person: "Director, SDLCE", coords: [18.021511, 79.550572], instructions: "School of Distance Learning and Continuing Education.", image: "image/sdlce.jpg" },
    { id: "pharmacy", icon: "💊", keywords: ["pharmacy", "medicine", "bpharm"], title: "College of Pharmacy", person: "Principal, Pharmacy", coords: [18.028190, 79.553121], instructions: "University College of Pharmaceutical Sciences.", image: "image/pharmacy.jpg" },
    { id: "botany", icon: "🌿", keywords: ["botany", "zoology", "biology", "labs"], title: "Dept. of Botany & Zoology", person: "HOD, Life Sciences", coords: [18.028157, 79.555351], instructions: "Life sciences laboratories and lecture halls.", image: "image/botany.jpg" },
    { id: "health", icon: "🏥", keywords: ["hospital", "health", "doctor", "medical"], title: "University Health Centre", person: "Chief Medical Officer", coords: [18.027227, 79.558746], instructions: "First aid and general medical assistance for students.", image: "image/health.jpg" },
    { id: "sbi", icon: "🏦", keywords: ["bank", "sbi", "atm", "cash"], title: "SBI Campus Branch & ATM", person: "Branch Manager", coords: [18.021563, 79.550165], instructions: "Banking services and cash withdrawal.", image: "image/sbi.jpg" },
    { id: "sports", icon: "⚽", keywords: ["sports", "ground", "cricket", "track"], title: "Sports Board & Ground", person: "Physical Director", coords: [18.028408, 79.557226], instructions: "Main campus athletic track and sports facilities.", image: "image/sprts.jpg" },
    { id: "pothana", icon: "🛏️", keywords: ["hostel", "boys", "pothana", "room"], title: "Pothana Hostel", person: "Warden", coords: [18.024854, 79.555948], instructions: "Boys residential hostel.", image: "image/pothana.jpg" },
    { id: "padmakshi", icon: "👩‍🎓", keywords: ["womens hostel", "girls", "padmakshi"], title: "Padmakshi Women's Hostel", person: "Warden", coords: [18.022985, 79.555227], instructions: "Women's residential hostel. Strict visiting hours apply.", image: "image/padmakshi.jpg" }
];

let currentMarker = null;
let currentRouteControl = null;
let userLocationMarker = null;
let currentDestination = null;

// ==========================================
// 4. SMART ROAD ROUTING ENGINE
// ==========================================
function updateRoute() {
    if (!currentDestination) return;
    if (currentRouteControl) map.removeControl(currentRouteControl);

    let startLat = mainGateCoords[0];
    let startLng = mainGateCoords[1];

    if (userLocationMarker) {
        const userPos = userLocationMarker.getLatLng();
        startLat = userPos.lat;
        startLng = userPos.lng;
    }

    currentRouteControl = L.Routing.control({
        waypoints: [
            L.latLng(startLat, startLng),
            L.latLng(currentDestination.coords[0], currentDestination.coords[1])
        ],
        routeWhileDragging: false,
        addWaypoints: false,
        show: false,
        lineOptions: {
            styles: [{ color: '#00e5ff', opacity: 0.9, weight: 6, dashArray: '10, 10', className: 'flowing-route' }]
        },
        createMarker: function () { return null; }
    }).addTo(map);
}

// ==========================================
// 5. SEARCH & POPUP LOGIC
// ==========================================
function createPremiumPopup(dataObj) {
    let heroImageHTML = '';

    // The Fix: Check if it's an Array named 'image'
    if (Array.isArray(dataObj.image) && dataObj.image.length > 0) {
        heroImageHTML = `
            <div class='slideshow-container'>
                <img src="${dataObj.image[0]}" onerror="this.style.display='none'">
                <img src="${dataObj.image[1]}" onerror="this.style.display='none'">
                <img src="${dataObj.image[2]}" onerror="this.style.display='none'">
            </div>
        `;
    } else {
        // Standard single image
        heroImageHTML = `<img src="${dataObj.image}" class="popup-hero-image" onerror="this.style.display='none'">`;
    }

    return `
        <div class='premium-popup'>
            ${heroImageHTML}
            <div class='popup-text-content'>
                <div class='popup-title'>${dataObj.title}</div>
                <div class='popup-person'>${dataObj.person}</div>
                <div class='popup-instructions'>📍 ${dataObj.instructions}</div>
            </div>
        </div>
    `;
}

const searchInput = document.getElementById('searchInput');
let searchTimeout;

if (searchInput) {
    searchInput.addEventListener('input', function (e) {
        const searchTerm = e.target.value.toLowerCase();
        clearTimeout(searchTimeout);

        searchTimeout = setTimeout(() => {
            const result = campusData.find(location =>
                location.keywords.some(keyword => keyword.includes(searchTerm))
            );

            if (result && searchTerm !== '') {
                currentDestination = result;
                if (currentMarker) map.removeLayer(currentMarker);

                const customIcon = L.divIcon({
                    className: 'custom-pin',
                    html: `<div class='pin-emoji'>${result.icon}</div>`,
                    iconSize: [40, 40],
                    iconAnchor: [20, 46],
                    popupAnchor: [0, -40]
                });

                currentMarker = L.marker(result.coords, { icon: customIcon }).addTo(map);
                currentMarker.bindPopup(createPremiumPopup(result)).openPopup();
                updateRoute();
            } else {
                currentDestination = null;
                if (currentMarker) map.removeLayer(currentMarker);
                if (currentRouteControl) map.removeControl(currentRouteControl);
            }
        }, 400);
    });
}

// ==========================================
// 6. REAL-TIME GPS TRACKING
// ==========================================
// Leave the welcome screen and virtual tours free of location prompts.
function startMapLocation() {
    map.locate({ setView: false, maxZoom: 16, watch: true, enableHighAccuracy: true });
}

window.addEventListener('pagehide', () => map.stopLocate());
window.addEventListener('pageshow', (event) => {
    if (event.persisted && document.getElementById('splash-screen').classList.contains('hide-splash')) {
        startMapLocation();
    }
});

map.on('locationfound', function (e) {
    if (!userLocationMarker) {
        const pulseIcon = L.divIcon({
            className: 'custom-gps',
            html: `<div class='gps-pulse'></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
        userLocationMarker = L.marker(e.latlng, { icon: pulseIcon }).addTo(map);
        userLocationMarker.bindPopup("You are here");
    } else {
        userLocationMarker.setLatLng(e.latlng);
    }
    if (currentDestination) updateRoute();
});

// ==========================================
// 7. 🎙️ AI VOICE NAVIGATION ENGINE
// ==========================================
const micBtn = document.getElementById('micBtn');
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition && micBtn) {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-IN';

    micBtn.addEventListener('click', () => {
        recognition.start();
        micBtn.classList.add('listening');
        searchInput.placeholder = "Listening...";
        searchInput.value = "";
    });

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        searchInput.value = transcript;
        searchInput.placeholder = "Search KU departments...";
        micBtn.classList.remove('listening');
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    };

    recognition.onerror = () => { micBtn.classList.remove('listening'); };
    recognition.onend = () => { micBtn.classList.remove('listening'); };
}

// ==========================================
// 8. 🚁 THE CINEMATIC AUTO-TOUR (KIOSK MODE)
// ==========================================
let idleTimer;
let tourTimeout;
let isTouring = false;
let tourIndex = 0;
let tourPopup = null;

const IDLE_WAIT_TIME = 15000;

const tourLocations = [
    campusData.find(loc => loc.id === "gate1"),
    campusData.find(loc => loc.id === "auditorium"),
    campusData.find(loc => loc.id === "mca"),
    campusData.find(loc => loc.id === "vcoffice"),
    campusData.find(loc => loc.id === "library"),
    campusData.find(loc => loc.id === "stadium")
].filter(loc => loc !== undefined);

function goToNextTourStop() {
    if (!isTouring) return;

    // Get the coordinates for where we are and where we are going
    const prevLoc = tourLocations[(tourIndex - 1 + tourLocations.length) % tourLocations.length];
    const loc = tourLocations[tourIndex];

    // THE JUMP: Draw the neon arc between buildings
    drawJumpArc(prevLoc.coords, loc.coords);

    // THE FLIGHT: Use a "back" ease for a more cinematic bounce feel
    map.flyTo(loc.coords, 18, {
        animate: true,
        duration: 3.0,
        easeLinearity: 0.25
    });

    // ... (rest of your existing timeout/popup logic below this)

    tourTimeout = setTimeout(() => {
        if (!isTouring) return;

        if (tourPopup) map.closePopup(tourPopup);

        tourPopup = L.popup({ closeButton: false, className: 'tour-popup' })
            .setLatLng(loc.coords)
            .setContent(createPremiumPopup(loc))
            .openOn(map);

        // Hover for 15 seconds if it's the CS Department, otherwise 5 seconds.
        const hoverDuration = (loc.id === "mca") ? 15000 : 5000;

        tourTimeout = setTimeout(() => {
            tourIndex = (tourIndex + 1) % tourLocations.length;
            goToNextTourStop();
        }, hoverDuration);

    }, 3500);
}

function startTour() {
    if (isTouring) return;
    isTouring = true;
    tourIndex = 0;

    const searchContainer = document.getElementById('search-container');
    if (searchContainer) searchContainer.style.opacity = '0';

    goToNextTourStop();
}

function stopTour() {
    if (!isTouring) return;
    isTouring = false;
    clearTimeout(tourTimeout);
    if (tourPopup) map.closePopup(tourPopup);

    const searchContainer = document.getElementById('search-container');
    if (searchContainer) searchContainer.style.opacity = '1';

    if (searchInput) searchInput.placeholder = "Search KU departments, hostels...";
}

function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (isTouring) stopTour();
    idleTimer = setTimeout(startTour, IDLE_WAIT_TIME);
}

const startBtn = document.getElementById('start-btn');
if (startBtn) {
    startBtn.addEventListener('click', function () {
        document.getElementById('splash-screen').classList.add('hide-splash');
        startMapLocation();
        resetIdleTimer();

        ['mousemove', 'mousedown', 'keypress', 'touchstart', 'scroll', 'click'].forEach(evt =>
            document.addEventListener(evt, resetIdleTimer, true)
        );
    });
}

// Function to draw a "Jump Arc" between two points
function drawJumpArc(startCoords, endCoords) {
    // Calculate a midpoint that is slightly "offset" to create a curve
    const lat1 = startCoords[0], lng1 = startCoords[1];
    const lat2 = endCoords[0], lng2 = endCoords[1];

    const midLat = (lat1 + lat2) / 2 + (lng2 - lng1) * 0.1; // Offset for curve
    const midLng = (lng1 + lng2) / 2 + (lat1 - lat2) * 0.1;

    // Create a curved path using a quadratic bezier (approximated with 3 points)
    const arcPoints = [
        [lat1, lng1],
        [midLat, midLng],
        [lat2, lng2]
    ];

    const arc = L.polyline(arcPoints, {
        color: '#00e5ff',
        weight: 4,
        opacity: 0.7,
        smoothFactor: 1,
        className: 'jump-arc' // This triggers the CSS animation
    }).addTo(map);

    // Remove the arc from the map after the animation finishes (3 seconds)
    setTimeout(() => map.removeLayer(arc), 3000);
}

// ==========================================
// 9. DEVELOPER DATA COLLECTION TOOL
// ==========================================
map.on('click', function (e) {
    const exactLat = e.latlng.lat.toFixed(6);
    const exactLng = e.latlng.lng.toFixed(6);
    console.log(`Latitude: ${exactLat}, Longitude: ${exactLng}`);
});
