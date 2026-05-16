// Kanäle mit ihrer eindeutigen iptv-org ID versehen für das automatische Logo-Matching
const defaultIPTV = [
    { 
        id: "DasErste.de",
        title: "Das Erste (ARD)", 
        sub: "Live-Stream", 
        url: "https://daserste-live.ard-mcdn.de/daserste/live/hls/de/master.m3u8",
        logo: "" 
    },
    { 
        id: "One.de",
        title: "ARD ONE", 
        sub: "Live-Stream", 
        url: "https://mcdn-one.ard.de/ardone/hls/master-1080p-5000.m3u8",
        logo: ""
    },
    { 
        id: "ZDF.de",
        title: "ZDF", 
        sub: "Live-Stream", 
        url: "https://zdf-hls-15.akamaized.net/hls/live/2016498/de/high/master.m3u8",
        logo: ""
    },
    { 
        id: "ZDFneo.de",
        title: "ZDF neo", 
        sub: "Live-Stream", 
        url: "https://zdf-hls-16.akamaized.net/hls/live/2016499/de/high/master.m3u8",
        logo: ""
    },
    { 
        id: "Tagesschau24.de",
        title: "Tagesschau24", 
        sub: "Nachrichten live", 
        url: "https://tagesschau.akamaized.net/hls/live/2020115/tagesschau/tagesschau_1/master.m3u8",
        logo: ""
    },
    { 
        id: "ZDFinfo.de",
        title: "ZDFinfo", 
        sub: "Dokus & Reportagen", 
        url: "https://zdf-hls-17.akamaized.net/hls/live/2016500/de/high/master.m3u8",
        logo: ""
    },
    { 
        id: "3sat.de",
        title: "3sat", 
        sub: "Kultur & Wissen", 
        url: "https://zdf-hls-18.akamaized.net/hls/live/2016501/dach/high/master.m3u8",
        logo: ""
    },
    { 
        id: "Arte.de",
        title: "Arte", 
        sub: "Live-Stream", 
        url: "https://artesimulcast.akamaized.net/hls/live/2030993/artelive_de/index.m3u8",
        logo: ""
    },
    { 
        id: "BRFernsehenSud.de",
        title: "BR Fernsehen", 
        sub: "Regionalprogramm", 
        url: "https://mcdn.br.de/br/fs/bfs_sued/hls/de/master.m3u8",
        logo: ""
    },
    { 
        id: "WDRFernsehen.de",
        title: "WDR", 
        sub: "Regionalprogramm", 
        url: "https://wdrfs247.akamaized.net/hls/live/681509/wdr_msl4_fs247/index.m3u8",
        logo: ""
    }
];

// Speicher-Logik
let storedIPTV = localStorage.getItem('neoTV_channels');
if (!storedIPTV) {
    localStorage.setItem('neoTV_channels', JSON.stringify(defaultIPTV));
    storedIPTV = JSON.stringify(defaultIPTV);
}

const mediaData = {
    iptv: JSON.parse(storedIPTV),
    mediathek: [
        { 
            id: "ARDMediathek.de",
            title: "ARD Mediathek", 
            sub: "tv.ardmediathek.de", 
            url: "https://tv.ardmediathek.de",
            logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/ARD_Mediathek_Logo_2019.svg/512px-ARD_Mediathek_Logo_2019.svg.png"
        }
    ]
};

let currentMenu = 'iptv';
let activeZone = 'sidebar';
let sidebarIndex = 0;
let gridIndex = 0;
let isPlayerActive = false;
let isWebviewActive = false;
let currentHls = null;

const menuItems = [
    { id: 'iptv', element: document.getElementById('menu-iptv'), title: 'Live IPTV' },
    { id: 'mediathek', element: document.getElementById('menu-mediathek'), title: 'Mediatheken' }
];

async function init() {
    renderGrid();
    updateFocus();
    await fetchRealLogos();
}

async function fetchRealLogos() {
    try {
        console.log("Lade echte Logos aus der Datenbank...");
        const response = await fetch('https://iptv-org.github.io/api/logos.json');
        const logoData = await response.json();
        
        const logoMap = {};
        logoData.forEach(item => {
            if (item.channel && item.url) {
                logoMap[item.channel] = item.url;
            }
        });

        mediaData.iptv.forEach(channel => {
            if (logoMap[channel.id]) {
                channel.logo = logoMap[channel.id];
            }
        });

        renderGrid();
        updateFocus();
        console.log("Logos erfolgreich zugewiesen!");
    } catch (error) {
        console.error("Fehler beim Laden der iptv-org Logos:", error);
    }
}

function addNewChannel() {
    const titleInput = document.getElementById('add-title').value.trim();
    const urlInput = document.getElementById('add-url').value.trim();
    let logoInput = document.getElementById('add-logo').value.trim();

    if (!titleInput || !urlInput) {
        alert("Bitte mindestens Name und Stream-URL ausfüllen!");
        return;
    }

    let channelId = titleInput.replace(/\s+/g, '') + ".de";
    if (!logoInput) {
        logoInput = "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/TV_icon.svg/512px-TV_icon.svg.png";
    }

    mediaData.iptv.push({
        id: channelId,
        title: titleInput,
        sub: "Benutzerdefiniert",
        url: urlInput,
        logo: logoInput
    });

    localStorage.setItem('neoTV_channels', JSON.stringify(mediaData.iptv));

    document.getElementById('add-title').value = "";
    document.getElementById('add-url').value = "";
    document.getElementById('add-logo').value = "";
    
    fetchRealLogos();
}

