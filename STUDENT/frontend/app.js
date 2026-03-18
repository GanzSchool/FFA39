const API_URL = "http://localhost:4000/api"; // backend alapértelmezett URL

// ── DOM elemek ────────────────────────────────────────────────────────────────

const fagyiKartyaTarolo    = document.getElementById("fagyiKartyaTarolo");
const fagyiLekerdezoGomb   = document.getElementById("fagyiLekerdezoGomb");
const fagyiNevKereso       = document.getElementById("fagyiNevKereso");
const tipusSzuro           = document.getElementById("tipusSzuro");
const elerhetosegSzuro     = document.getElementById("elerhetosegSzuro");
const rendezesValaszto     = document.getElementById("rendezesValaszto");
const statisztikaValaszto  = document.getElementById("statisztikaValaszto");
const statisztikaFejlecSor = document.getElementById("statisztikaFejlecSor");
const statisztikaTorzs     = document.getElementById("statisztikaTorzs");
const statisztikaUzenet    = document.getElementById("statisztikaUzenet");
const fagyiUrlap           = document.getElementById("fagyiUrlap");
const uzenetElem           = document.getElementById("uzenet");

let torlesAlattiId = null;

// ── Modal segéd ───────────────────────────────────────────────────────────────

function modalShow(id) {
    const elem = document.getElementById(id);
    if (elem) bootstrap.Modal.getOrCreateInstance(elem).show();
}

function modalHide(id) {
    const elem = document.getElementById(id);
    if (elem) bootstrap.Modal.getOrCreateInstance(elem).hide();
}

// ── Visszajelzés ──────────────────────────────────────────────────────────────

function uzenetMutat(cim, szoveg, tipus = "info") {
    if (!uzenetElem) return;
    uzenetElem.className = `alert alert-${tipus}`;
    uzenetElem.innerHTML = `<strong>${cim}</strong> ${szoveg}`;
    uzenetElem.classList.remove("d-none");
    setTimeout(() => uzenetElem.classList.add("d-none"), 3500);
}

// ── Típusok betöltése ─────────────────────────────────────────────────────────

async function tipusokBetoltese(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;
    try {
        const valasz = await fetch(`${API_URL}/tipusok`);
        const tipusok = await valasz.json();
        const alap = select.querySelector("option[value='']");
        select.innerHTML = alap ? alap.outerHTML : `<option value="">Mind</option>`;
        tipusok.forEach(t => {
            const op = document.createElement("option");
            op.value = t.tipus_kod;
            op.textContent = t.tipus_nev;
            select.appendChild(op);
        });
    } catch (err) {
        uzenetMutat("Hiba", "Nem sikerült betölteni a típusokat.", "danger");
    }
}

// ── Fagylalt kártya ───────────────────────────────────────────────────────────

function fagyiKartyaKeszites(fagyi) {
    const elerhetoBadge = fagyi.elerheto
        ? `<span class="badge badge-available">Elérhető</span>`
        : `<span class="badge badge-unavailable">Nem elérhető</span>`;

    return `
    <div class="col-12 col-md-6 col-lg-4">
        <div class="card h-100 shadow-sm border-0 position-relative rounded-4">
            <div class="card-body d-flex flex-column gap-2">
                <div class="d-flex align-items-start justify-content-between">
                    <div>
                        <p class="text-uppercase small text-secondary mb-1">${fagyi.tipus_nev}</p>
                        <h5 class="card-title mb-1">${fagyi.nev}</h5>
                        <p class="mb-1 text-primary fw-semibold">${fagyi.ar} Ft</p>
                    </div>
                    ${elerhetoBadge}
                </div>
                <p class="text-secondary small flex-grow-1">${fagyi.leiras || "Nincs leírás."}</p>
                <div class="d-flex gap-2 flex-wrap">
                    <button class="btn btn-outline-primary btn-sm" 
                        data-id="${fagyi.fagylalt_id}" 
                        data-nev="${fagyi.nev}" 
                        data-tipus="${fagyi.tipus_kod}" 
                        data-ar="${fagyi.ar}" 
                        data-leiras="${fagyi.leiras || ""}"
                        data-elerheto="${fagyi.elerheto ? "igen" : "nem"}"
                        onclick="szerkesztesModalMegnyit(this)">Szerkesztés</button>
                    <button class="btn btn-outline-danger btn-sm" 
                        data-id="${fagyi.fagylalt_id}" 
                        data-nev="${fagyi.nev}"
                        onclick="torlesModalMegnyit(this)">Törlés</button>
                </div>
            </div>
        </div>
    </div>
    `;
}

