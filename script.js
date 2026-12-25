const firebaseConfig = {
        apiKey: "AIzaSyCMbIpdJ5Ah4_jl2V1lN6sILB5wmMdWaB4",
            authDomain: "christmas-c7cd9." + "firebaseapp.com",
                databaseURL: "https://" + "christmas-c7cd9-default-rtdb.asia-southeast1.firebasedatabase.app",
                    projectId: "christmas-c7cd9",
                        storageBucket: "christmas-c7cd9." + "firebasestorage.app",
                            messagingSenderId: "38291135953",
                                appId: "1:38291135953:web:dce21cf3b858114bd894f0"};
firebase.initializeApp(firebaseConfig);
const db = firebase.database().ref("musicalGifts");
const $ = (id) => document.getElementById(id);
const tree= $("treeStage"), countEl = $("giftcount"), hint = $("placeHint");
const startBtn = $("startPlacebuton"), cancelBtn = $("cancelPlaceButon");
const createModal = $("dearTheodosia"), form= $("HAMILTONform");
const songQuery = $("songQuery"), results = $("songResults");
const micBtn = $("micRecordButon"), fileInput = $("audioUpload");
const statusTxt = $("selectedHAMILTONsong"), preview = $("formPreviewplayer");
const playerModal = $("playerModal"), audio = $("ornamentAudio");
const canvas = $("snowyVisualizer"), ctx = canvas.getContext("2d");
let tapX = 0, tapY=0, total= 0, placing = false;
let audioSrc = "", trackTitle ="";
function setAudio(src, title) {
    audioSrc = src;
    trackTitle = title;
    statusTxt.textContent = "Ready:" + title;
    preview.src=src;
    preview.hidden=false;}
    async function searchSongs(){
        const q = songQuery.value.trim();
        if (!q) return;
        results.textContent ="Searching...";
        const url = "https://" + "itunes." + "apple.com" + "/search?term=" + encodeURIComponent(q) + "&media=music&limit=4";
        const data = await (await fetch(url)).json();
        results.innerHTML ="";
        data.results.forEach(t => {
            const card =document.createElement("div");
            card.className = "song-card";
            card.innerHTML = `<img src="${t.artworkUrl60}"><div class="song-info"><span class="song-title">${t.trackName}</span><span class="song-artist">${t.artistName}</span></div>`;
            card.onclick = () => setAudio(t.previewUrl, `${t.trackName} - ${t.artistName}`);
            results.appendChild(card);});}
            $("searchSongsButon").onclick=searchSongs;
songQuery.onkeydown = (e) => {if (e.key === "Enter") {e.preventDefault(); searchSongs(); }};
let recorder, chunks=[], recTimer;
micBtn.onclick=async()=> {
    if (recorder && recorder.state === "recording"){
        recorder.stop();
        return;}
const stream = await navigator.mediaDevices.getUserMedia({audio:true});
recorder = new MediaRecorder(stream);
chunks =[];
recorder.ondataavailable = (e) => {if (e.data.size) chunks.push(e.data);};
recorder.onstop=()=> {
clearTimeout(recTimer);
micBtn.textContent = "Record Voice (17s max)";
micBtn.classList.remove("recording");
const reader = new FileReader();
reader.onloadend=()=> setAudio(reader.result, "Voice Note");
reader.readAsDataURL(new Blob(chunks, {type: "audio/webm"}));
stream.getTracks().forEach(t=>t.stop());};
recorder.start();
micBtn.textContent="Stop Recording";
micBtn.classList.add("recording");
recTimer=setTimeout(() => {if (recorder.state ==="recording") recorder.stop();},17000);};
fileInput.onchange=()=>{
    const f= fileInput.files[0];
    if (!f) return;
    if (f.size > 1500000) return alert("Keep file under 1.5MB! otherwise I will come for you.");
    const reader=new FileReader();
    reader.onloadend = () => setAudio(reader.result, f.name);
    reader.readAsDataURL(f);};
let audioCtx, analyser, waveData, animId, localAudio = new Audio(), isLocal = false;
const cx=204, cy=204,baseR=82;
const flakes=Array.from({length:38}, ()=>({
    a: Math.random() * Math.PI * 2,
    d: Math.random() * 62,
    r: Math.random() * 2.5 + 1,
    s: Math.random() * 0.015 + 0.005}));
