(function () {
    // ========== FLIP GAME LOGIC ==========
    const flipOverlay = document.getElementById('flipOverlay');
    function checkOrientation() {
        if (window.matchMedia("(orientation: portrait)").matches) {
            flipOverlay.classList.add('active');
        } else {
            flipOverlay.classList.remove('active');
        }
    }
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('load', checkOrientation);
    checkOrientation();

    function playCuteClick() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.type = 'sine';
            oscillator.frequency.value = 880;
            gainNode.gain.value = 0.08;
            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.12);
            oscillator.stop(audioCtx.currentTime + 0.12);
            if (audioCtx.state === 'suspended') audioCtx.resume();
        } catch (e) { }
    }

    // ========== WIND AMBIANCE (continues forever) ==========
    let isWindPlaying = false;
    let windAudioContext = null;
    let windGainNode = null;
    let windInterval = null;

    function startGentleWind() {
        if (isWindPlaying) return;
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const bufferSize = 4096;
            const noiseNode = audioCtx.createScriptProcessor(bufferSize, 1, 1);
            windGainNode = audioCtx.createGain();
            noiseNode.onaudioprocess = function (e) {
                const output = e.outputBuffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) output[i] = (Math.random() - 0.5) * 0.12;
            };
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 800;
            filter.Q.value = 0.5;
            noiseNode.connect(filter);
            filter.connect(windGainNode);
            windGainNode.connect(audioCtx.destination);
            windGainNode.gain.value = 0.07;
            windAudioContext = audioCtx;
            if (audioCtx.state === 'suspended') audioCtx.resume();
            isWindPlaying = true;
            let time = 0;
            windInterval = setInterval(() => {
                if (!isWindPlaying || !windGainNode) { clearInterval(windInterval); return; }
                time += 0.1;
                windGainNode.gain.value = 0.05 + Math.sin(time) * 0.02;
            }, 1200);
        } catch (e) { }
    }

    function stopGentleWind() {
        isWindPlaying = false;
        if (windAudioContext) {
            try { windAudioContext.close(); } catch (e) { }
            windAudioContext = null;
        }
        if (windInterval) clearInterval(windInterval);
        windGainNode = null;
    }

    // ========== CRICKET SOUND (ONLY plays when Letters button opens) ==========
    let cricketAudio = null;
    let isCricketPlaying = false;

    function startCricketSound() {
        if (isCricketPlaying) return;
        try {
            // Play your MP3 file
            cricketAudio = new Audio('cricket.mp3');
            cricketAudio.loop = true;
            cricketAudio.volume = 0.25;
            
            cricketAudio.play().then(() => {
                isCricketPlaying = true;
                console.log("🦗 Cricket sound started");
            }).catch(err => {
                console.log("Cricket play error, using fallback:", err);
                cricketAudio = null;
                startCricketFallback();
            });
        } catch(e) { 
            console.log("cricket error, using fallback", e);
            startCricketFallback();
        }
    }

    // Fallback cricket sound (synthesized) - in case MP3 doesn't load
    function startCricketFallback() {
        if (isCricketPlaying) return;
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const cricketGain = ctx.createGain();
            cricketGain.gain.value = 0.05;
            cricketGain.connect(ctx.destination);
            
            function chirp() {
                if (!isCricketPlaying) return;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(cricketGain);
                osc.frequency.value = 3800 + Math.random() * 700;
                gain.gain.value = 0.1;
                osc.start();
                gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
                osc.stop(ctx.currentTime + 0.2);
                setTimeout(() => {
                    if (isCricketPlaying) chirp();
                }, 1800 + Math.random() * 2000);
            }
            if (ctx.state === 'suspended') ctx.resume();
            isCricketPlaying = true;
            chirp();
            window.cricketCtx = ctx;
        } catch(e) { console.log("fallback cricket error", e); }
    }

    function stopCricketSound() {
        isCricketPlaying = false;
        if (cricketAudio) {
            cricketAudio.pause();
            cricketAudio.currentTime = 0;
            cricketAudio = null;
        }
        if (window.cricketCtx) {
            try { window.cricketCtx.close(); } catch(e) {}
            window.cricketCtx = null;
        }
    }

    // ========== SAKURA PETALS INTRO ==========
    const petalContainer = document.getElementById('petal-container');
    if (petalContainer) {
        for (let i = 0; i < 65; i++) {
            const petal = document.createElement('div');
            petal.classList.add('petal');
            const size = 8 + Math.random() * 12;
            petal.style.width = `${size}px`;
            petal.style.height = `${size}px`;
            petal.style.left = `${Math.random() * 100}%`;
            petal.style.animationDuration = `${5 + Math.random() * 12}s`;
            petal.style.animationDelay = `${Math.random() * 8}s`;
            petalContainer.appendChild(petal);
        }
    }

    // ========== MUSIC SYSTEM ==========
    const songLibrary = [
        { name: "🌸 from the start", url: "1.mp3" },
        { name: "✈️ Nothing's New", url: "2.mp3" },
    ];
    let globalAudio = null;
    let currentPlayingIndex = -1;
    let isPlaying = false;

    function stopGlobalMusic() {
        if (globalAudio) { globalAudio.pause(); globalAudio.currentTime = 0; globalAudio = null; }
        isPlaying = false;
        currentPlayingIndex = -1;
        const nowDiv = document.querySelector('#nowPlayingText');
        if (nowDiv) nowDiv.innerText = "✨ Music stopped ✨";
        const playIcon = document.querySelector('#playPauseBtn i');
        if (playIcon) playIcon.className = "fas fa-play";
    }

    function playSongByIndex(index, startAuto = true) {
        if (index < 0 || index >= songLibrary.length) return false;
        if (globalAudio) { globalAudio.pause(); globalAudio = null; }
        const song = songLibrary[index];
        globalAudio = new Audio(song.url);
        globalAudio.loop = false;
        globalAudio.addEventListener('ended', () => {
            isPlaying = false;
            currentPlayingIndex = -1;
            const nowDiv = document.querySelector('#nowPlayingText');
            if (nowDiv) nowDiv.innerText = `✅ Finished: ${song.name}`;
            const playIcon = document.querySelector('#playPauseBtn i');
            if (playIcon) playIcon.className = "fas fa-play";
        });
        if (startAuto) {
            globalAudio.play().then(() => {
                currentPlayingIndex = index;
                isPlaying = true;
                const nowDiv = document.querySelector('#nowPlayingText');
                if (nowDiv) nowDiv.innerText = `🎵 Now playing: ${song.name}`;
                const playIcon = document.querySelector('#playPauseBtn i');
                if (playIcon) playIcon.className = "fas fa-pause";
            }).catch(() => { });
        } else {
            currentPlayingIndex = index;
            isPlaying = false;
        }
        return true;
    }

    function togglePlayPauseGlobal() {
        if (!globalAudio && currentPlayingIndex !== -1) { playSongByIndex(currentPlayingIndex, true); return; }
        if (!globalAudio) { const nowDiv = document.querySelector('#nowPlayingText'); if (nowDiv) nowDiv.innerText = "💖 Select a song first!"; return; }
        if (isPlaying) {
            globalAudio.pause();
            isPlaying = false;
            const playIcon = document.querySelector('#playPauseBtn i');
            if (playIcon) playIcon.className = "fas fa-play";
        } else {
            globalAudio.play().then(() => {
                isPlaying = true;
                const playIcon = document.querySelector('#playPauseBtn i');
                if (playIcon) playIcon.className = "fas fa-pause";
            }).catch(e => console.log);
        }
    }

    // ========== MODAL SYSTEM ==========
    const modalOverlay = document.createElement('div');
    modalOverlay.style.position = 'fixed';
    modalOverlay.style.inset = '0';
    modalOverlay.style.background = 'rgba(0,0,0,0.7)';
    modalOverlay.style.backdropFilter = 'blur(10px)';
    modalOverlay.style.zIndex = '200';
    modalOverlay.style.display = 'flex';
    modalOverlay.style.alignItems = 'center';
    modalOverlay.style.justifyContent = 'center';
    modalOverlay.style.opacity = '0';
    modalOverlay.style.visibility = 'hidden';
    modalOverlay.style.transition = '0.2s';
    const modalInnerDiv = document.createElement('div');
    modalOverlay.appendChild(modalInnerDiv);
    document.body.appendChild(modalOverlay);

    function openModal(contentHTML, initCb) {
        playCuteClick();
        modalInnerDiv.innerHTML = contentHTML;
        modalOverlay.style.visibility = 'visible';
        modalOverlay.style.opacity = '1';
        if (initCb) initCb(modalInnerDiv);
        const closeBtn = modalInnerDiv.querySelector('.close-modal-btn, .close-music-btn');
        if (closeBtn) closeBtn.addEventListener('click', () => { playCuteClick(); closeModal(); });
        modalOverlay.addEventListener('click', function onBg(e) { if (e.target === modalOverlay) { playCuteClick(); closeModal(); } }, { once: true });
    }
    function closeModal() {
        modalOverlay.style.opacity = '0';
        modalOverlay.style.visibility = 'hidden';
    }

    // ========== MUSIC MODAL ==========
    function createMusicModalUI() {
        let songsHtml = `<div class="music-player-panel"><h3><i class="fas fa-headphones-alt"></i> Our Melody</h3><div class="song-list">`;
        songLibrary.forEach((song, idx) => {
            songsHtml += `<div class="song-item" data-song-index="${idx}"><span class="song-title"><i class="fas fa-music"></i> ${escapeHtml(song.name)}</span><span class="play-icon"><i class="fas fa-play-circle"></i></span></div>`;
        });
        songsHtml += `</div><div class="player-controls" style="display:flex; justify-content:center; gap:24px; margin:15px 0;"><button class="ctrl-btn" id="playPauseBtn"><i class="fas fa-play"></i></button><button class="ctrl-btn" id="stopMusicBtn"><i class="fas fa-stop"></i></button></div><div class="now-playing" id="nowPlayingText">✨ Choose a song ✨</div><button class="close-music-btn close-modal-btn" style="background:#e889a2; border:none; border-radius:50px; padding:8px 18px; margin-top:10px; color:white;">Close</button></div>`;
        return songsHtml;
    }
    function attachMusicEvents(container) {
        container.querySelectorAll('.song-item').forEach(item => {
            item.addEventListener('click', () => {
                playCuteClick();
                const idx = parseInt(item.dataset.songIndex);
                playSongByIndex(idx, true);
            });
        });
        container.querySelector('#playPauseBtn')?.addEventListener('click', () => { playCuteClick(); togglePlayPauseGlobal(); });
        container.querySelector('#stopMusicBtn')?.addEventListener('click', () => { playCuteClick(); stopGlobalMusic(); });
    }

    // ========== ALBUM GALLERY (much butter / album style) ==========
    let albumImages = [
        "album/1.jpg",
        "album/2.jpg",
        "album/3.jpg",
        "album/4.jpg",
        "album/5.jpg",
        "album/6.jpg",
        "album/7.jpg",
        "album/8.jpg",
        "album/9.jpg",
        "album/10.jpg",
        "album/11.jpg"
    ];

    function createAlbumHTML() {
        let grid = `<div style="background:#fff5f7; border-radius:48px; padding:1.8rem; max-width:550px; width:90vw; text-align:center;"><h2 style="color:#b34e67;"><i class="fas fa-images"></i> 📸 Our Album</h2><div class="album-grid">`;
        albumImages.forEach((imgSrc, idx) => {
            grid += `<div class="album-item" data-img-index="${idx}">
                        <img class="album-img" src="${imgSrc}" alt="memory ${idx}" loading="lazy" onerror="this.src='https://picsum.photos/id/100/300/300'">
                    </div>`;
        });
        grid += `</div><button class="close-modal-btn" style="background:#ffb7c5; border:none; border-radius:40px; padding:8px 24px; margin-top:8px;">Close Album</button></div>`;
        return grid;
    }

    function initAlbumEvents(container) {
        const items = container.querySelectorAll('.album-item');
        items.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(item.dataset.imgIndex);
                const imgUrl = albumImages[idx];
                showImageViewer(imgUrl);
                playCuteClick();
            });
        });
    }

    function showImageViewer(imgUrl) {
        let existingViewer = document.querySelector('.image-viewer');
        if(existingViewer) existingViewer.remove();
        const viewer = document.createElement('div');
        viewer.className = 'image-viewer';
        viewer.innerHTML = `<img class="viewer-img" src="${imgUrl}" alt="enlarged"><div style="position:absolute; bottom:20px; color:white; background:rgba(0,0,0,0.6); padding:6px 20px; border-radius:40px;">✨ tap anywhere to close ✨</div>`;
        document.body.appendChild(viewer);
        setTimeout(() => viewer.classList.add('active'), 10);
        viewer.addEventListener('click', () => {
            viewer.classList.remove('active');
            setTimeout(() => viewer.remove(), 300);
        });
    }

    // ========== STORY MODAL ==========
    function storyHTML() { return `<div style="background:#fff5f7; border-radius:48px; padding:1.8rem; max-width:450px; text-align:center;"><h2 style="color:#b34e67;"><i class="fas fa-feather-alt"></i> Our Story</h2><p style="margin:1rem 0;">✈️ From Leeds (LBA) to Cluj-Napoca (CLJ), a boarding pass became our first chapter. Two hearts, one flight across the sky. Every mile brought us closer, and under sakura trees, we promised endless adventures. 🌸✨</p><button class="close-modal-btn" style="background:#ffb7c5; border:none; border-radius:40px; padding:8px 24px;">Close</button></div>`; }

    // ========== LETTERS SYSTEM ==========
   let loveLetters = JSON.parse(localStorage.getItem('loveLetters')) || [
    { date: "April 29, 2026", text: "On 29.04.2026 you asked if I want to be your girlfriend.  Yes. The answer will be yes all the time 🌸✨" },
    { date: "April 28, 2026", text: "On 28.04.2026 you landed. Goooodddd i have so much emotions. Godd i feel like screaming ✈️💕" },
    { date: "April 27, 2026", text: "On 27.04.2026 you came here. God you stay for 2 weeks. Its so amazing. I cant wait for us to spend time together.  See you at 1 my love 🌸✨" },
    { date: "January 9, 2025", text: "On 09.01.2025, We became friends on a Discord server. It all started as a joke — you \"adopted\" me, and from that moment we started talking every day. Even from the beginning, we were already making plans for you to come here so we could meet. We understood each other incredibly well, as if we had known each other for years.\n\nThe first time I talked to you, I was really nervous. But after a while, everything felt normal, as if we had known each other for 10 years. I loved how easily we could talk about anything and how comfortable you made me feel.\n\nI still remember when you once sent a screenshot showing your phone number, and I took it \"as a joke.\" From that moment on, we started talking even more. Days passed, and without realizing it, I started developing feelings for you.\n\nYou noticed it before I admitted it. You kept asking me who I liked, and in the end I told you the truth — that I liked you. And when, after a while, you told me you liked me too, on 31.03.2025 at 22:33, I thought I was going to explode from happiness. It felt unreal. The first person I ever truly liked who liked me back.\n\nEverything felt like a dream, but it was real. One of the things I loved most about you was that you didn't rush anything. Everything happened naturally and perfectly. Every time we talked on calls, we laughed, had fun, and our jokes like \"bonk abuse\" and \"truck-kun\" made everything even more special.\n\nTime passed much faster than I expected. Then this year came, you visited on 27.04.2026, and on the 29th you asked me to be your girlfriend. It was one of the most amazing moments of my life, and I never want to forget it.\n\nI hope we can create many more memories together, always. ❤️" }
];
    function saveLetters() { localStorage.setItem('loveLetters', JSON.stringify(loveLetters)); }
    saveLetters();

    const nightSkyDiv = document.getElementById('nightSkyLetters');
    const lettersCardDiv = document.getElementById('lettersCard');
    function generateStars() {
        const starsC = document.getElementById('starsContainer');
        if (starsC) {
            starsC.innerHTML = '';
            for (let i = 0; i < 140; i++) {
                let s = document.createElement('div');
                s.classList.add('star');
                s.style.width = 1 + Math.random() * 3 + 'px';
                s.style.height = s.style.width;
                s.style.left = Math.random() * 100 + '%';
                s.style.top = Math.random() * 100 + '%';
                s.style.animationDelay = Math.random() * 4 + 's';
                starsC.appendChild(s);
            }
        }
    }
    function escapeHtml(s) { if (!s) return ''; return s.replace(/[&<>]/g, function (m) { if (m === '&') return '&amp;'; if (m === '<') return '&lt;'; if (m === '>') return '&gt;'; return m; }); }
    function renderLettersList() {
        let html = `<h2><i class="fas fa-envelope-open-text"></i> Love Letters <i class="fas fa-moon"></i></h2><div class="letters-list">`;
        loveLetters.forEach((l, idx) => {
            html += `<div class="letter-envelope" data-idx="${idx}"><div><i class="fas fa-envelope"></i> ${escapeHtml(l.date)}</div><div style="font-size:0.85rem;">💌 ${escapeHtml(l.text.substring(0, 55))}...</div></div>`;
        });
        html += `</div>`;
        lettersCardDiv.innerHTML = html;
        document.querySelectorAll('.letter-envelope').forEach(el => {
            el.addEventListener('click', (e) => { playCuteClick(); let idx = parseInt(el.dataset.idx); showFullLetter(idx); });
        });
    }
    function showFullLetter(idx) {
        let letter = loveLetters[idx];
        lettersCardDiv.innerHTML = `<button class="back-to-letters" id="backToListBtn" style="background:none; border:none; color:#b1627a; cursor:pointer;"><i class="fas fa-arrow-left"></i> Back</button><div><div><strong>${escapeHtml(letter.date)}</strong></div><div style="margin-top:10px;">${escapeHtml(letter.text)}</div><div style="margin-top:16px; text-align:right;">— forever yours ✨</div></div>`;
        document.getElementById('backToListBtn')?.addEventListener('click', () => { playCuteClick(); renderLettersList(); });
    }
    function openNightLetters() {
        playCuteClick();
        // MUSIC STOPS when entering LETTERS button
        stopGlobalMusic();
        // Wind continues (already playing)
        // Cricket sound starts ONLY here
        startCricketSound();
        generateStars();
        renderLettersList();
        nightSkyDiv.classList.add('active');
    }
    function closeNightLetters() {
        playCuteClick();
        stopCricketSound();
        nightSkyDiv.classList.remove('active');
    }
    document.getElementById('lettersButton')?.addEventListener('click', openNightLetters);
    document.getElementById('closeNightSkyBtn')?.addEventListener('click', closeNightLetters);

    // ========== FLIGHT & MAP INTRO ==========
    const introDiv = document.getElementById('sakura-intro');
    const ticketMirror = document.getElementById('boardingTicketMirror');
    const mapContainer = document.getElementById('map-container');
    let isFlying = false, autoPlayTriggered = false;

    function startMapPetals() {
        let layer = document.createElement('div');
        layer.className = 'map-sakura';
        layer.style.position = 'fixed';
        layer.style.inset = '0';
        layer.style.pointerEvents = 'none';
        layer.style.zIndex = '45';
        document.body.appendChild(layer);
        setInterval(() => {
            if (layer && layer.children.length < 80) {
                let p = document.createElement('div');
                p.classList.add('falling-petal');
                p.style.position = 'absolute';
                p.style.width = 5 + Math.random() * 9 + 'px';
                p.style.left = Math.random() * 100 + '%';
                p.style.animationDuration = 6 + Math.random() * 12 + 's';
                layer.appendChild(p);
                setTimeout(() => p.remove(), 13000);
            }
        }, 2000);
    }

    // ========== TICKET RIP ANIMATION ==========
    let rippedTicketUrl = "ticket-ripped.png";  // Replace with your ripped ticket image path

    function ripTicketAndFly() {
        if (isFlying) return;
        isFlying = true;
        playCuteClick();

        const ticketImg = document.getElementById('boardingPassImage');
        if (!ticketImg) return;
        
        ticketImg.style.transition = "transform 0.1s ease, opacity 0.2s ease";
        ticketImg.style.transform = "skew(5deg, 2deg) scale(0.98)";
        
        setTimeout(() => {
            if (rippedTicketUrl && rippedTicketUrl !== "YOUR_RIPPED_TICKET_IMAGE_URL_HERE") {
                ticketImg.src = rippedTicketUrl;
            }
            ticketImg.style.transform = "skew(-3deg, 1deg) scale(0.96)";
            ticketImg.style.opacity = "0.85";
            
            const crackDiv = document.createElement('div');
            crackDiv.style.position = 'absolute';
            crackDiv.style.inset = '0';
            crackDiv.style.background = 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.2) 0%, transparent 70%)';
            crackDiv.style.pointerEvents = 'none';
            crackDiv.style.borderRadius = '32px';
            crackDiv.style.zIndex = '15';
            ticketImg.parentElement?.appendChild(crackDiv);
            setTimeout(() => crackDiv.remove(), 300);
            
            setTimeout(() => {
                ticketMirror.classList.add('flying');
                introDiv.style.transition = 'opacity 1s';
                introDiv.style.opacity = '0';
                
                setTimeout(() => {
                    mapContainer.style.visibility = 'visible';
                    mapContainer.classList.add('map-visible');
                    requestAnimationFrame(() => mapContainer.classList.add('map-zoom'));
                    
                    if (!autoPlayTriggered) {
                        autoPlayTriggered = true;
                        playSongByIndex(0, true);
                        setTimeout(() => startGentleWind(), 800);
                        // NO cricket here - only plays on Letters button
                    }
                    
                    setTimeout(() => {
                        if (introDiv && introDiv.parentNode) introDiv.remove();
                        startMapPetals();
                        const msg = document.createElement('div');
                        msg.innerHTML = '<i class="fas fa-ticket-alt"></i> ✂️ Ticket ripped... flight begins! 🎵✨';
                        msg.style.position = 'absolute';
                        msg.style.bottom = '20px';
                        msg.style.left = '20px';
                        msg.style.background = 'rgba(255,215,225,0.9)';
                        msg.style.padding = '8px 18px';
                        msg.style.borderRadius = '40px';
                        msg.style.zIndex = '100';
                        mapContainer.appendChild(msg);
                        setTimeout(() => msg.remove(), 5000);
                    }, 300);
                }, 200);
            }, 400);
        }, 100);
    }

    // Event listeners for ticket click
    document.getElementById('boardingPassImage')?.addEventListener('click', (e) => { e.stopPropagation(); if (!isFlying) ripTicketAndFly(); });
    document.getElementById('clickHint')?.addEventListener('click', (e) => { e.stopPropagation(); if (!isFlying) ripTicketAndFly(); });
    ticketMirror?.addEventListener('click', (e) => { e.stopPropagation(); if (!isFlying) ripTicketAndFly(); });

    // ========== BUTTON HANDLERS ==========
    document.getElementById('storyBtn')?.addEventListener('click', () => openModal(storyHTML(), null));
    document.getElementById('galleryBtn')?.addEventListener('click', () => openModal(createAlbumHTML(), initAlbumEvents));
    document.getElementById('musicBtn')?.addEventListener('click', () => openModal(createMusicModalUI(), attachMusicEvents));
})();