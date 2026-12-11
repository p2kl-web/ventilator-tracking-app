import { fetchalls,db,rdb,upuser,deluser,adduser } from "../../../database/fire.js";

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
        const id = String(element.innerHTML);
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
    for(const user of data['user']){
        const card = document.createElement('div');
        card.classList.add('card');
        card.id = user['id'];
        let theward;
        for(const ward of data['ward']){
            if(ward['id']==user['ward']._key.path.segments[6]){
                theward=ward['ward'];
            }
        }
        card.innerHTML = `
        <div class="imgbox">
                                <svg style="width: 80%; height: 80%;" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="#0000FF"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M0 0h48v48H0z" fill="none"></path> <g id="Shopicon"> <path d="M33.843,26.914L24,36l-9.843-9.086C8.674,30.421,5,36.749,5,44h38C43,36.749,39.326,30.421,33.843,26.914z"></path> <path d="M24,28c3.55,0,6.729-1.55,8.926-4C34.831,21.876,36,19.078,36,16c0-6.627-5.373-12-12-12S12,9.373,12,16 c0,3.078,1.169,5.876,3.074,8C17.271,26.45,20.45,28,24,28z"></path> </g> </g></svg>

            </div>
        
            <div class="namebox">
                <h1 class="name">${user['username']}</h1>
                <h1 class="ward">ward : ${theward}</้>
            </div>`;
        card.addEventListener('click',async e=>{
            const popup = document.createElement('div');
            popup.classList.add('popup');
            popup.addEventListener('click',e=>{
                if(e.target.classList[0]=='popup'){
                    popup.remove();
                }
            })
            popup.innerHTML=`<div class="popcont">
            <div class="popinner">
                <h1 style="margin: 0px auto;text-align: center;">Edit User</h1>
                <div class="nameinp" style="width: 100%;height: 100%;"><input type="text" class="inp" value="${user['username']}" placeholder="Uername"></div>
                <div class="passinp" style="width: 100%;height: 100%;"><input type="text" class="inp" value="${user['password']}" placeholder="Password"></div>
                <div class="wardinp dropdownbox"></div>
                
                <div style="display: grid;grid-template-columns: 1fr 1fr;gap: 10px;">
                    <button class="sub">Edit</button>
                    <button class="del">Delete</button>
                </div>
                

            </div>

        </div>`;
            document.querySelector('body').append(popup);
            const select = popup.querySelector('.dropdownbox');
            select.style.width='90%';

            const selectshow = document.createElement('div');
            selectshow.classList.add('dropshow');
            selectshow.innerHTML=`<div><div>${theward}</div></div><svg style="width:20px;height:20px;" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g id="Shape / Triangle"> <path id="Vector" d="M4.37891 15.1999C3.46947 16.775 3.01489 17.5634 3.08281 18.2097C3.14206 18.7734 3.43792 19.2851 3.89648 19.6182C4.42204 20.0001 5.3309 20.0001 7.14853 20.0001H16.8515C18.6691 20.0001 19.5778 20.0001 20.1034 19.6182C20.5619 19.2851 20.8579 18.7734 20.9172 18.2097C20.9851 17.5634 20.5307 16.775 19.6212 15.1999L14.7715 6.79986C13.8621 5.22468 13.4071 4.43722 12.8135 4.17291C12.2957 3.94236 11.704 3.94236 11.1862 4.17291C10.5928 4.43711 10.1381 5.22458 9.22946 6.79845L4.37891 15.1999Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g> </g></svg>`;
            select.append(selectshow);
    
            const selectlist = document.createElement('div');
            selectlist.classList.add('droplistbox');
            selectlist.classList.add('scrollable');
            select.append(selectlist);
            selectlist.addEventListener('click',e=>{
                let target = e.target;
                if(target.classList[0] == undefined){
                    target = target.parentNode;
                }
                selectshow.querySelector('div').innerHTML = target.innerHTML;
                
            });
            let allward = data['ward'];
            allward.forEach(element => {
                const div = document.createElement('button');
                div.classList.add('droplist');
                div.innerHTML=`<div>${element['ward']}</div>`;
                selectlist.append(div);
            });
            popup.querySelector('.sub').addEventListener('click',async e=>{
                const send={name:popup.querySelector('.nameinp .inp').value,ward:'',pass:popup.querySelector('.passinp .inp').value,id:card.id}
                for(const ward of data['ward']){
                    if(ward['ward']==selectshow.querySelector('div').querySelector('div').innerHTML){
                        send['ward']=ward['id'];
                    }
                }
                const {name,pass,ward,id}=send;
                await upuser(db,name,id,pass,ward);
                
                window.location.reload();
            });
            popup.querySelector('.del').addEventListener('click',async e=>{
                
                await deluser(db,card.id);
               
                window.location.reload();
            });

        });
        document.querySelector('.cardbox').prepend(card);
        
    }
    document.querySelector('.srcinp').addEventListener('input',e=>{
        src([...document.querySelectorAll('.card .name')],[...document.querySelectorAll('.cardbox .card')],e.target.value);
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
            <h1 style="margin: 0px auto;text-align: center;">Add User</h1>
            <div class="nameinp" style="width: 100%;height: 100%;"><input type="text" class="inp" value="" placeholder="Username"></div>
            <div class="passinp" style="width: 100%;height: 100%;"><input type="text" class="inp" value="" placeholder="password"></div>
            <div class="wardinp dropdownbox"></div>
            <button class="sub">Add</button>
            

        </div>

    </div>`;
        document.querySelector('body').append(popup);
        const select = popup.querySelector('.dropdownbox');
        select.style.width='90%';

        const selectshow = document.createElement('div');
        selectshow.classList.add('dropshow');
        selectshow.innerHTML=`<div><div>${data['ward'][0]['ward']}</div></div><svg style="width:20px;height:20px;" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g id="Shape / Triangle"> <path id="Vector" d="M4.37891 15.1999C3.46947 16.775 3.01489 17.5634 3.08281 18.2097C3.14206 18.7734 3.43792 19.2851 3.89648 19.6182C4.42204 20.0001 5.3309 20.0001 7.14853 20.0001H16.8515C18.6691 20.0001 19.5778 20.0001 20.1034 19.6182C20.5619 19.2851 20.8579 18.7734 20.9172 18.2097C20.9851 17.5634 20.5307 16.775 19.6212 15.1999L14.7715 6.79986C13.8621 5.22468 13.4071 4.43722 12.8135 4.17291C12.2957 3.94236 11.704 3.94236 11.1862 4.17291C10.5928 4.43711 10.1381 5.22458 9.22946 6.79845L4.37891 15.1999Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g> </g></svg>`;
        select.append(selectshow);

        const selectlist = document.createElement('div');
        selectlist.classList.add('droplistbox');
        selectlist.classList.add('scrollable');
        select.append(selectlist);
        selectlist.addEventListener('click',e=>{
            let target = e.target;
            if(target.classList[0] == undefined){
                target = target.parentNode;
            }
            selectshow.querySelector('div').innerHTML = target.innerHTML;
            
        });
        let allward = data['ward'];
        allward.forEach(element => {
            const div = document.createElement('button');
            div.classList.add('droplist');
            div.innerHTML=`<div>${element['ward']}</div>`;
            selectlist.append(div);
        });
        popup.querySelector('.sub').addEventListener('click',async e=>{
            const send={name:popup.querySelector('.nameinp .inp').value,ward:'',pass:popup.querySelector('.passinp .inp').value}
                for(const ward of data['ward']){
                    if(ward['ward']==selectshow.querySelector('div').querySelector('div').innerHTML){
                        send['ward']=ward['id'];
                    }
                }
            const {name,pass,ward}=send;
            await adduser(db,name,pass,ward);
            
            window.location.reload();
        });
        

    });
    
}
main();