// ── Fagylaltok lekérdezése ────────────────────────────────────────────────────

async function fagyikLekerdezese() {
    if (!fagyiKartyaTarolo) return;

    fagyiKartyaTarolo.innerHTML = `<div class="text-center py-5 w-100"><div class="spinner-border text-primary" role="status"></div></div>`;

    const params = new URLSearchParams();
    if (fagyiNevKereso?.value) params.append("nev", fagyiNevKereso.value.trim());
    if (tipusSzuro?.value) params.append("tipus", tipusSzuro.value);
    if (elerhetosegSzuro?.value) params.append("elerheto", elerhetosegSzuro.value);
    if (rendezesValaszto?.value) params.append("rendezes", rendezesValaszto.value);

    try {
        const valasz = await fetch(`${API_URL}/fagylaltok?${params.toString()}`);
        if (!valasz.ok) throw new Error("Lekérdezési hiba");
        const fagyik = await valasz.json();

        if (!fagyik.length) {
            fagyiKartyaTarolo.innerHTML = `<div class="col-12 text-center text-secondary py-5">Nincs találat.</div>`;
            return;
        }

        fagyiKartyaTarolo.innerHTML = fagyik.map(fagyiKartyaKeszites).join("");
    } catch (err) {
        fagyiKartyaTarolo.innerHTML = `<div class="col-12 text-center text-danger py-5">Hiba a lekérdezésnél.</div>`;
    }
}

// ── Szerkesztés modal ─────────────────────────────────────────────────────────

function szerkesztesModalMegnyit(gomb) {
    const urlap = document.getElementById("szerkesztesUrlap");
    if (!urlap) return;
    const { id, nev, tipus, ar, leiras, elerheto } = gomb.dataset;
    urlap.dataset.id = id;
    urlap.querySelector("[name='fagyiNev']").value = nev;
    urlap.querySelector("[name='fagyiTipus']").value = tipus;
    urlap.querySelector("[name='fagyiAr']").value = ar;
    urlap.querySelector("[name='fagyiLeiras']").value = leiras || "";
    urlap.querySelector("[name='fagyiElerheto']").value = elerheto;
    modalShow("szerkesztesModal");
}

