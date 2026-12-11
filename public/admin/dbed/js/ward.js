import { fetchalls,db,rdb,upward,addward,delward } from "../../../database/fire.js";

async function fetchall(){
    const data = await fetchalls(db,rdb);

    return data;
}
function src(alle,allintb,value){
    for(const el of allintb){
        el.style.display='';
    }
    let p=0;
    alle.forEach(element=>{
        const id = String(element.value);
        let i =0;
        for(let j=0;j<id.length;j++){
            let count=0;

            for(let k=0;k<value.length;k++){
                if(id[j+k]!=value[k]){
                    break;
                }
                count++;
                
            }
            if(count==value.length){
                i++;
            }

        }
        if(i==0){
            allintb[p].style.display='none';
        }
        p++;
    });
}

async function main() {
    const alldata =await fetchall();
    const data = alldata['rawdata'];
    for(const ward of data['ward']){
        const card = document.createElement('div');
        card.classList.add('card');
        card.id = ward['id'];
        card.innerHTML = `
        <div class="imgbox">
                <svg class="save" viewBox="0 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns" fill="#ffffff" stroke="#ffffff"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>save-floppy</title> <desc>Created with Sketch Beta.</desc> <defs> </defs> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"> <g id="Icon-Set-Filled" sketch:type="MSLayerGroup" transform="translate(-154.000000, -517.000000)" fill="#342d9a"> <path d="M172,522 C172,521.447 172.448,521 173,521 C173.552,521 174,521.447 174,522 L174,526 C174,526.553 173.552,527 173,527 C172.448,527 172,526.553 172,526 L172,522 L172,522 Z M163,529 L177,529 C177.552,529 178,528.553 178,528 L178,517 L162,517 L162,528 C162,528.553 162.448,529 163,529 L163,529 Z M182,517 L180,517 L180,529 C180,530.104 179.104,531 178,531 L162,531 C160.896,531 160,530.104 160,529 L160,517 L158,517 C155.791,517 154,518.791 154,521 L154,545 C154,547.209 155.791,549 158,549 L182,549 C184.209,549 186,547.209 186,545 L186,521 C186,518.791 184.209,517 182,517 L182,517 Z" id="save-floppy" sketch:type="MSShapeGroup"> </path> </g> </g> </g></svg>
            </div>
        
            <input type="text" value="${ward['ward']}">
            <button class="delbtn" title="ลบ" style="border:none;background:#8a1d1d;color:#fff;border-radius:50%;width:2rem;height:2rem;min-width:2rem;cursor:pointer;font-size:1rem;margin:0 .3rem;">✕</button>`;
        card.querySelector('.save').addEventListener('click',async e=>{
            const name = card.querySelector('input').value;
            const id = card.id;
            
            if(!name.trim()){ alert('กรุณาใส่ชื่อวอร์ด'); return; }
            try{
                await upward(db,name.trim(),id);
                alert('บันทึกแล้ว');
            }catch(err){
                alert('บันทึกไม่สำเร็จ: '+err.message);
            }
        });
        card.querySelector('.delbtn').addEventListener('click',async ()=>{
            if(!confirm(`ลบวอร์ด "${ward['ward']}" ?`)) return;
            const error = await delward(db,card.id);
            if(error){ alert('ลบไม่ได้: '+error); return; }
            card.remove();
        });
        document.querySelector('.cardbox').prepend(card);
    }
    document.querySelector('.srcinp').addEventListener('input',e=>{
        src([...document.querySelectorAll('.card input')],[...document.querySelectorAll('.cardbox .card')],e.target.value);
    });
    document.querySelector('.add').addEventListener('click',e=>{
        const popup = document.createElement('div');
        popup.classList.add('popup');
        popup.addEventListener('click',e=>{
            if(e.target.classList[0]=='popup'){
                popup.remove();
            }
        })
        popup.innerHTML=`<div class="popcont">
            <div class="popinner">
                <h1 style="margin: 0px auto;text-align: center;">เพิ่มวอร์ด</h1>
                <input type="text" class="inp" placeholder="ใส่ชื่อวอร์ด">
                <button class="sub" style="margin: 1rem 0;">เพิ่ม</button>
            </div>

        </div>`;
        popup.querySelector('.sub').addEventListener('click',async e=>{
            const name = popup.querySelector('input').value.trim();
            if(!name){ alert('กรุณาใส่ชื่อวอร์ด'); return; }
            await addward(db,name);
            window.location.reload();
        });
        document.querySelector('body').append(popup);
    });
    
}
main();