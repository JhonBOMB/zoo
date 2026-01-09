// Beijing Zoo - Park Map Navigation JavaScript

let currentZoom = 1;
let selectedVenue = null;
let currentRoute = null;

// Venue data
const venueData = {
    pandaHouse: {
        name: '熊猫馆',
        info: '观赏大熊猫的专属场馆，室内外活动区域',
        hours: '夏季: 7:30-18:00 | 冬季: 7:30-17:30',
        position: { x: 140, y: 150 },
        area: 'east'
    },
    tigerMountain: {
        name: '狮虎山',
        info: '东北虎、狮子的户外活动场所',
        hours: '夏季: 8:00-17:30 | 冬季: 8:30-17:00',
        position: { x: 260, y: 150 },
        area: 'east'
    },
    bearMountain: {
        name: '熊山',
        info: '棕熊、黑熊的居住和活动区域',
        hours: '夏季: 8:00-17:30 | 冬季: 8:30-17:00',
        position: { x: 380, y: 150 },
        area: 'east'
    },
    monkeyMountain: {
        name: '猴山',
        info: '各种猴类的户外活动场所',
        hours: '夏季: 8:00-17:30 | 冬季: 8:30-17:00',
        position: { x: 640, y: 150 },
        area: 'west'
    },
    waterfowlLake: {
        name: '水禽湖',
        info: '天鹅、鸭子等水禽的自然栖息地',
        hours: '全天开放',
        position: { x: 760, y: 150 },
        area: 'west'
    },
    giraffeHouse: {
        name: '长颈鹿馆',
        info: '长颈鹿的室内外活动场馆',
        hours: '夏季: 8:00-17:30 | 冬季: 8:30-17:00',
        position: { x: 880, y: 150 },
        area: 'west'
    },
    oceanHall: {
        name: '海洋馆',
        info: '海洋生物展示馆，包含海豚表演等',
        hours: '夏季: 9:00-17:00 | 冬季: 9:00-16:30',
        position: { x: 500, y: 410 },
        area: 'ocean'
    }
};

// Service facilities data
const serviceData = {
    restroom1: {
        name: '洗手间',
        info: '公共洗手间，设有无障碍设施',
        hours: '6:00-20:00'
    },
    restaurant1: {
        name: '动物园餐厅',
        info: '提供中式快餐、小食和饮品',
        hours: '8:00-18:00'
    },
    infoCenter: {
        name: '游客服务中心',
        info: '提供咨询、导览图、轮椅租赁等服务',
        hours: '7:30-17:30'
    }
};

// Initialize map when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    checkUrlParams();
    initializeTouchGestures();
});

// Initialize map
function initializeMap() {
    // Add hover effects to venues
    const venues = document.querySelectorAll('.venue');
    venues.forEach(venue => {
        venue.style.cursor = 'pointer';
        venue.addEventListener('mouseenter', function() {
            this.style.opacity = '0.8';
        });
        venue.addEventListener('mouseleave', function() {
            this.style.opacity = '1';
        });
    });

    // Add hover effects to service facilities
    const services = document.querySelectorAll('.service');
    services.forEach(service => {
        service.style.cursor = 'pointer';
        service.addEventListener('mouseenter', function() {
            this.style.opacity = '0.8';
        });
        service.addEventListener('mouseleave', function() {
            this.style.opacity = '1';
        });
    });
}

// Check URL parameters for venue selection
function checkUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const venue = urlParams.get('venue');
    if (venue) {
        // Find and highlight the venue
        const venueElement = document.getElementById(venue);
        if (venueElement) {
            showVenueInfo(venue);
            // Auto-select as destination
            const endPointSelect = document.getElementById('endPoint');
            if (endPointSelect) {
                endPointSelect.value = venue;
            }
        }
    }
}