audio.onplay = () => {
    isLocal = audio.src.startsWith("data:");
    if (isLocal) {
        if (!audioCtx) {
            audioCtx = new AudioContext();
            const src = audioCtx.createMediaElementSource(localAudio);
            analyser = audioCtx.createAnalyser();
            src.connect(analyser);
            analyser.connect(audioCtx.destination);
            analyser.fftSize = 256;
            waveData = new Uint8Array(analyser.frequencyBinCount);}
        audioCtx.resume();
        localAudio.src = audio.src;
        localAudio.currentTime = audio.currentTime;
        audio.muted = true;
        localAudio.play().catch(() => {});
    } else {
        audio.muted = false;
        localAudio.pause();}
    cancelAnimationFrame(animId);
    renderSnowGlobe();};
audio.onpause = () => { localAudio.pause(); };
audio.onseeked = () => { if (isLocal) localAudio.currentTime = audio.currentTime; };
function renderSnowGlobe() {
    ctx.clearRect(0, 0, 408, 408);
    let energy = 1.5;
    if (isLocal && analyser) {
        analyser.getByteTimeDomainData(waveData);
        let sum = 0;
        for (let i = 0; i < waveData.length; i++) sum += Math.abs(waveData[i] - 128);
        energy = sum / waveData.length;}
    flakes.forEach(f => {
        f.a += f.s + energy * 0.0012;
        const x = cx + Math.cos(f.a) * f.d;
        const y = cy + Math.sin(f.a) * f.d;
        ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(1, 0.45 + energy * 0.03)})`;
        ctx.beginPath();
        ctx.arc(x, y, f.r + energy * 0.04, 0, Math.PI * 2);
        ctx.fill();});
    ctx.beginPath();
    const pts = isLocal && waveData ? waveData.length : 64;
    for (let i = 0; i <= pts; i++) {
        const idx = i % pts;
        const angle = (idx / pts) * Math.PI * 2;
        const offset = isLocal && waveData ? (waveData[idx] - 128) * 0.65 : Math.sin(angle * 6 + Date.now() * 0.006) * 4;
        const r = baseR + offset;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);}
    ctx.closePath();
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 3;
    ctx.shadowBlur = 14;
    ctx.shadowColor = "#38bdf8";
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (!audio.paused) animId = requestAnimationFrame(renderSnowGlobe);}
function renderOrnament(g) {
    const img = document.createElement("img");
    img.src = g.picture;
    img.className = "ornament-item";
    img.style.left = g.x + "%";
    img.style.top = g.y + "%";
    img.onclick = () => {
preview.pause();
$("playingTrackTitle").textContent = g.title || "Musical Ornament";
$("playingSenderName").textContent = "from " + g.name;
audio.src = g.audioSrc;
playerModal.showModal();
audio.play().catch(() => {});};
    tree.appendChild(img);
    total++;
    countEl.textContent = total + " musical ornaments hung";}
db.on("child_added", (snap) => renderOrnament(snap.val()));
function togglePlace(on) {
    placing = on;
    tree.classList.toggle("placing", on);
    hint.hidden = !on;
    startBtn.hidden = on;
    cancelBtn.hidden = !on;}
startBtn.onclick = () => togglePlace(true);
cancelBtn.onclick = () => togglePlace(false);
tree.onclick = (e) => {
    if (!placing) return;
    const box = tree.getBoundingClientRect();
    tapX = Math.round(((e.clientX - box.left) / box.width) * 100);
    tapY = Math.round(((e.clientY - box.top) / box.height) * 100);
    togglePlace(false);
    createModal.showModal();};
function resetForm() {
    preview.pause();
    preview.hidden = true;
    audioSrc = "";
    trackTitle = "";
    statusTxt.textContent = "No audio choosen yet";
    results.innerHTML = "";
    form.reset();}
form.onsubmit = (e) => {
    e.preventDefault();
    if (!audioSrc) return alert("Pick a song, record a voice note, or upload audio first! Or else :)");
    db.push({
        name: $("sendLetter").value.trim(),
        audioSrc,
        title: trackTitle,
        picture: form.querySelector("input[name='ornament']:checked").value,
        x: tapX,
        y: tapY});
    resetForm();
    createModal.close();};
$("closeCreateButon").onclick = () => { resetForm(); createModal.close(); };
$("closePlayerbuton").onclick = () => { audio.pause(); localAudio.pause(); cancelAnimationFrame(animId); playerModal.close(); };
playerModal.onclose = () => { audio.pause(); localAudio.pause(); cancelAnimationFrame(animId);};