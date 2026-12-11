import { fetchalls, db, rdb, addmac } from "../../database/fire.js";

// Rows ready to upload: [equipmentCode, brandId, modelIndex, wardId|'-']
let rows = [];
let hasError = true;
let rawdata, data;

const HEADER_WORDS = ['code', 'รหัส', 'equipment', 'brand', 'แบรนด์', 'ยี่ห้อ'];

function readSheet(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(reader.error);
        reader.onload = e => {
            // SheetJS handles .xlsx, .xls and .csv (including quoted fields and UTF-8)
            const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
            const sheet = wb.Sheets[wb.SheetNames[0]];
            const table = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' });
            resolve(table
                .map(r => r.slice(0, 4).map(c => String(c).trim()))
                .filter(r => r.some(c => c !== '')));
        };
        reader.readAsArrayBuffer(file);
    });
}

function isHeader(row) {
    const first = (row[0] || '').toLowerCase();
    return HEADER_WORDS.some(w => first.includes(w));
}

function validate(table) {
    const existing = new Set(data['kdata'].map(m => String(m['kid'])));
    const seen = new Set();
    return table.map(row => {
        const [code, brandName, modelName, wardName] = row;
        const errors = {};
        if (!code) errors.code = 'ไม่มีรหัส';
        else if (existing.has(code)) errors.code = 'รหัสซ้ำกับในระบบ';
        else if (seen.has(code)) errors.code = 'รหัสซ้ำในไฟล์';
        seen.add(code);

        const brand = rawdata['brand'].find(b => b['name'] == brandName);
        const modelIndex = brand ? brand['model'].indexOf(modelName) : -1;
        if (!brand) errors.brand = 'ไม่พบยี่ห้อ';
        else if (modelIndex < 0) errors.model = 'ไม่พบรุ่น';

        let wardId = '-';
        if (wardName && wardName !== '-') {
            const ward = rawdata['ward'].find(w => w['ward'] == wardName);
            if (ward) wardId = ward['id'];
            else errors.ward = 'ไม่พบวอร์ด';
        }
        return { row, errors, record: [code, brand && brand['id'], modelIndex, wardId] };
    });
}

function render(checked) {
    const table = document.querySelector('tbody') || document.querySelector('table');
    table.innerHTML = `<tr class="head">
        <th style="border-top-left-radius: 10px;">#บรรทัดที่</th>
        <th>#รหัสครุภัณฑ์</th>
        <th>#แบรนด์</th>
        <th>#รุ่น</th>
        <th style="border-top-right-radius: 10px;">#วอร์ด(ไม่มีใส่ -)</th>
    </tr>`;
    const bad = 'rgb(138, 29, 29)';
    checked.forEach((c, i) => {
        const tr = document.createElement('tr');
        tr.classList.add(i % 2 == 0 ? 'e' : 'f');
        const cell = (text, err) => {
            const td = document.createElement('td');
            const div = document.createElement('div');
            div.textContent = text || '';
            if (err) { div.style.background = bad; div.title = err; }
            td.append(div);
            return td;
        };
        tr.append(
            cell(String(i + 1)),
            cell(c.row[0], c.errors.code),
            cell(c.row[1], c.errors.brand),
            cell(c.row[2], c.errors.model || c.errors.brand),
            cell(c.row[3] || '-', c.errors.ward),
        );
        table.append(tr);
    });
}

async function main() {
    const alldata = await fetchalls(db, rdb);
    data = alldata['data'];
    rawdata = alldata['rawdata'];

    document.getElementById('file').addEventListener('change', async event => {
        const file = event.target.files[0];
        if (!file) return;
        document.querySelector('.filename').textContent = file.name;
        let table = await readSheet(file);
        if (table.length && isHeader(table[0])) table = table.slice(1);
        const checked = validate(table);
        render(checked);
        const errorCount = checked.filter(c => Object.keys(c.errors).length).length;
        hasError = errorCount > 0 || checked.length === 0;
        rows = checked.map(c => c.record);
        document.querySelector('.filename').textContent = errorCount
            ? `${file.name} — มี ${errorCount} แถวที่ผิด (ช่องสีแดง) กรุณาแก้ไฟล์ก่อนอัปโหลด`
            : `${file.name} — พร้อมนำเข้า ${checked.length} เครื่อง`;
    });

    document.querySelector('.load').addEventListener('click', async () => {
        if (hasError) {
            alert('ยังไม่มีไฟล์ หรือไฟล์มีแถวที่ผิด กรุณาตรวจสอบช่องสีแดง');
            return;
        }
        // next free index in the machine array
        const lastIndex = rawdata['machine'].length - 1;
        await addmac(rdb, rows, lastIndex);
        alert(`นำเข้าเครื่องช่วยหายใจ ${rows.length} เครื่องเรียบร้อย`);
        window.location.reload();
    });
}
main();
