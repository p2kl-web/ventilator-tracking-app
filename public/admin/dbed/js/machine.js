import { fetchalls, db, rdb, updatemac, delmac } from "../../../database/fire.js";

function esc(text) {
    const d = document.createElement('div');
    d.textContent = text ?? '';
    return d.innerHTML;
}

function options(list, selected) {
    return list.map(o => `<option value="${esc(o.value)}" ${String(o.value) === String(selected) ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
}

async function main() {
    const alldata = await fetchalls(db, rdb);
    const raw = alldata['rawdata'];
    const brands = raw['brand'];
    const wards = raw['ward'];
    const wardName = id => (wards.find(w => w['id'] == id) || {})['ward'] || '-';
    const box = document.querySelector('.cardbox');

    for (const mac of raw['machine']) {
        const brand = brands.find(b => b['id'] == mac['brand']['brand']);
        const model = brand ? brand['model'][mac['brand']['model']] : '?';
        const card = document.createElement('div');
        card.classList.add('card');
        card.innerHTML = `<div class="namebox">
            <h1 class="name">${esc(mac['id'])}</h1>
            <h1 class="ward">${esc(brand ? brand['name'] : '?')} ${esc(model)} · ward : ${esc(wardName(mac['ward']))} · ${esc(mac['status'])}</h1>
        </div>`;
        card.addEventListener('click', () => {
            const popup = document.createElement('div');
            popup.classList.add('popup');
            popup.addEventListener('click', e => { if (e.target === popup) popup.remove(); });
            const busy = mac['bed'] !== '-' || mac['status'] === 'Unavailable';
            popup.innerHTML = `<div class="popcont">
                <div class="popinner">
                    <h1 style="margin: 0px auto;text-align: center;">Edit Machine</h1>
                    <div class="nameinp" style="width: 100%;"><input type="text" class="inp code" value="${esc(mac['id'])}" placeholder="Equipment code"></div>
                    <select class="inp brand" style="width:90%;">${options(brands.map(b => ({ value: b['id'], label: b['name'] })), mac['brand']['brand'])}</select>
                    <select class="inp model" style="width:90%;"></select>
                    ${busy ? '<p style="text-align:center;margin:0;">เครื่องกำลังใช้งานอยู่ — แก้ได้เฉพาะรหัส/ยี่ห้อ/รุ่น ย้ายวอร์ดผ่านหน้า Dashboard</p>' : ''}
                    <div style="display: grid;grid-template-columns: 1fr 1fr;gap: 10px;">
                        <button class="sub">Save</button>
                        <button class="del" ${busy ? 'disabled title="กำลังใช้งาน"' : ''}>Delete</button>
                    </div>
                </div>
            </div>`;
            document.body.append(popup);
            const brandSel = popup.querySelector('.brand');
            const modelSel = popup.querySelector('.model');
            const fillModels = (selected) => {
                const b = brands.find(x => x['id'] == brandSel.value);
                modelSel.innerHTML = options((b ? b['model'] : []).map((m, i) => ({ value: i, label: m })), selected);
            };
            fillModels(mac['brand']['model']);
            brandSel.addEventListener('change', () => fillModels(0));
            popup.querySelector('.sub').addEventListener('click', async () => {
                const code = popup.querySelector('.code').value.trim();
                if (!code) { alert('กรุณาใส่รหัสเครื่อง'); return; }
                if (modelSel.value === '') { alert('ยี่ห้อนี้ยังไม่มีรุ่น'); return; }
                const error = await updatemac(mac['id'], { id: code, brand: { brand: brandSel.value, model: Number(modelSel.value) } });
                if (error) { alert(error); return; }
                window.location.reload();
            });
            popup.querySelector('.del').addEventListener('click', async () => {
                if (!confirm(`ลบเครื่อง ${mac['id']} ?`)) return;
                const error = await delmac(mac['id']);
                if (error) { alert(error); return; }
                window.location.reload();
            });
        });
        box.prepend(card);
    }
    document.querySelector('.srcinp').addEventListener('input', e => {
        const value = e.target.value.trim().toLowerCase();
        for (const card of box.querySelectorAll('.card')) {
            card.style.display = card.textContent.toLowerCase().includes(value) ? '' : 'none';
        }
    });
}
main();
