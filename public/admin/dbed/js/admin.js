import { db, fetchadmins, addadmin, upadmin, deladmin } from "../../../database/fire.js";

function esc(text) {
    const d = document.createElement('div');
    d.textContent = text ?? '';
    return d.innerHTML;
}

function openPopup(title, admin) {
    const popup = document.createElement('div');
    popup.classList.add('popup');
    popup.addEventListener('click', e => { if (e.target === popup) popup.remove(); });
    popup.innerHTML = `<div class="popcont">
        <div class="popinner">
            <h1 style="margin: 0px auto;text-align: center;">${title}</h1>
            <div class="nameinp" style="width: 100%;height: 100%;"><input type="text" class="inp" placeholder="Username" value="${esc(admin ? admin.username : '')}"></div>
            <div class="passinp" style="width: 100%;height: 100%;"><input type="password" class="inp" placeholder="${admin ? 'Password (เว้นว่าง = ไม่เปลี่ยน)' : 'Password'}"></div>
            <div style="display: grid;grid-template-columns: ${admin ? '1fr 1fr' : '1fr'};gap: 10px;">
                <button class="sub">${admin ? 'Save' : 'Add'}</button>
                ${admin ? '<button class="del">Delete</button>' : ''}
            </div>
        </div>
    </div>`;
    document.body.append(popup);
    const name = () => popup.querySelector('.nameinp .inp').value.trim();
    const pass = () => popup.querySelector('.passinp .inp').value;
    popup.querySelector('.sub').addEventListener('click', async () => {
        if (!name()) { alert('กรุณาใส่ชื่อผู้ใช้'); return; }
        if (!admin && !pass()) { alert('กรุณาใส่รหัสผ่าน'); return; }
        const error = admin ? await upadmin(db, admin.id, name(), pass()) : await addadmin(db, name(), pass());
        if (error) { alert(error); return; }
        window.location.reload();
    });
    if (admin) {
        popup.querySelector('.del').addEventListener('click', async () => {
            if (!confirm(`ลบผู้ดูแล "${admin.username}" ?`)) return;
            const error = await deladmin(db, admin.id);
            if (error) { alert(error); return; }
            const me = JSON.parse(localStorage.getItem('admin') || 'null');
            if (me && me.id === admin.id) {
                localStorage.removeItem('admin');
                window.location = '../login.html';
                return;
            }
            window.location.reload();
        });
    }
}

async function main() {
    const admins = await fetchadmins(db);
    const box = document.querySelector('.cardbox');
    for (const admin of admins) {
        const card = document.createElement('div');
        card.classList.add('card');
        card.id = admin.id;
        card.innerHTML = `<div class="namebox"><h1 class="name">${esc(admin.username)}</h1><h1 class="ward">admin</h1></div>`;
        card.addEventListener('click', () => openPopup('Edit Admin', admin));
        box.prepend(card);
    }
    document.querySelector('.add').addEventListener('click', () => openPopup('Add Admin', null));
    document.querySelector('.srcinp').addEventListener('input', e => {
        const value = e.target.value.trim().toLowerCase();
        for (const card of box.querySelectorAll('.card')) {
            card.style.display = card.querySelector('.name').textContent.toLowerCase().includes(value) ? '' : 'none';
        }
    });
}
main();
