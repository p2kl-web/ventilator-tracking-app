
import { db,rdb,upbrand,addbrand,upmodel,addmodel, fetchbrand, delbrand, delmodel } from "../../../database/fire.js";
const allearray = [];
async function fetchall(){
    const data = await fetchbrand(db);

    return data;
}

async function main() {
    const data = await fetchall();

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
                <h1 style="margin: 0px auto;text-align: center;">เพิ่มแบรนด์</h1>
                <input type="text" class="inp" placeholder="ใส่ชื่อแบรนด์">
                <button class="sub" style="margin: 1rem 0;">เพิ่ม</button>
            </div>

        </div>`;
        popup.querySelector('.sub').addEventListener('click',async e=>{
            const name = popup.querySelector('input').value;
            await addbrand(db,name);
            window.location.reload();
        });
        document.querySelector('body').append(popup);
    });


    for(const brand of data){
        let thelast = allearray.length;
        allearray[thelast]={};

        const card = document.createElement('div');
        card.classList.add('card');
        card.classList.add('big');

        card.id =brand['id'];
        card.innerHTML = ` <div class="imgbox">
                    <svg class="save" viewBox="0 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns" fill="#ffffff" stroke="#ffffff"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>save-floppy</title> <desc>Created with Sketch Beta.</desc> <defs> </defs> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"> <g id="Icon-Set-Filled" sketch:type="MSLayerGroup" transform="translate(-154.000000, -517.000000)" fill="#342d9a"> <path d="M172,522 C172,521.447 172.448,521 173,521 C173.552,521 174,521.447 174,522 L174,526 C174,526.553 173.552,527 173,527 C172.448,527 172,526.553 172,526 L172,522 L172,522 Z M163,529 L177,529 C177.552,529 178,528.553 178,528 L178,517 L162,517 L162,528 C162,528.553 162.448,529 163,529 L163,529 Z M182,517 L180,517 L180,529 C180,530.104 179.104,531 178,531 L162,531 C160.896,531 160,530.104 160,529 L160,517 L158,517 C155.791,517 154,518.791 154,521 L154,545 C154,547.209 155.791,549 158,549 L182,549 C184.209,549 186,547.209 186,545 L186,521 C186,518.791 184.209,517 182,517 L182,517 Z" id="save-floppy" sketch:type="MSShapeGroup"> </path> </g> </g> </g></svg>
                </div>
            
                <input type="text" value="${brand['name']}">
                <button class="delbtn" title="ลบ" style="border:none;background:#8a1d1d;color:#fff;border-radius:50%;width:2rem;height:2rem;min-width:2rem;cursor:pointer;font-size:1rem;margin:0 .3rem;">✕</button>
                <div class="imgbox">
                    <svg class="droptri" style="height:1.5rem; transform:rotate(180deg);"viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g id="Shape / Triangle"> <path id="Vector" d="M4.37891 15.1999C3.46947 16.775 3.01489 17.5634 3.08281 18.2097C3.14206 18.7734 3.43792 19.2851 3.89648 19.6182C4.42204 20.0001 5.3309 20.0001 7.14853 20.0001H16.8515C18.6691 20.0001 19.5778 20.0001 20.1034 19.6182C20.5619 19.2851 20.8579 18.7734 20.9172 18.2097C20.9851 17.5634 20.5307 16.775 19.6212 15.1999L14.7715 6.79986C13.8621 5.22468 13.4071 4.43722 12.8135 4.17291C12.2957 3.94236 11.704 3.94236 11.1862 4.17291C10.5928 4.43711 10.1381 5.22458 9.22946 6.79845L4.37891 15.1999Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g> </g></svg>

                </div>`;
        allearray[thelast]['bigcard']=card;
        allearray[thelast]['smallcard']=[];

        document.querySelector('.cardbox').append(card);
        const dropbox = document.createElement('div');
        dropbox.classList.add('dropbox');
        dropbox.style.display = 'none';
        allearray[thelast]['drop']=dropbox;

        card.querySelector('.save').addEventListener('click',async e=>{
            const newname = card.querySelector('input').value;
            const id = card.id;
            try {
                await upbrand(db,newname,id);
                alert('updated!');

            } catch {
                alert('error');
            }
        });
        card.querySelector('.delbtn').addEventListener('click',async ()=>{
            if(!confirm(`ลบยี่ห้อ "${brand['name']}" และรุ่นทั้งหมด ?`)) return;
            const error = await delbrand(db,card.id);
            if(error){ alert('ลบไม่ได้: '+error); return; }
            window.location.reload();
        });
        card.querySelector(".droptri").addEventListener('click',e=>{
            if(allearray[thelast]['drop'].style.display==''){
                card.querySelector(".droptri").style.transform='rotate(180deg)';
                allearray[thelast]['drop'].style.display='none';
            }else{
                card.querySelector(".droptri").style.transform='';
                allearray[thelast]['drop'].style.display='';
            }
        });

        document.querySelector('.cardbox').append(dropbox);

        const add =document.createElement('div');
        add.classList.add('add');
        add.classList.add('card');
        add.innerHTML = '<h1>Add model</h1>';
        dropbox.append(add);
        add.addEventListener('click',async e=>{
            const popup = document.createElement('div');
            popup.classList.add('popup');
            popup.addEventListener('click',e=>{
                if(e.target.classList[0]=='popup'){
                    popup.remove();
                }
            })
            popup.innerHTML=`<div class="popcont">
                <div class="popinner">
                    <h1 style="margin: 0px auto;text-align: center;">เพิ่มรุ่นในแบรนด์ ${brand['name']}</h1>
                    <input type="text" class="inp" placeholder="ใส่ชื่อรุ่น">
                    <button class="sub" style="margin: 1rem 0;">เพิ่ม</button>
                </div>

            </div>`;
            popup.querySelector('.sub').addEventListener('click',async e=>{
                const name = popup.querySelector('input').value;
                const id = card.id;
                await addmodel(db,id,name);
                window.location.reload();
            });
                document.querySelector('body').append(popup);
            });

        for(const model of brand['model']){
            const small = document.createElement('div');
            small.classList.add('card');
            small.classList.add('small');
            small.innerHTML = `<div class="imgbox">
                        <svg class="save" viewBox="0 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns" fill="#ffffff" stroke="#ffffff"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>save-floppy</title> <desc>Created with Sketch Beta.</desc> <defs> </defs> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"> <g id="Icon-Set-Filled" sketch:type="MSLayerGroup" transform="translate(-154.000000, -517.000000)" fill="#fff"> <path d="M172,522 C172,521.447 172.448,521 173,521 C173.552,521 174,521.447 174,522 L174,526 C174,526.553 173.552,527 173,527 C172.448,527 172,526.553 172,526 L172,522 L172,522 Z M163,529 L177,529 C177.552,529 178,528.553 178,528 L178,517 L162,517 L162,528 C162,528.553 162.448,529 163,529 L163,529 Z M182,517 L180,517 L180,529 C180,530.104 179.104,531 178,531 L162,531 C160.896,531 160,530.104 160,529 L160,517 L158,517 C155.791,517 154,518.791 154,521 L154,545 C154,547.209 155.791,549 158,549 L182,549 C184.209,549 186,547.209 186,545 L186,521 C186,518.791 184.209,517 182,517 L182,517 Z" id="save-floppy" sketch:type="MSShapeGroup"> </path> </g> </g> </g></svg>
                </div>
            
                <input type="text" value="${model}">
                <button class="delbtn" title="ลบ" style="border:none;background:#8a1d1d;color:#fff;border-radius:50%;width:2rem;height:2rem;min-width:2rem;cursor:pointer;font-size:1rem;margin:0 .3rem;">✕</button>
                `;

            dropbox.append(small);
            allearray[thelast]['smallcard'][allearray[thelast]['smallcard'].length]=small;
            small.querySelector('.delbtn').addEventListener('click',async ()=>{
                const index = allearray[thelast]['smallcard'].indexOf(small);
                if(!confirm(`ลบรุ่น "${model}" ?`)) return;
                const error = await delmodel(db,card.id,index);
                if(error){ alert('ลบไม่ได้: '+error); return; }
                window.location.reload();
            });
            small.querySelector('.save').addEventListener('click',async e=>{
                const newname = small.querySelector('input').value;
                const id = allearray[thelast]['smallcard'].indexOf(small);
                const brand = card.id;
                try{
                    
                    await upmodel(db,id,brand,newname);
                    alert('Updated!');

                }catch{
                    alert('cannotup!!!');
                }
            });
        }
        
    }

    // search brands and their models (same behaviour as the ward/user pages)
    const srcinp = document.querySelector('.srcinp');
    if(srcinp){
        srcinp.addEventListener('input',e=>{
            const value = e.target.value.trim().toLowerCase();
            for(const item of allearray){
                const names = [item['bigcard'].querySelector('input').value,
                    ...item['smallcard'].map(s=>s.querySelector('input').value)];
                const match = !value || names.some(n=>n.toLowerCase().includes(value));
                item['bigcard'].style.display = match ? '' : 'none';
                if(!match) item['drop'].style.display='none';
            }
        });
    }
}
main();