function renderGrid() {
    const grid = document.getElementById('grid');
    grid.innerHTML = '';
    const items = mediaData[currentMenu];

    items.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.id = `card-${index}`;
        
        const logoSrc = item.logo ? item.logo : "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/TV_icon.svg/512px-TV_icon.svg.png";
        
        card.innerHTML = `
            <div class="card-logo-container">
                <img src="${logoSrc}" alt="${item.title}" class="card-logo">
            </div>
            <div class="card-title">${item.title}</div>
            <div class="card-sub">${item.sub}</div>
        `;
        grid.appendChild(card);
    });
    document.getElementById('area-title').innerText = currentMenu === 'iptv' ? 'Live IPTV' : 'Mediatheken';
}

function updateFocus() {
    menuItems.forEach(item => item.element.classList.remove('focused'));
    document.querySelectorAll('.card').forEach(card => card.classList.remove('focused'));

    if (activeZone === 'sidebar') {
        menuItems[sidebarIndex].element.classList.add('focused');
    } else if (activeZone === 'grid') {
        const activeCard = document.getElementById(`card-${gridIndex}`);
        if (activeCard) {
            activeCard.classList.add('focused');
            activeCard.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
    }
}

function changeMenu(index) {
    menuItems.forEach(item => item.element.classList.remove('active'));
    sidebarIndex = index;
    currentMenu = menuItems[sidebarIndex].id;
    menuItems[sidebarIndex].element.classList.add('active');
    gridIndex = 0;
    renderGrid();
}

window.addEventListener('keydown', function(e) {
    if (document.activeElement.tagName === 'INPUT') {
        if (e.key === 'Enter') {
            addNewChannel();
        }
        return; 
    }

    if (isPlayerActive || isWebviewActive) {
        if (e.key === 'Escape' || e.key === 'BackSpace' || e.keyCode === 461) {
            closeOverlays();
            e.preventDefault();
        }
        return;
    }

    const maxItems = mediaData[currentMenu].length;

    switch(e.key) {
        case 'ArrowUp':
            if (activeZone === 'sidebar' && sidebarIndex > 0) {
                sidebarIndex--;
                changeMenu(sidebarIndex);
            } else if (activeZone === 'grid') {
                if (gridIndex >= 2) {
                    gridIndex -= 2;
                }
            }
            break;
            
        case 'ArrowDown':
            if (activeZone === 'sidebar' && sidebarIndex < menuItems.length - 1) {
                sidebarIndex++;
                changeMenu(sidebarIndex);
            } else if (activeZone === 'grid') {
                if (gridIndex + 2 < maxItems) {
                    gridIndex += 2;
                } else if (gridIndex % 2 === 0 && gridIndex + 1 < maxItems) {
                    gridIndex = maxItems - 1;
                }
            }
            break;
            
        case 'ArrowRight':
            if (activeZone === 'sidebar') {
                if (maxItems > 0) {
                    activeZone = 'grid';
                    gridIndex = 0;
                }
            } else if (activeZone === 'grid') {
                if (gridIndex < maxItems - 1) {
                    gridIndex++;
                }
            }
            break;
            
        case 'ArrowLeft':
            if (activeZone === 'grid') {
                if (gridIndex > 0) {
                    gridIndex--;
                } else if (gridIndex === 0) {
                    activeZone = 'sidebar';
                }
            }
            break;
            
        case 'Enter':
            if (activeZone === 'grid') {
                selectItem();
            }
            break;
    }
    updateFocus();
});


function selectItem() {
    const selected = mediaData[currentMenu][gridIndex];
    if (!selected) return;
    
    if (currentMenu === 'iptv') {
        const overlay = document.getElementById('player-overlay');
        const player = document.getElementById('native-player');
        
        overlay.style.display = 'block';
        isPlayerActive = true;

        // REPARATUR: Erzwinge die Deaktivierung nativer Browser-Untertitelspuren
        if (player.textTracks) {
            for (let i = 0; i < player.textTracks.length; i++) {
                player.textTracks[i].mode = 'disabled';
            }
        }

        if (typeof Hls !== 'undefined' && Hls.isSupported()) {
            currentHls = new Hls({
                autoStartLoad: true,
                subtitleTrack: -1 // Verhindert das automatische Laden von Untertiteln
            });
            
            currentHls.loadSource(selected.url);
            currentHls.attachMedia(player);
            
            currentHls.on(Hls.Events.MANIFEST_PARSED, function() {
                // REPARATUR: Schaltet Untertitel-Rendering im HLS.js Player stumm
                currentHls.subtitleDisplay = false;
                if (currentHls.subtitleTracks.length > 0) {
                    currentHls.subtitleTrack = -1; 
                }
                player.play();
            });
        } 
        else if (player.canPlayType('application/vnd.apple.mpegurl')) {
            player.src = selected.url;
            player.play();
        }
    } else if (currentMenu === 'mediathek') {
        const overlay = document.getElementById('webview-overlay');
        const webview = document.getElementById('ard-webview');
        webview.src = selected.url;
        overlay.style.display = 'block';
        isWebviewActive = true;
    }
}

function closeOverlays() {
    const playerOverlay = document.getElementById('player-overlay');
    const player = document.getElementById('native-player');
    const webviewOverlay = document.getElementById('webview-overlay');
    const webview = document.getElementById('ard-webview');

    player.pause();
    if (currentHls) {
        currentHls.destroy();
        currentHls = null;
    }
    player.src = "";
    playerOverlay.style.display = 'none';
    isPlayerActive = false;

    webview.src = "";
    webviewOverlay.style.display = 'none';
    isWebviewActive = false;

    updateFocus();
}

window.onload = init;