const szerkesztesUrlap = document.getElementById("szerkesztesUrlap");
if (szerkesztesUrlap) {
    szerkesztesUrlap.addEventListener("submit", async function (e) {
        e.preventDefault();
        const id = this.dataset.id;
        const adat = Object.fromEntries(new FormData(this));

        try {
            const valasz = await fetch(`${API_URL}/fagylaltok/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(adat)
            });
            if (!valasz.ok) throw new Error();
            modalHide("szerkesztesModal");
            uzenetMutat("Siker", "A fagyi frissült.", "success");
            fagyikLekerdezese();
        } catch (err) {
            uzenetMutat("Hiba", "Nem sikerült menteni.", "danger");
        }
    });
}

// ── Törlés modal ──────────────────────────────────────────────────────────────

function torlesModalMegnyit(gomb) {
    torlesAlattiId = gomb.dataset.id;
    const nev = gomb.dataset.nev || "";
    const hely = document.getElementById("torlesSzoveg");
    if (hely) hely.textContent = `Biztosan törlöd: ${nev}?`;
    modalShow("torlesModal");
}

const torlesMegerosites = document.getElementById("torlesMegerosites");
if (torlesMegerosites) {
    torlesMegerosites.addEventListener("click", async function () {
        if (!torlesAlattiId) return;
        try {
            const valasz = await fetch(`${API_URL}/fagylaltok/${torlesAlattiId}`, { method: "DELETE" });
            if (!valasz.ok) throw new Error();
            modalHide("torlesModal");
            uzenetMutat("Törölve", "A fagyi törölve lett.", "success");
            fagyikLekerdezese();
        } catch {
            uzenetMutat("Hiba", "Nem sikerült törölni.", "danger");
        }
    });
}

// ── Statisztika ───────────────────────────────────────────────────────────────

const statisztikaBeallitasok = {
    legnepszerubb: { fejlec: ["Név", "Típus", "Népszerűségi pont"], mezok: ["nev", "tipus_nev", "nepszerusegi_pont"] },
    legdragabb:   { fejlec: ["Név", "Típus", "Ár (Ft)"], mezok: ["nev", "tipus_nev", "ar"] },
    elerheto:     { fejlec: ["Név", "Típus", "Ár (Ft)"], mezok: ["nev", "tipus_nev", "ar"] },
    tipusonkent:  { fejlec: ["Típus", "Darab"], mezok: ["tipus_nev", "darab"] },
};

async function statisztikaLekerdezese() {
    if (!statisztikaValaszto) return;
    const tipus = statisztikaValaszto.value;
    const beallitas = statisztikaBeallitasok[tipus];
    if (!beallitas) return;

    statisztikaFejlecSor.innerHTML = `<tr>${beallitas.fejlec.map(f => `<th>${f}</th>`).join("")}</tr>`;
    statisztikaTorzs.innerHTML = `<tr><td colspan="${beallitas.fejlec.length}" class="text-center text-secondary py-4"><div class="spinner-border text-primary"></div></td></tr>`;

    try {
        const valasz = await fetch(`${API_URL}/statisztika/${tipus}`);
        if (!valasz.ok) throw new Error();
        const adatok = await valasz.json();
        if (!adatok.length) {
            statisztikaTorzs.innerHTML = `<tr><td colspan="${beallitas.fejlec.length}" class="text-center text-secondary py-4">Nincs adat.</td></tr>`;
            return;
        }
        statisztikaTorzs.innerHTML = adatok.map(sor => `
            <tr>
                ${beallitas.mezok.map(m => `<td>${sor[m]}</td>`).join("")}
            </tr>
        `).join("");
    } catch {
        statisztikaTorzs.innerHTML = `<tr><td colspan="${beallitas.fejlec.length}" class="text-center text-danger py-4">Hiba a lekérdezéskor.</td></tr>`;
    }
}

// ── Új fagyi mentése ──────────────────────────────────────────────────────────

async function ujFagyiMentese(e) {
    e.preventDefault();
    const adat = Object.fromEntries(new FormData(fagyiUrlap));
    try {
        const valasz = await fetch(`${API_URL}/fagylaltok`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(adat)
        });
        if (!valasz.ok) throw new Error();
        fagyiUrlap.reset();
        uzenetMutat("Siker", "Az új fagyi mentve.", "success");
    } catch {
        uzenetMutat("Hiba", "Nem sikerült menteni.", "danger");
    }
}

// ── Indítás ───────────────────────────────────────────────────────────────────

if (fagyiLekerdezoGomb) {
    tipusokBetoltese("tipusSzuro");
    tipusokBetoltese("szerkesztesFagyiTipus");
    fagyiLekerdezoGomb.addEventListener("click", fagyikLekerdezese);
    fagyikLekerdezese();
}

if (statisztikaValaszto) {
    statisztikaValaszto.addEventListener("change", statisztikaLekerdezese);
    statisztikaLekerdezese();
}

if (fagyiUrlap) {
    tipusokBetoltese("fagyiTipus");
    fagyiUrlap.addEventListener("submit", ujFagyiMentese);
}

// Globálisra kell, mert onclick inline-ból hívjuk
window.szerkesztesModalMegnyit = szerkesztesModalMegnyit;
window.torlesModalMegnyit = torlesModalMegnyit;
