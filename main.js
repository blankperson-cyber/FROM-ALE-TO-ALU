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

            // cute click beep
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

            // wind ambiance
            let isWindPlaying = false;
            function startGentleWind() {
                if (isWindPlaying) return;
                try {
                    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    const bufferSize = 4096;
                    const noiseNode = audioCtx.createScriptProcessor(bufferSize, 1, 1);
                    const gainNode = audioCtx.createGain();
                    noiseNode.onaudioprocess = function (e) {
                        const output = e.outputBuffer.getChannelData(0);
                        for (let i = 0; i < bufferSize; i++) output[i] = (Math.random() - 0.5) * 0.12;
                    };
                    const filter = audioCtx.createBiquadFilter();
                    filter.type = 'lowpass';
                    filter.frequency.value = 800;
                    filter.Q.value = 0.5;
                    noiseNode.connect(filter);
                    filter.connect(gainNode);
                    gainNode.connect(audioCtx.destination);
                    gainNode.gain.value = 0.07;
                    window.windAudioContext = audioCtx;
                    window.windGain = gainNode;
                    if (audioCtx.state === 'suspended') audioCtx.resume();
                    isWindPlaying = true;
                    let time = 0;
                    const modulate = setInterval(() => {
                        if (!isWindPlaying || !window.windGain) { clearInterval(modulate); return; }
                        time += 0.1;
                        window.windGain.gain.value = 0.05 + Math.sin(time) * 0.02;
                    }, 1200);
                    window.windInterval = modulate;
                } catch (e) { }
            }
            function stopGentleWind() {
                isWindPlaying = false;
                if (window.windAudioContext) {
                    try { window.windAudioContext.close(); } catch (e) { }
                    window.windAudioContext = null;
                }
                if (window.windInterval) clearInterval(window.windInterval);
            }

            // SAKURA PETALS INTRO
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

            // SONG LIBRARY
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

            // UI MODAL
            const modalOverlay = document.createElement('div');
            modalOverlay.style.position = 'fixed';
            modalOverlay.style.inset = '0';
            modalOverlay.style.background = 'rgba(0,0,0,0.6)';
            modalOverlay.style.backdropFilter = 'blur(8px)';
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

            function storyHTML() { return `<div style="background:#fff5f7; border-radius:48px; padding:1.8rem; max-width:450px; text-align:center;"><h2 style="color:#b34e67;"><i class="fas fa-feather-alt"></i> Our Story</h2><p style="margin:1rem 0;">✈️ From Leeds (LBA) to Cluj-Napoca (CLJ), a boarding pass became our first chapter. Two hearts, one flight across the sky. Every mile brought us closer, and under sakura trees, we promised endless adventures. 🌸✨</p><button class="close-modal-btn" style="background:#ffb7c5; border:none; border-radius:40px; padding:8px 24px;">Close</button></div>`; }
            function galleryHTML() { return `<div style="background:#fff5f7; border-radius:48px; padding:1.8rem; max-width:450px; text-align:center;"><h2 style="color:#b34e67;"><i class="fas fa-images"></i> Sakura Gallery</h2><div style="display:flex; gap:15px; justify-content:center; margin:20px 0;"><div style="background:#ffd0da; border-radius:28px; padding:12px; width:90px;"><i class="fas fa-camera" style="font-size:2rem;"></i><br/>🌸 Blossom</div><div style="background:#ffd0da; border-radius:28px; padding:12px; width:90px;"><i class="fas fa-plane" style="font-size:2rem;"></i><br/>✈️ Flight</div></div><p><i class="fas fa-cherry-blossom"></i> Every moment with you is picture-perfect.</p><button class="close-modal-btn" style="background:#ffb7c5; border:none; border-radius:40px; padding:8px 24px;">Close</button></div>`; }

            document.getElementById('storyBtn')?.addEventListener('click', () => openModal(storyHTML(), null));
            document.getElementById('galleryBtn')?.addEventListener('click', () => openModal(galleryHTML(), null));
            document.getElementById('musicBtn')?.addEventListener('click', () => openModal(createMusicModalUI(), attachMusicEvents));

            // Letters system
            let loveLetters = JSON.parse(localStorage.getItem('loveLetters')) || [
                { date: "April 27, 2026", text: "My dearest, every journey with you is my favorite destination. From Leeds to Cluj-Napoca, clouds whispered your name. Under starry sky, I promise to hold your hand forever. ✈️💕" },
                { date: "April 20, 2026", text: "Sakura petals fall like the sweetest memories. You make my world bloom in pink and gold. Tonight, the moon sings our song. I love you more than all the stars above. 🌸✨" },
                { date: "April 15, 2026", text: "Counting down the days until our next adventure. You are my home, my flight path, my safe landing. Forever yours, under any sky." }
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

            function escapeHtml(s) {
                if (!s) return '';
                return s.replace(/[&<>]/g, function (m) {
                    if (m === '&') return '&amp;';
                    if (m === '<') return '&lt;';
                    if (m === '>') return '&gt;';
                    return m;
                });
            }

            function renderLettersList() {
                let html = `<h2><i class="fas fa-envelope-open-text"></i> Love Letters <i class="fas fa-moon"></i></h2><div class="letters-list">`;
                loveLetters.forEach((l, idx) => {
                    html += `<div class="letter-envelope" data-idx="${idx}"><div><i class="fas fa-envelope"></i> ${escapeHtml(l.date)}</div><div style="font-size:0.85rem;">💌 ${escapeHtml(l.text.substring(0, 55))}...</div></div>`;
                });
                html += `</div>`;
                lettersCardDiv.innerHTML = html;
                document.querySelectorAll('.letter-envelope').forEach(el => {
                    el.addEventListener('click', (e) => {
                        playCuteClick();
                        let idx = parseInt(el.dataset.idx);
                        showFullLetter(idx);
                    });
                });
            }

            function showFullLetter(idx) {
                let letter = loveLetters[idx];
                lettersCardDiv.innerHTML = `<button class="back-to-letters" id="backToListBtn" style="background:none; border:none; color:#b1627a; cursor:pointer;"><i class="fas fa-arrow-left"></i> Back</button><div><div><strong>${escapeHtml(letter.date)}</strong></div><div style="margin-top:10px;">${escapeHtml(letter.text)}</div><div style="margin-top:16px; text-align:right;">— forever yours ✨</div></div>`;
                document.getElementById('backToListBtn')?.addEventListener('click', () => { playCuteClick(); renderLettersList(); });
            }

            function openNightLetters() {
                playCuteClick();
                generateStars();
                renderLettersList();
                nightSkyDiv.classList.add('active');
            }

            function closeNightLetters() {
                playCuteClick();
                nightSkyDiv.classList.remove('active');
            }

            document.getElementById('lettersButton')?.addEventListener('click', openNightLetters);
            document.getElementById('closeNightSkyBtn')?.addEventListener('click', closeNightLetters);

            // FLIGHT & MAP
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

            function flyAndReveal() {
                if (isFlying) return;
                isFlying = true;
                playCuteClick();
                if (!autoPlayTriggered) {
                    autoPlayTriggered = true;
                    playSongByIndex(0, true);
                    setTimeout(() => startGentleWind(), 800);
                }
                ticketMirror.classList.add('flying');
                introDiv.style.transition = 'opacity 1s';
                introDiv.style.opacity = '0';
                setTimeout(() => {
                    mapContainer.style.visibility = 'visible';
                    mapContainer.classList.add('map-visible');
                    requestAnimationFrame(() => mapContainer.classList.add('map-zoom'));
                    setTimeout(() => {
                        introDiv.remove();
                        startMapPetals();
                        const msg = document.createElement('div');
                        msg.innerHTML = '<i class="fas fa-music"></i> 🎵 A romantic melody fills the air... 🌬️ Gentle wind whispers... ✨';
                        msg.style.position = 'absolute';
                        msg.style.bottom = '20px';
                        msg.style.left = '20px';
                        msg.style.background = 'rgba(255,215,225,0.9)';
                        msg.style.padding = '8px 18px';
                        msg.style.borderRadius = '40px';
                        msg.style.zIndex = '100';
                        mapContainer.appendChild(msg);
                        setTimeout(() => msg.remove(), 6000);
                    }, 300);
                }, 200);
            }

            document.getElementById('boardingPassImage')?.addEventListener('click', (e) => { e.stopPropagation(); if (!isFlying) flyAndReveal(); });
            document.getElementById('clickHint')?.addEventListener('click', (e) => { e.stopPropagation(); if (!isFlying) flyAndReveal(); });
            ticketMirror?.addEventListener('click', (e) => { e.stopPropagation(); if (!isFlying) flyAndReveal(); });
            mapContainer.style.visibility = 'hidden';
        })();