// Show venue information popup
function showVenueInfo(venueId) {
    selectedVenue = venueId;
    const venue = venueData[venueId];

    if (!venue) return;

    const popup = document.getElementById('venuePopup');
    const venueName = document.getElementById('venueName');
    const venueInfo = document.getElementById('venueInfo');
    const venueHours = document.getElementById('venueHours');

    if (popup && venueName && venueInfo && venueHours) {
        venueName.textContent = venue.name;
        venueInfo.textContent = venue.info;
        venueHours.textContent = `开放时间: ${venue.hours}`;

        // Position popup near the venue
        const venueElement = document.getElementById(venueId);
        if (venueElement) {
            const bbox = venueElement.getBBox();
            const mapContainer = document.getElementById('mapContainer');
            const svgMap = document.getElementById('svgMap');
            
            if (mapContainer && svgMap) {
                const containerRect = mapContainer.getBoundingClientRect();
                const svgRect = svgMap.getBoundingClientRect();
                
                // Calculate position relative to map container
                const scaleX = svgRect.width / 1000; // SVG viewBox width
                const scaleY = svgRect.height / 600;  // SVG viewBox height
                
                const x = (bbox.x + bbox.width + 10) * scaleX;
                const y = bbox.y * scaleY;
                
                popup.style.left = Math.min(x, containerRect.width - 260) + 'px';
                popup.style.top = Math.min(y, containerRect.height - 200) + 'px';
            }
        }

        popup.classList.remove('hidden');
    }
}

// Show service facility information
function showServiceInfo(serviceId) {
    const service = serviceData[serviceId];

    if (!service) return;

    const popup = document.getElementById('venuePopup');
    const venueName = document.getElementById('venueName');
    const venueInfo = document.getElementById('venueInfo');
    const venueHours = document.getElementById('venueHours');

    if (popup && venueName && venueInfo && venueHours) {
        venueName.textContent = service.name;
        venueInfo.textContent = service.info;
        venueHours.textContent = `开放时间: ${service.hours}`;

        // Position popup near the service
        const serviceElement = document.getElementById(serviceId);
        if (serviceElement) {
            const bbox = serviceElement.getBBox();
            const mapContainer = document.getElementById('mapContainer');
            const svgMap = document.getElementById('svgMap');
            
            if (mapContainer && svgMap) {
                const containerRect = mapContainer.getBoundingClientRect();
                const svgRect = svgMap.getBoundingClientRect();
                
                // Calculate position relative to map container
                const scaleX = svgRect.width / 1000; // SVG viewBox width
                const scaleY = svgRect.height / 600;  // SVG viewBox height
                
                const x = (bbox.x + bbox.width + 10) * scaleX;
                const y = bbox.y * scaleY;
                
                popup.style.left = Math.min(x, containerRect.width - 260) + 'px';
                popup.style.top = Math.min(y, containerRect.height - 200) + 'px';
            }
        }

        popup.classList.remove('hidden');
    }
}

// Close venue popup
function closeVenuePopup() {
    const popup = document.getElementById('venuePopup');
    if (popup) {
        popup.classList.add('hidden');
    }
    selectedVenue = null;
}

// Set selected venue as destination
function setAsDestination() {
    if (selectedVenue) {
        const endPointSelect = document.getElementById('endPoint');
        if (endPointSelect) {
            endPointSelect.value = selectedVenue;
        }
        closeVenuePopup();
        // Auto-plan route
        planRoute();
    }
}

// Quick route presets
function setQuickRoute(routeType) {
    const startPoint = document.getElementById('startPoint');
    const endPoint = document.getElementById('endPoint');

    switch (routeType) {
        case 'panda':
            startPoint.value = 'southGate';
            endPoint.value = 'pandaHouse';
            break;
        case 'family':
            startPoint.value = 'southGate';
            endPoint.value = 'oceanHall';
            break;
        case 'ocean':
            startPoint.value = 'oceanGate';
            endPoint.value = 'oceanHall';
            break;
    }

    planRoute();
}

// Plan route
function planRoute() {
    const startPoint = document.getElementById('startPoint').value;
    const endPoint = document.getElementById('endPoint').value;

    if (!startPoint || !endPoint) {
        alert('请选择起点和终点');
        return;
    }

    // Get positions
    const startPos = getEntrancePosition(startPoint);
    const endPos = venueData[endPoint]?.position;

    if (!startPos || !endPos) {
        alert('无法获取位置信息');
        return;
    }

    // Calculate route (simplified - direct path)
    const route = calculateRoute(startPos, endPos);
    drawRoute(route);

    // Calculate distance and time
    const distance = calculateDistance(startPos, endPos);
    const walkingTime = Math.ceil(distance / 50); // Assuming 50m per minute

    // Update route info
    const routeDistanceText = document.getElementById('routeDistanceText');
    const routeTimeText = document.getElementById('routeTimeText');
    const routeResult = document.getElementById('routeResult');

    if (routeDistanceText) {
        routeDistanceText.textContent = `步行约 ${distance}米`;
    }
    if (routeTimeText) {
        routeTimeText.textContent = `${walkingTime}分钟`;
    }
    if (routeResult) {
        routeResult.classList.remove('hidden');
    }

    currentRoute = { start: startPoint, end: endPoint, path: route };
}

// Get entrance position
function getEntrancePosition(entranceId) {
    const positions = {
        southGate: { x: 500, y: 560 },
        northGate: { x: 500, y: 35 },
        oceanGate: { x: 700, y: 560 }
    };
    return positions[entranceId];
}

// Calculate simple route (direct path with waypoints)
function calculateRoute(start, end) {
    const waypoints = [start];

    // Add intermediate waypoints for more realistic path
    if (Math.abs(start.x - end.x) > 200) {
        // Need to go through main paths
        if (start.y < 300) {
            waypoints.push({ x: start.x, y: 300 }); // Go to main horizontal path
        } else {
            waypoints.push({ x: start.x, y: 350 }); // Go to lower horizontal path
        }
    }

    waypoints.push(end);
    return waypoints;
}

// Draw route on map
function drawRoute(route) {
    const routeLine = document.getElementById('routeLine');
    const routePath = document.getElementById('routePath');

    if (routeLine && routePath && route.length > 1) {
        // Create path string
        let pathData = `M ${route[0].x} ${route[0].y}`;
        for (let i = 1; i < route.length; i++) {
            pathData += ` L ${route[i].x} ${route[i].y}`;
        }

        routePath.setAttribute('d', pathData);
        routeLine.style.display = 'block';
    }
}

// Calculate distance between two points
function calculateDistance(start, end) {
    const dx = Math.abs(start.x - end.x);
    const dy = Math.abs(start.y - end.y);
    return Math.ceil(Math.sqrt(dx * dx + dy * dy) * 2); // Scale factor for realistic distance
}

// Clear route
function clearRoute() {
    const routeLine = document.getElementById('routeLine');
    const routeDistanceText = document.getElementById('routeDistanceText');
    const routeTimeText = document.getElementById('routeTimeText');
    const routeResult = document.getElementById('routeResult');

    if (routeLine) {
        routeLine.style.display = 'none';
    }
    if (routeDistanceText) {
        routeDistanceText.textContent = '';
    }
    if (routeTimeText) {
        routeTimeText.textContent = '';
    }
    if (routeResult) {
        routeResult.classList.add('hidden');
    }

    currentRoute = null;
}

// Zoom functions
function zoomIn() {
    if (currentZoom < 2) {
        currentZoom += 0.2;
        applyZoom();
    }
}

function zoomOut() {
    if (currentZoom > 0.5) {
        currentZoom -= 0.2;
        applyZoom();
    }
}

function resetZoom() {
    currentZoom = 1;
    applyZoom();
}

function applyZoom() {
    const svgMap = document.getElementById('svgMap');
    if (svgMap) {
        svgMap.style.transform = `scale(${currentZoom})`;
        svgMap.style.transformOrigin = 'center center';
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    switch(e.key) {
        case '+':
        case '=':
            zoomIn();
            break;
        case '-':
        case '_':
            zoomOut();
            break;
        case '0':
            resetZoom();
            break;
        case 'Escape':
            closeVenuePopup();
            clearRoute();
            break;
    }
});

// Touch gestures for mobile
let touchStartDistance = 0;
let touchStartZoom = 1;

function initializeTouchGestures() {
    const svgMap = document.getElementById('svgMap');
    if (svgMap) {
        svgMap.addEventListener('touchstart', function(e) {
            if (e.touches.length === 2) {
                touchStartDistance = Math.hypot(
                    e.touches[0].pageX - e.touches[1].pageX,
                    e.touches[0].pageY - e.touches[1].pageY
                );
                touchStartZoom = currentZoom;
            }
        });

        svgMap.addEventListener('touchmove', function(e) {
            if (e.touches.length === 2) {
                e.preventDefault();
                const currentDistance = Math.hypot(
                    e.touches[0].pageX - e.touches[1].pageX,
                    e.touches[0].pageY - e.touches[1].pageY
                );

                const scale = currentDistance / touchStartDistance;
                currentZoom = Math.max(0.5, Math.min(2, touchStartZoom * scale));
                applyZoom();
            }
        });
    }
}

// Close popup when clicking outside
document.addEventListener('click', function(e) {
    const popup = document.getElementById('venuePopup');
    if (popup && !popup.contains(e.target) && !e.target.closest('.venue, .service')) {
        closeVenuePopup();
    }
});