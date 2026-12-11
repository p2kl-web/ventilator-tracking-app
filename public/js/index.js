import {getmachine,getward,getbed,db,rdb,uses,unuse,updatelay} from '../database/fire.js';
import { ref, onValue } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

// Real-time: when the admin (or another device) changes a ventilator, offer to reload
let lastLocalWrite = 0;
function watchMachines(){
    let first = true;
    onValue(ref(rdb,'machine'), () => {
        if (first) { first = false; return; }
        if (Date.now() - lastLocalWrite < 4000) return; // our own use/unuse
        if (document.querySelector('.livebanner')) return;
        const b = document.createElement('button');
        b.className = 'livebanner';
        b.textContent = 'ข้อมูลเครื่องช่วยหายใจมีการเปลี่ยนแปลง — คลิกเพื่อโหลดใหม่';
        b.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:9999;padding:.6rem 1.2rem;border:none;border-radius:2rem;background:#c26320;color:#fff;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)';
        b.onclick = () => window.location.reload();
        document.body.append(b);
    });
}
let innerBefore =document.querySelector('.cont').innerHTML;
let bed;
const stock = document.createElement('div');
let removedbed = [];
let ward;
let machine;
let allbedinlay;
let bedsel;
let scrollst=['',''];
const stackdrager = (e)=>{
    const bedinstock = [...stock.querySelectorAll('.bed')];
    let stack;
    for(let i=0;i<bedinstock.length;i++){
        let bed = bedinstock[i];
        if(bed==e.target){
            stack=i;
        }
    }
    const mousestart = [e.clientX,e.clientY];

    for(let i=0;i<bedinstock.length;i++){
        let bed = bedinstock[i].getBoundingClientRect();
        let left,right,top,bottom;
        left=bed.left;
        right=bed.right;
        top=bed.top;
        bottom=bed.bottom;
        if(mousestart[0]>left&&mousestart[0]<right&&mousestart[1]>top&&mousestart[1]<bottom){
            if(i+1!=bedinstock.length){
                stock.insertBefore(e.target,bedinstock[i]);
                if(stack+1!=bedinstock.length){
                    stock.insertBefore(bedinstock[i],bedinstock[stack+1]);
                }
                else{
                    stock.append(bedinstock[i]);
                }
            }
            else{
                stock.append(bedinstock[stack]);
                if(stack+1!=bedinstock.length){
                    stock.insertBefore(bedinstock[i],bedinstock[stack+1]);
                }
                else{
                    stock.append(bedinstock[i]);
                }
            }
            checkstock=0;
            return 0;
        }
    
    }
}
let checkstock=0;
stock.addEventListener('dragover',(e)=>{
    e.preventDefault();
    const dragable = document.querySelector('.dragging');

    if(checkstock==0){
        dragable.addEventListener('dragend',stackdrager);
    }
    checkstock++;
    
})
stock.classList.add('stock');
imain();
let pos,offset;
let maxscale = 2;
let minscale=0.02;
let scale=1;
////------------------------------------------------------style func-------------------------------------------------------------------------///

function slide(e){
    const percent = ((e.target.value-e.target.min)/(e.target.max-e.target.min))*100;
    e.target.style.background =`linear-gradient(to right,rgb(194, 99, 32) ${percent}%,rgb(84, 84, 84) ${percent}%)`;
}


////------------------------------------------------------Useable func-------------------------------------------------------------------------///
function srcf(inp,target){
    for(let i=0;i<target.length;i++){
        let pass;
        const d = target[i].innerHTML;
        for(let j=0;j<d.length;j++){
            let count=0;
            for(let k=0;k<inp.length;k++){
                if(d[j+k]==inp[k]){
                    count++;
                }
            }
            if(count==inp.length){
                pass=1;
                break;
            }
        }
        if(pass==1){
            target[i].style.display='block';
        }else{
            target[i].style.display='none';
        }
    }
}

function num16(re){
    var sum=re;
    var stuc = [0,0];
    var i=0;
    while(sum/16>0){
        let e = sum%16;
        sum = Math.floor(sum/16);
        stuc[i]=e;
        i++;
        
    }
    
    for(let i=0;i<stuc.length;i++){
        if(stuc[i]>=10){
            stuc[i]=String.fromCharCode('A'.charCodeAt(0)+(stuc[i]%10));
        }
    }
    sum='';
    for(let i=stuc.length-1;i>=0;i--){
        sum+=stuc[i];
    }
    return sum;
}

function sort10(re){
    for(let i=0;i<re.length;i++){
        for(let j=i;j<re.length;j++){
            if(re[j][9]<re[i][9]){
                let y=re[i];
                re[i]=re[j];
                re[j]=y;
            }
        }
    }
    return re;
}

function colorappend(head,inp,box,func){
    var red,green,blue;
    var s='',d=0;
    for(let i=4;i<inp.length;i++){
        if(inp[i]!=','&&inp[i]!=')'){
            s+=inp[i]; 
        }
        else{
            if(d==0){
                red = parseInt(s);
            }
            else if(d==1){
                green = parseInt(s);
            }
            else if(d==2){
                blue = parseInt(s);
            }
            s='';
            d+=1;
            i+=1;
        }
    }


    const inpbox = document.createElement('div');
    inpbox.classList.add('inpbox');

    const header = document.createElement('div');
    header.innerHTML=head+' :';
    header.style.fontSize = '17pt';
    header.style.fontWeight='600';
    header.style.color = 'white';
    inpbox.append(header);

    const input = document.createElement('input');
    input.type ='color';
    if(inp[0]!='#'){
        input.value='#'+num16(red)+num16(green)+num16(blue);
    }
    else{
        input.value=inp;

    }
    inpbox.append(input);
    input.addEventListener('input',func)

    box.append(inpbox);
}



function inpboxapppend(head,inp,min,max,unit,box,func,func1){
    const inpbox = document.createElement('div');
    inpbox.classList.add('inpbox');

    const range=document.createElement('input');
    range.type='range';
    range.classList.add('rangebox');
    range.addEventListener('input',slide);
    range.addEventListener('input',func);
    range.max = max;
    range.min = min;
    range.value = inp;
    range.style.width = '100%';
    range.style.background =`linear-gradient(to right,rgb(194, 99, 32) ${((inp-min)/(max-min))*100}%,rgb(84, 84, 84) ${((inp-min)/(max-min))*100}%)`;
    
    const header = document.createElement('div');
    header.innerHTML=head+' :';
    header.style.fontSize = '17pt';
    header.style.fontWeight='600';
    header.style.color = 'white';
    inpbox.append(header);

    const input = document.createElement('input');
    input.type = 'number';
    input.max = max;
    input.min = min;
    input.value=range.value;
    input.classList.add("einp");
    input.addEventListener('change',func1);
    inpbox.append(input);

    const unitout = document.createElement('div');
    unitout.innerHTML=unit;
    unitout.style.fontSize = '17pt';
    unitout.style.fontWeight='600';
    unitout.style.color = 'white';
    inpbox.append(unitout);

    box.append(inpbox);
    box.append(range);
    


}


function delpx(data){
    var str = '';
    var result= data;
    for(let i = 0;i<data.length;i++){
        if(data[i]!='p'){
            str+=data[i];
        }else{
            result=parseFloat(str);
            return result;
        }
    }
    return result;
}


////----------------------------------------------------fetch Data--------------------------------------------------------------------///////


async function fetchall(ward){
    const wardpath = [ward._key.path.segments[5],ward._key.path.segments[6]];
    const beds = await  getbed(db,wardpath);
    const warddata = await getward(db,wardpath);
    const mac = await getmachine(db,rdb,wardpath)
    const data = {
        beds:beds,
        mac:mac,
        ward:warddata
    };
    return data;
}






///=------------------------------------------------Create Main Element------------------------------------------------------=//////////


/**
 * 
 * @returns The Mac Table
 * 
 */
async function createKinfo (layout,mac){
    for(let i=0;i<mac.length;i++){
        const box = document.createElement('div');
        box.classList.add('Hbox');
        box.classList.add('Mac');
        box.style.width='100%';
        box.id=mac[i][0];
        if(mac[i][6]!='-'){
            [...document.querySelector('.realmainlayout').querySelectorAll('.bed')].forEach(bed=>{
                if(bed.querySelector('.bedinner').id==mac[i][6]){
                    bed.classList.add('useing');
                }
            });
        }

        const model = document.createElement('div');
        model.classList.add('model');
        model.style.padding="10px";
        model.innerHTML=mac[i][2]+" "+mac[i][3];
        box.append(model);

        const stat = document.createElement('div');
        stat.classList.add('status');
        stat.style.padding="10px";
        stat.innerHTML=mac[i][5];
        box.append(stat);

        layout.append(box);

    }
    
}

function addalleMac(macdata,mac,allbed){
    function macheck(e){
        if(document.querySelector('.usebtn')!=null){
            document.querySelector('.usebtn').remove();
        }
        if(document.querySelector('.usedbtn')!=null){
            document.querySelector('.usedbtn').remove();
        }
        function macover(e){
            const del = document.createElement('button');
            del.classList.add('btn');
            del.classList.add('usedbtn');
            del.style.backgroundColor='red';
            del.innerHTML='finished using';
            del.id=e.target.parentNode.id;
            del.addEventListener('click',use);
            document.querySelector('.maininfo').append(del);
            let mackid;
            let mackname;
            mac.forEach(m=>{
                m.style.border=''; 
            });
            [...document.querySelector('.realmainlayout').querySelectorAll('.bed')].forEach(bed=>{
                bed.style.border='';
                bed.style.zIndex='';

                bed.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content', `''`);
            });
            e.target.parentNode.style.border='1px solid black';
            let macid= e.target.parentNode.id;
            let bedid;
            macdata.forEach(m=>{
                if(m[0]==macid){
                    mackname=m[2]+'-'+m[3];
                    mackid=m[1];
                    bedid=m[6];
                    return 0;
                }
            });
            allbed.forEach(bed => {
                bed.style.border='';
                bed.style.zIndex='';

            });
            allbed.forEach(bed => {
                if(bedid==bed.querySelector('.bedinner').id){
                    bedsel=bed;
                    bed.style.zIndex='1';
                    bed.scrollIntoView({ behavior: 'smooth', block: 'center',inline: 'center'  });
                    scrollst = [document.querySelector('.real-layout').scrollLeft,document.querySelector('.real-layout').scrollTop];
                    bed.style.border='6px solid black';
                    bed.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content', `'${mackname}\\A ${mackid}'`);

                    return 0;
                }
                
            });
        }
        function macleave(e){
            let macid= e.target.parentNode.id;
            let bedid;
            e.target.parentNode.style.border='';
            macdata.forEach(m=>{
                if(m[0]==macid){
                    bedid=m[6];
                    return 0;
                }
            });
            allbed.forEach(bed => {
                if(bedid==bed.querySelector('.bedinner').id){
                    document.querySelector('.realmainlayout').scrollIntoView({ behavior: 'smooth', block: 'center',inline: 'center'});
                    scrollst = [document.querySelector('.real-layout').scrollLeft,document.querySelector('.real-layout').scrollTop];
                    bed.style.zIndex='';
                    bed.style.border='';
                    bed.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content', `''`);
                    return 0;
                }
                
            });
        }

        if(e.target.parentNode.style.border!=''){
            macleave(e);
            bedsel='';

        }else{
            macover(e);
        }

        
        
        
    }
    
    for(let i=0;i<macdata.length;i++){
        if(macdata[i][6]!='-'){
            mac[i].addEventListener('click',macheck);
        }
    }
}

function macheck(e){
    if(e.target.classList[0]=='textname'){
        return 0;
    }
    if(document.querySelector('.usebtn')!=null){
        document.querySelector('.usebtn').remove();
    }
    if(document.querySelector('.usedbtn')!=null){
        document.querySelector('.usedbtn').remove();
    }
    let bedmac;
    let i;
    let macdata=machine;
    let mac = [...document.querySelectorAll('.Mac')];
    console.log(e.target);
    if(e.target.classList[0]=='bed'){
        for(i=0;i<macdata.length;i++){
            if(macdata[i][6]==e.target.querySelector('.bedinner').id){
                bedmac=mac[i];
                break;
            }
        }
        function macover(e){
            bedsel=e.target;
            const del = document.createElement('button');
            del.classList.add('btn');
            del.classList.add('usedbtn');
            del.style.backgroundColor='red';
            del.innerHTML='finished using';
            del.id = mac[i].id;
            document.querySelector('.maininfo').append(del);
            del.addEventListener('click',use);
            mac.forEach(m=>{
                m.style.border=''; 
                
            });
            [...document.querySelector('.realmainlayout').querySelectorAll('.bed')].forEach(bed=>{
                bed.style.border='';
                bed.style.zIndex='';
                bed.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content', `''`);
    
            });
            
            e.target.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content', `'${macdata[i][2]+"-"+macdata[i][3]}\\A ${macdata[i][1]}'`);
            e.target.style.zIndex='1';
            bedmac.style.border='1px solid black';
            e.target.style.border='6px solid black';
            bedmac.scrollIntoView({ behavior: 'smooth', block: 'center',inline: 'center'  });
            e.target.scrollIntoView({ behavior: 'smooth', block: 'center',inline: 'center'});
            scrollst = [document.querySelector('.real-layout').scrollLeft,document.querySelector('.real-layout').scrollTop];
    
            return 0;
            
        }
        if(e.target.style.border==''){

            macover(e);
            return 0;
        }
        
    }
    else{
        console.log(bedsel);

        for(i=0;i<macdata.length;i++){
            if(macdata[i][6]==bedsel.querySelector('.bedinner').id){
                bedmac=mac[i];
                break;
            }
        }
        function macleave(e){
            bedsel.style.zIndex='';
            bedsel.style.border='';
            bedmac.style.border='';
            bedsel.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content', `''`);
            document.querySelector('.realmainlayout').scrollIntoView({ behavior: 'smooth', block: 'center',inline: 'center'});
            scrollst = [document.querySelector('.real-layout').scrollLeft,document.querySelector('.real-layout').scrollTop];

    
        }
        
        if(bedsel.style.border!=''){
            macleave(e);
            return 0;
        }
        bedsel='';

        
    }
    

    
   
    
    
    
    
}
function addalleuse(macdata,mac,useing,c){
    
    if(c){
        useing.forEach(bed => {
            bed.addEventListener('click',macheck);
            bed.querySelector('.bedinner').style.border ="10px solid red";
        });
    }else{
        useing.forEach(bed => {
            bed.removeEventListener('click',macheck);
            bed.querySelector('.bedinner').style.border ="";

        });
    }
    
}

function nouse(e){
    const popup = document.createElement('div');
    popup.classList.add('popup');

    const contbox = document.createElement('div');
    contbox.classList.add('popupbox');
    contbox.style.padding='10px';
    popup.append(contbox);

    const cont =document.createElement('div');
    cont.classList.add('popupcont');
    cont.style.width='300px';
    cont.style.height='max-content';
    contbox.append(cont);

    const head = document.createElement('div');
    head.classList.add('pop-head');
    head.innerHTML='Use';
    cont.append(head);

    const srcbox = document.createElement('div');
    srcbox.classList.add('srcbox');
    cont.append(srcbox);

    const src = document.createElement('input');
    src.style.width='100%';
    src.style.height='100%';
    src.style.borderRadius='10px';
    src.style.border='none';
    src.style.outline='none';
    src.style.backgroundColor='#dcdcdc';
    src.style.paddingLeft='20px';
    src.addEventListener('input',(e)=>{
        if(e.target.value==''){
            srcsug.style.display='';
            return 0;
        }else{
            srcsug.style.display='block';
        }
        srcf(e.target.value,[...srcsug.querySelectorAll('.sug')]);

    });
    src.addEventListener('keydown',e=>{
        if(e.code=='Enter'){
            subbtn.click();
        }
    });
    srcbox.append(src);

    const srcsug =document.createElement('div');
    srcsug.classList.add('srcsugbox');
    srcsug.classList.add('scrollable');

    machine.forEach(mac=>{
        if(mac[5]=='Available'){
            const sug = document.createElement('div');
            sug.classList.add('sug');
            sug.innerHTML=mac[1];
            srcsug.append(sug);
            sug.addEventListener('click',(e)=>{
                e.target.parentNode.parentNode.querySelector('input').value=e.target.innerHTML;
                srcsug.style.display='';

            });
        }
    });
    srcbox.append(srcsug);
    
    const btnbox =document.createElement('div');
    btnbox.classList.add('twobtnbox');
    cont.append(btnbox);
    
    const subbtn = document.createElement('button');
    subbtn.classList.add('btn');
    subbtn.style.backgroundColor='blue';
    subbtn.style.fontSize='15pt';
    subbtn.style.height='100%';

    subbtn.innerHTML='Submit';
    btnbox.append(subbtn);
    const id = e.target.id;
    subbtn.addEventListener('click',async (e)=>{
        const macid = src.value;
        let kid = -1;
        for(const mac of machine){
            if(mac[1]==src.value){
                kid =mac[0];
                break;
            }

        }
        if(kid!=-1){
            lastLocalWrite = Date.now();
            await uses(rdb,id,kid);
            
        
        }
        
        cancel();
        popup.remove();
    })

    const canbtn = document.createElement('button');
    canbtn.classList.add('btn');
    canbtn.style.backgroundColor='red';
    canbtn.style.fontSize='15pt';
    canbtn.style.height='100%';
    canbtn.innerHTML='Cancel';
    canbtn.addEventListener('click',(e)=>{
        popup.remove();
    })
    btnbox.append(canbtn);
    
    
    document.body.append(popup);
}
function use(e){
    const popup = document.createElement('div');
    popup.classList.add('popup');

    const contbox = document.createElement('div');
    contbox.classList.add('popupbox');
    contbox.style.padding='10px';
    popup.append(contbox);

    const cont =document.createElement('div');
    cont.style.height='max-content';
    contbox.append(cont);

    const head = document.createElement('div');
    head.classList.add('pop-head');
    head.style.fontSize='20pt';
    head.innerHTML=bedsel.querySelector('.bedinner').querySelector('div').innerHTML+' Is it no longer in use?';
    cont.append(head);

    const btnbox =document.createElement('div');
    btnbox.classList.add('twobtnbox');
    cont.append(btnbox);
    
    const subbtn = document.createElement('button');
    subbtn.classList.add('btn');
    subbtn.style.backgroundColor='blue';
    subbtn.style.fontSize='15pt';
    subbtn.style.height='100%';

    subbtn.innerHTML='Submit';
    btnbox.append(subbtn);
    const id = e.target.id;
    subbtn.addEventListener('click',async (e)=>{
        lastLocalWrite = Date.now();
        await unuse(rdb,id);

        cancel();
        popup.remove();
    })

    const canbtn = document.createElement('button');
    canbtn.classList.add('btn');
    canbtn.style.backgroundColor='red';
    canbtn.style.fontSize='15pt';
    canbtn.style.height='100%';
    canbtn.innerHTML='Cancel';
    canbtn.addEventListener('click',(e)=>{
        popup.remove();
    })
    btnbox.append(canbtn);
    
    
    document.body.append(popup);
}

const on = e=>{
    if(e.target.classList[0]=='textname'){
        return;
    }
    const bed = e.target;
    if(document.querySelector('.usedbtn')!=null){
        document.querySelector('.usedbtn').remove();
    }
    if(document.querySelector('.usebtn')!=null){
        document.querySelector('.usebtn').remove();
    }
    if(e.target.style.border!=''){
        e.target.style.border='';
        e.target.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content', `''`);
        document.querySelector('.realmainlayout').scrollIntoView({ behavior: 'smooth', block: 'center',inline: 'center'});
        scrollst = [document.querySelector('.real-layout').scrollLeft,document.querySelector('.real-layout').scrollTop];

        return 0;
    }
    [...document.querySelectorAll(".Mac")].forEach(m=>{
        m.style.border=''; 
    });
    [...document.querySelectorAll(".bed")].forEach(bed=>{
        bed.style.border='';
        bed.style.zIndex='';
        bed.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content', `''`);
    });
    e.target.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content',"'-'");
    e.target.scrollIntoView({ behavior: 'auto', block: 'center',inline: 'center'  });
    scrollst = [document.querySelector('.real-layout').scrollLeft,document.querySelector('.real-layout').scrollTop];
    e.target.style.border='6px solid black';
    const usebtn = document.createElement('button');
    usebtn.classList.add('btn');
    usebtn.classList.add('usebtn');
    usebtn.id=bed.querySelector('.bedinner').id;
    usebtn.innerHTML='Use the ventilator';
    usebtn.style.backgroundColor='blue';
    document.querySelector('.maininfo').append(usebtn);
    usebtn.addEventListener('click',nouse);


}

function adddoblee(beds,c){
    
    if(c){
        beds.forEach(bed => {
            if(bed.classList[1]!='useing'){
                bed.addEventListener('click',on);
            }
            
        });
    }
    else{
        beds.forEach(bed => {
            if(bed.classList[1]!='useing'){
                bed.removeEventListener('click',on);
            }
            
        });
    }
}


///------------------------------------------------Main function-------------------------------------------------==///////////////

/**
 * 
 * @returns Zoom
 * 
 */
function zoomR(e){
    const percent = document.querySelector('#zoom-range').value/100;
    scale = (((maxscale-minscale)*percent)+minscale);
    document.querySelector('#zoom-select').innerHTML=Math.floor(scale*100)+'%';
    document.querySelector('.realmainlayout').style.transform=`scale(${scale})`;
    document.querySelector('.realmainlayout').scrollIntoView({ behavior: 'auto', block: 'center',inline: 'center'});

}



///=------------------------------------------------Editingbed------------------------------------------------------=//////////


function delrol(beds){
    if(beds==''){
        return 0;
    }
    for(let i=0;i<beds.length;i++){
        if(beds[i]=='('){
            let str ='';
            for(let j=i+1;j<beds.length;j++){
                if(beds[j]=='d'){
                    break;
                }
                str+=beds[j];

            }
            return parseInt(str);
        }
    }
}


/**
 * 
 * @returns Update The database
 * 
 */
async function update(event){
    const bedinlay = [...document.querySelector('.realmainlayout').querySelectorAll('.bed')];
    const bedinstock = [...stock.querySelectorAll('.bed')];
    var detail ={
        inlay:[],
        removed:removedbed,
        stock:[]
    };
    function uppos(bed){
        let pos =[];
        pos[1] = delpx(bed.style.top);
        pos[0]=delpx(bed.style.left);
        return pos;
        
    }
    for(let i=0;i<bedinlay.length;i++){
        console.log(delrol(bedinlay[i].querySelector('.bedinner').querySelector('svg').style.transform));

        let array = {Pos:uppos(bedinlay[i]),
            size:delpx(bedinlay[i].style.width),
            fontcolor:bedinlay[i].querySelector('.bedinner').style.color,
            fontsize:delpx(bedinlay[i].querySelector('.bedinner').style.fontSize),
            color:bedinlay[i].querySelector('.bedinner').querySelector('svg').getAttribute('fill'),
            id:bedinlay[i].querySelector('.bedinner').getAttribute('id'),
            name:bedinlay[i].querySelector('.bedinner').querySelector('div').innerHTML,
            rotate:delrol(bedinlay[i].querySelector('.bedinner').querySelector('svg').style.transform)
        };
        detail['inlay'][i]=array;
    }
    for(let i=0;i<bedinstock.length;i++){
        detail['stock'][i]={
            Pos:[0,0],
            size:delpx(bedinstock[i].style.width)*2.5,
            fontcolor:bedinstock[i].querySelector('.bedinner').style.color,
            fontsize:delpx(bedinstock[i].querySelector('.bedinner').style.fontSize)*2.5,
            color:bedinstock[i].querySelector('.bedinner').querySelector('svg').getAttribute('fill'),
            id:bedinstock[i].querySelector('.bedinner').getAttribute('id'),
            name:bedinstock[i].querySelector('.bedinner').querySelector('div').innerHTML,
            rotate:0,
            stack:i
        };
    }
    const mainlay = {width:delpx(document.querySelector('.realmainlayout').style.width),height:delpx(document.querySelector('.realmainlayout').style.height),color:document.querySelector('.realmainlayout').style.backgroundColor};
    const user= JSON.parse(localStorage.getItem('user'));
    const wardref = user.ward;
    await updatelay(db,detail,mainlay,wardref);
    cancel();
}

/**
 * 
 * @returns Cancel bed Edit
 * 
 */
function cancel(event){

    
    document.querySelector('.cont').innerHTML=innerBefore;
    imain();

}






///-------------------------------------------Move Event--------------------------------------------------////
/**
 * 
 * @returns The Mouse Click on the bed
 * 
 */
function move(event){
    if(event.target.classList[0]=='textname'){
        return 0;
    }
    let allbedinlay=[...document.querySelector('.realmainlayout').querySelectorAll('.bed')];
    for(var i=0;i<allbedinlay.length;i++){
        allbedinlay[i].style.border='';
    }
    event.target.style.border='5px solid purple';
    
    
    pos = [event.clientX ,event.clientY];
    let bed = event.target;
    let lay = bed.parentNode;
    let layheight=lay.style.height;
    let str= '';
    for(let i = 0;i<layheight.length;i++){
        if(layheight[i]!='p'){
            str+=layheight[i];
        }else{
            layheight=parseFloat(str);
            str='';
            break;
        }
    }
    let bedheight=bed.style.height;
    for(let i = 0;i<bedheight.length;i++){
        if(bedheight[i]!='p'){
            str+=bedheight[i];
        }else{
            bedheight=parseFloat(str);
            str='';
            break;
        }
    }
    let bedwidth = bed.style.width;
    for(let i = 0;i<bedwidth.length;i++){
        if(bedwidth[i]!='p'){
            str+=bedwidth[i];
        }else{
            bedwidth=parseFloat(str);
            str='';
            break;
        }
    }
    let laywidth=lay.style.width;
    for(let i = 0;i<laywidth.length;i++){
        if(laywidth[i]!='p'){
            str+=laywidth[i];
        }else{
            laywidth=parseFloat(str);
            str='';
            break;
        }
    }
    
        /**
         * 
         * @returns The Mouse move
         * 
         */
        function movetwo(event){
            let newpos = [event.clientX-pos[0] ,event.clientY-pos[1]];
            pos = [event.clientX, event.clientY];
            if(bed.offsetLeft+newpos[0]>-1&&bed.offsetTop+newpos[1]>-1&&bed.offsetTop+newpos[1]+bedheight<layheight+1&&bed.offsetLeft+newpos[0]+bedwidth<laywidth+1){
                bed.style.left = (bed.offsetLeft+newpos[0]/(scale))+'px';
                bed.style.top = (bed.offsetTop+newpos[1]/(scale))+'px';
            }
            else{
                movethreee();
            }

        }

        /**
         * 
         * @returns Mouse up
         * 
         */
        function movethreee(){
            lay.removeEventListener('mousemove',movetwo);
            bed.removeEventListener('mouseup',movethreee);
        }


    
    bed.parentNode.addEventListener('mousemove',movetwo);
    bed.parentNode.addEventListener('mouseup',movethreee);

    
  
}


///////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * 
 * @returns scroll
 * 
 */
function scroll(e){
    const lay = document.querySelector('.real-layout');

    let mousestart=[e.clientX,e.clientY];
    const allbed = [...lay.querySelectorAll('.bed')];
    for(let i =0;i<allbed.length;i++){
        let bed = allbed[i].getBoundingClientRect();
        let left,right,top,bottom;
        left=bed.left;
        right=bed.right;
        top=bed.top;
        bottom=bed.bottom;
        if(mousestart[0]>left&&mousestart[0]<right&&mousestart[1]>top&&mousestart[1]<bottom){
            return 0;   
        }
        
    }
    
    let scroll = [lay.scrollLeft,lay.scrollTop];
    function scrollone(e){
        const mousenew = [e.clientX-mousestart[0],e.clientY-mousestart[1]];
        lay.scrollTo(scroll[0]-mousenew[0],scroll[1]-mousenew[1]);
        mousestart=[e.clientX,e.clientY];
        scroll = [lay.scrollLeft,lay.scrollTop];
        scrollst=scroll;
    }
    function scrolltwo(e){
        lay.removeEventListener('mousemove',scrollone);
        lay.addEventListener('mouseup',scrolltwo);
    }
    lay.addEventListener('mousemove',scrollone);
    lay.addEventListener('mouseup',scrolltwo);
}


/////=------------------------------------------------BED Edit Lay-------------------------------------------------///

/**
 * 
 * @returns bed
 * 
 */


function addBed(beddetail,box,scale){

    const bedname= document.createElement('div');
    bedname.classList.add('bedinner');
    bedname.id = beddetail[0];
    bedname.style.fontSize=parseFloat(beddetail[4])*scale+'pt';
    bedname.style.color=beddetail[5];

    bedname.innerHTML=`<svg fill="${beddetail[6]}" style="width:100%;height:100%;" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 41.5 41.5" xml:space="preserve" stroke="#000000" stroke-width="0.000415" transform="rotate(0)matrix(1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#beb6b6" stroke-width="0.41500000000000004"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M34.5,12.386V1c0-0.552-0.448-1-1-1H8C7.448,0,7,0.448,7,1v11.386c-1.04,0.604-1.75,1.729-1.75,3.031V34.75 c0,1.303,0.71,2.43,1.75,3.031V40.5c0,0.552,0.448,1,1,1h25.5c0.552,0,1-0.448,1-1v-2.719c1.04-0.604,1.75-1.729,1.75-3.031V15.417 C36.25,14.114,35.54,12.988,34.5,12.386z M32.5,2v9.917h-1.357c-0.072,0.748-0.658,1.333-1.379,1.333 c-0.72,0-1.306-0.585-1.377-1.333h-0.789v-4.06c0-0.334-0.08-0.647-0.214-0.931c0.533-0.603,0.747-1.282,0.453-1.575 c-0.297-0.297-0.989-0.076-1.599,0.473c-0.26-0.108-0.545-0.168-0.844-0.168h-9.29c-0.299,0-0.583,0.061-0.843,0.168 c-0.608-0.548-1.301-0.771-1.599-0.472c-0.293,0.293-0.08,0.972,0.453,1.574c-0.133,0.284-0.213,0.597-0.213,0.931v4.06h-0.789 c-0.072,0.748-0.658,1.333-1.378,1.333c-0.721,0-1.306-0.585-1.378-1.333H9V2H32.5z M17.64,11.917 c0.078-1.657,1.434-2.979,3.11-2.979s3.033,1.322,3.109,2.979H17.64z M9,39.5v-1.25h23.5v1.25H9z"></path> </g> </g></svg>`;
    bedname.querySelector('svg').style.transform=`rotate(${beddetail[11]}deg)`;
    const bedrname = document.createElement('div');
    bedrname.innerHTML=beddetail[1];
    bedrname.style.width='100%';
    bedrname.style.textAlign='center';
    bedrname.classList.add('textname');
    bedname.append(bedrname);

    const bed = document.createElement('div');
    bed.classList.add('bed');
    bed.style.width = parseFloat(beddetail[2])*scale+'px';
    bed.style.height = parseFloat(beddetail[2])*scale+'px';
    bed.style.top=beddetail[8]+'px';
    bed.style.left=beddetail[7]+'px';
    bed.style.position=  'absolute';
    bed.append(bedname);
    box.append(bed);
    return bed;

}
function addstock(beddetail,box,scale){
    const bedname= document.createElement('div');
    bedname.classList.add('bedinner');
    
    bedname.id = beddetail[0];
    bedname.style.fontSize=parseFloat(delpx(beddetail[4]))*scale+'pt';
    bedname.style.color='white';
    bedname.innerHTML=`<svg fill="${beddetail[6]}" style="width:100%;height:100%;" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 41.5 41.5" xml:space="preserve" stroke="#000000" stroke-width="0.000415" transform="rotate(0)matrix(1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#beb6b6" stroke-width="0.41500000000000004"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M34.5,12.386V1c0-0.552-0.448-1-1-1H8C7.448,0,7,0.448,7,1v11.386c-1.04,0.604-1.75,1.729-1.75,3.031V34.75 c0,1.303,0.71,2.43,1.75,3.031V40.5c0,0.552,0.448,1,1,1h25.5c0.552,0,1-0.448,1-1v-2.719c1.04-0.604,1.75-1.729,1.75-3.031V15.417 C36.25,14.114,35.54,12.988,34.5,12.386z M32.5,2v9.917h-1.357c-0.072,0.748-0.658,1.333-1.379,1.333 c-0.72,0-1.306-0.585-1.377-1.333h-0.789v-4.06c0-0.334-0.08-0.647-0.214-0.931c0.533-0.603,0.747-1.282,0.453-1.575 c-0.297-0.297-0.989-0.076-1.599,0.473c-0.26-0.108-0.545-0.168-0.844-0.168h-9.29c-0.299,0-0.583,0.061-0.843,0.168 c-0.608-0.548-1.301-0.771-1.599-0.472c-0.293,0.293-0.08,0.972,0.453,1.574c-0.133,0.284-0.213,0.597-0.213,0.931v4.06h-0.789 c-0.072,0.748-0.658,1.333-1.378,1.333c-0.721,0-1.306-0.585-1.378-1.333H9V2H32.5z M17.64,11.917 c0.078-1.657,1.434-2.979,3.11-2.979s3.033,1.322,3.109,2.979H17.64z M9,39.5v-1.25h23.5v1.25H9z"></path> </g> </g></svg>`;
    const bedrname = document.createElement('div');
    bedrname.innerHTML=beddetail[1];
    bedrname.style.width='100%';
    bedrname.style.textAlign='center';    
    bedname.append(bedrname);


    const bed = document.createElement('div');
    bed.classList.add('bed');
    bed.style.width = parseFloat(delpx(beddetail[2]))*scale+'px';
    bed.style.height = parseFloat(delpx(beddetail[2]))*scale+'px';
    bed.style.position='relative';
    bed.style.zIndex='0';
    bed.draggable='true';
    bed.addEventListener('dragstart',(e)=>{
        e.target.classList.add('dragging');
        offset = [e.clientX-e.target.offsetLeft,e.clientY-e.target.offsetTop];
        checkstock=0;
    });
    bed.addEventListener('dragend',(e)=>{
        e.target.classList.remove('dragging');
    });

    bed.append(bedname);
    box.append(bed);
}




async function BedEditLay(e){
    if(e.target.innerHTML="Edit Bedlayout"){
        addalleuse(machine,[...document.querySelectorAll('.Mac')],[...document.querySelector('.realmainlayout').querySelectorAll('.useing')],0);
        adddoblee([...document.querySelector('.realmainlayout').querySelectorAll('.bed')],0);
    }
    [...document.querySelector('.realmainlayout').querySelectorAll(".bed")].forEach(bed=>{
        bed.style.border='';
        bed.style.zIndex='';
        bed.querySelector('.bedinner').querySelector('.textname').style.setProperty('--after-content', `''`);
    });
    
    ///function1
    function reallayedit(e){
        const editlayout = document.querySelector('.edit-layout');

        let mouseclick=[e.clientX,e.clientY];
        const allbed = [...document.querySelector('.real-layout').querySelectorAll('.bed')];
        for(let i =0;i<allbed.length;i++){
            let bed = allbed[i].getBoundingClientRect();
            let left,right,top,bottom;
            left=bed.left;
            right=bed.right;
            top=bed.top;
            bottom=bed.bottom;
            if(mouseclick[0]>left&&mouseclick[0]<right&&mouseclick[1]>top&&mouseclick[1]<bottom){
                return 0;   
            }
        }
        document.querySelector('.realmainlayout').style.border='1px solid purple';

        var allbedinlay=[...document.querySelector('.realmainlayout').querySelectorAll('.bed')];
        for(var i=0;i<allbedinlay.length;i++){
            allbedinlay[i].style.border='';
        }
        const lay = document.querySelector('.realmainlayout');
        editlayout.innerHTML='';

        
        const head = document.createElement('h1');
        head.innerHTML='Layout';
        head.style.color='white';
        head.style.fontSize='38pt';
        editlayout.append(head);

        //color
        var editbox = document.createElement('div');
        editbox.classList.add('inpbox'); 
        colorappend('color',lay.style.backgroundColor,editbox,(e)=>{
            document.querySelector('.realmainlayout').style.backgroundColor = e.target.value ;
        });
        editlayout.append(editbox);

        //width
        editbox = document.createElement('div');
        editbox.classList.add('editbox'); 
        inpboxapppend('width',delpx(lay.style.width),1000,10000,'px',editbox,(e)=>{
            document.querySelector('.realmainlayout').style.width=e.target.value+'px';
            e.target.parentNode.querySelector('.einp').value=e.target.value;
        },(e)=>{
            if(parseFloat(e.target.value)>parseFloat(e.target.max)){
                e.target.value=e.target.max;
            }
            if(parseFloat(e.target.value)<parseFloat(e.target.min)){
                e.target.value=e.target.min;
            }
            document.querySelector('.realmainlayout').style.width=e.target.value+'px';
            e.target.parentNode.parentNode.querySelector('input[type="range"]').value=e.target.value;
            e.target.parentNode.parentNode.querySelector('input[type="range"]').style.background=`linear-gradient(to right,rgb(194, 99, 32) ${((e.target.value-e.target.min)/(e.target.max-e.target.min))*100}%,rgb(84, 84, 84) ${((e.target.value-e.target.min)/(e.target.max-e.target.min))*100}%)`;
        });
        editlayout.append(editbox);

        //height
        editbox = document.createElement('div');
        editbox.classList.add('editbox');
        inpboxapppend('height',delpx(lay.style.height),1000,10000,'px',editbox,(e)=>{
            document.querySelector('.realmainlayout').style.height=e.target.value+'px';
            e.target.parentNode.querySelector('.einp').value=e.target.value;
        },(e)=>{
            if(parseFloat(e.target.value)>parseFloat(e.target.max)){
                    e.target.value=e.target.max;
            }
            if(parseFloat(e.target.value)<parseFloat(e.target.min)){
                e.target.value=e.target.min;
            }
            document.querySelector('.realmainlayout').style.height=e.target.value+'px';

            e.target.parentNode.parentNode.querySelector('input[type="range"]').value=e.target.value;
            e.target.parentNode.parentNode.querySelector('input[type="range"]').style.background=`linear-gradient(to right,rgb(194, 99, 32) ${((e.target.value-e.target.min)/(e.target.max-e.target.min))*100}%,rgb(84, 84, 84) ${((e.target.value-e.target.min)/(e.target.max-e.target.min))*100}%)`;

        });
        editlayout.append(editbox);

    
    }


    ///edit
    function bededit(e){
        if(e.target.classList[0]=='textname'){
            return 0;
        }
        const editlayout = document.querySelector('.edit-layout');
        const bed = e.target;
        for(var i=0;i<allbedinlay.length;i++){
            allbedinlay[i].style.border='';
        }
        document.querySelector('.realmainlayout').style.border='';
        bed.style.border='5px solid purple';

        editlayout.innerHTML='';

        const head = document.createElement('input');
        head.classList.add('einp');
        head.style.width='100%';
        head.style.height='50px';
        head.value=bed.querySelector('.bedinner').querySelector('div').innerHTML;
        head.addEventListener('input',(e)=>{bed.querySelector('.bedinner').querySelector('div').innerHTML=e.target.value});
        head.style.fontSize='38pt';
        head.style.overflow='hidden';
        editlayout.append(head);

        var editbox=document.createElement('div');
        if(e.target.classList[1]!='useing'){
            editbox.classList.add('editbox');
            editbox.style.display='flex';
            editbox.style.justifyContent='center';

            const btn = document.createElement('button');
            btn.classList.add('btn');
            btn.innerHTML='stock';
            btn.addEventListener('click',(e)=>{
                addstock([bed.querySelector('.bedinner').getAttribute('id'),bed.querySelector('.bedinner').querySelector('div').innerHTML,bed.style.width,bed.style.height,bed.querySelector('.bedinner').style.fontSize,bed.querySelector('.bedinner').style.color,bed.querySelector('.bedinner').querySelector('svg').getAttribute('fill')],stock,0.4);
                bed.remove();
                editlayout.innerHTML='';
            })
            editbox.append(btn);
            editlayout.append(editbox);
        }
        

        editbox=document.createElement('div');
        editbox.classList.add('editbox');
        
        colorappend('color',bed.querySelector('.bedinner').querySelector('svg').getAttribute('fill'),editbox,(e)=>{
            bed.querySelector('.bedinner').querySelector('svg').setAttribute('fill',e.target.value);
        })
        editlayout.append(editbox);

        editbox=document.createElement('div');
        editbox.classList.add('editbox');
        inpboxapppend('size',delpx(bed.style.width),50,600,'px',editbox,(e)=>{
            bed.style.width=e.target.value+'px';
            bed.style.height=e.target.value+'px';
            e.target.parentNode.querySelector('.einp').value=e.target.value;

        },(e)=>{
            if(parseFloat(e.target.value)>parseFloat(e.target.max)){
                e.target.value=e.target.max;
            }
            if(parseFloat(e.target.value)<parseFloat(e.target.min)){
                e.target.value=e.target.min;
            }
            bed.style.width=e.target.value+'px';
            bed.style.height=e.target.value+'px';
            
            e.target.parentNode.parentNode.querySelector('input[type="range"]').value=e.target.value;
            e.target.parentNode.parentNode.querySelector('input[type="range"]').style.background=`linear-gradient(to right,rgb(194, 99, 32) ${((e.target.value-e.target.min)/(e.target.max-e.target.min))*100}%,rgb(84, 84, 84) ${((e.target.value-e.target.min)/(e.target.max-e.target.min))*100}%)`;
            
        });
        editlayout.append(editbox);

        editbox =document.createElement('div');
        editbox.classList.add('editbox');
        editbox.classList.add('rolbox');
        const dbox = [document.createElement('button'),document.createElement('button'),document.createElement('button'),document.createElement('button')];
        dbox[0].innerHTML=`<svg fill="#ffffff" style="width:100%;height:100%;transform:rotate(0deg);" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 41.5 41.5" xml:space="preserve" stroke="#000000" stroke-width="0.000415" transform="rotate(0)matrix(1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#beb6b6" stroke-width="0.41500000000000004"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M34.5,12.386V1c0-0.552-0.448-1-1-1H8C7.448,0,7,0.448,7,1v11.386c-1.04,0.604-1.75,1.729-1.75,3.031V34.75 c0,1.303,0.71,2.43,1.75,3.031V40.5c0,0.552,0.448,1,1,1h25.5c0.552,0,1-0.448,1-1v-2.719c1.04-0.604,1.75-1.729,1.75-3.031V15.417 C36.25,14.114,35.54,12.988,34.5,12.386z M32.5,2v9.917h-1.357c-0.072,0.748-0.658,1.333-1.379,1.333 c-0.72,0-1.306-0.585-1.377-1.333h-0.789v-4.06c0-0.334-0.08-0.647-0.214-0.931c0.533-0.603,0.747-1.282,0.453-1.575 c-0.297-0.297-0.989-0.076-1.599,0.473c-0.26-0.108-0.545-0.168-0.844-0.168h-9.29c-0.299,0-0.583,0.061-0.843,0.168 c-0.608-0.548-1.301-0.771-1.599-0.472c-0.293,0.293-0.08,0.972,0.453,1.574c-0.133,0.284-0.213,0.597-0.213,0.931v4.06h-0.789 c-0.072,0.748-0.658,1.333-1.378,1.333c-0.721,0-1.306-0.585-1.378-1.333H9V2H32.5z M17.64,11.917 c0.078-1.657,1.434-2.979,3.11-2.979s3.033,1.322,3.109,2.979H17.64z M9,39.5v-1.25h23.5v1.25H9z"></path> </g> </g></svg>`;
        dbox[1].innerHTML=`<svg fill="#ffffff" style="width:100%;height:100%;transform:rotate(90deg);" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 41.5 41.5" xml:space="preserve" stroke="#000000" stroke-width="0.000415" transform="rotate(0)matrix(1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#beb6b6" stroke-width="0.41500000000000004"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M34.5,12.386V1c0-0.552-0.448-1-1-1H8C7.448,0,7,0.448,7,1v11.386c-1.04,0.604-1.75,1.729-1.75,3.031V34.75 c0,1.303,0.71,2.43,1.75,3.031V40.5c0,0.552,0.448,1,1,1h25.5c0.552,0,1-0.448,1-1v-2.719c1.04-0.604,1.75-1.729,1.75-3.031V15.417 C36.25,14.114,35.54,12.988,34.5,12.386z M32.5,2v9.917h-1.357c-0.072,0.748-0.658,1.333-1.379,1.333 c-0.72,0-1.306-0.585-1.377-1.333h-0.789v-4.06c0-0.334-0.08-0.647-0.214-0.931c0.533-0.603,0.747-1.282,0.453-1.575 c-0.297-0.297-0.989-0.076-1.599,0.473c-0.26-0.108-0.545-0.168-0.844-0.168h-9.29c-0.299,0-0.583,0.061-0.843,0.168 c-0.608-0.548-1.301-0.771-1.599-0.472c-0.293,0.293-0.08,0.972,0.453,1.574c-0.133,0.284-0.213,0.597-0.213,0.931v4.06h-0.789 c-0.072,0.748-0.658,1.333-1.378,1.333c-0.721,0-1.306-0.585-1.378-1.333H9V2H32.5z M17.64,11.917 c0.078-1.657,1.434-2.979,3.11-2.979s3.033,1.322,3.109,2.979H17.64z M9,39.5v-1.25h23.5v1.25H9z"></path> </g> </g></svg>`;
        dbox[2].innerHTML=`<svg fill="#ffffff" style="width:100%;height:100%;transform:rotate(180deg);" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 41.5 41.5" xml:space="preserve" stroke="#000000" stroke-width="0.000415" transform="rotate(0)matrix(1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#beb6b6" stroke-width="0.41500000000000004"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M34.5,12.386V1c0-0.552-0.448-1-1-1H8C7.448,0,7,0.448,7,1v11.386c-1.04,0.604-1.75,1.729-1.75,3.031V34.75 c0,1.303,0.71,2.43,1.75,3.031V40.5c0,0.552,0.448,1,1,1h25.5c0.552,0,1-0.448,1-1v-2.719c1.04-0.604,1.75-1.729,1.75-3.031V15.417 C36.25,14.114,35.54,12.988,34.5,12.386z M32.5,2v9.917h-1.357c-0.072,0.748-0.658,1.333-1.379,1.333 c-0.72,0-1.306-0.585-1.377-1.333h-0.789v-4.06c0-0.334-0.08-0.647-0.214-0.931c0.533-0.603,0.747-1.282,0.453-1.575 c-0.297-0.297-0.989-0.076-1.599,0.473c-0.26-0.108-0.545-0.168-0.844-0.168h-9.29c-0.299,0-0.583,0.061-0.843,0.168 c-0.608-0.548-1.301-0.771-1.599-0.472c-0.293,0.293-0.08,0.972,0.453,1.574c-0.133,0.284-0.213,0.597-0.213,0.931v4.06h-0.789 c-0.072,0.748-0.658,1.333-1.378,1.333c-0.721,0-1.306-0.585-1.378-1.333H9V2H32.5z M17.64,11.917 c0.078-1.657,1.434-2.979,3.11-2.979s3.033,1.322,3.109,2.979H17.64z M9,39.5v-1.25h23.5v1.25H9z"></path> </g> </g></svg>`;
        dbox[3].innerHTML=`<svg fill="#ffffff" style="width:100%;height:100%;transform:rotate(270deg);" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 41.5 41.5" xml:space="preserve" stroke="#000000" stroke-width="0.000415" transform="rotate(0)matrix(1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#beb6b6" stroke-width="0.41500000000000004"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M34.5,12.386V1c0-0.552-0.448-1-1-1H8C7.448,0,7,0.448,7,1v11.386c-1.04,0.604-1.75,1.729-1.75,3.031V34.75 c0,1.303,0.71,2.43,1.75,3.031V40.5c0,0.552,0.448,1,1,1h25.5c0.552,0,1-0.448,1-1v-2.719c1.04-0.604,1.75-1.729,1.75-3.031V15.417 C36.25,14.114,35.54,12.988,34.5,12.386z M32.5,2v9.917h-1.357c-0.072,0.748-0.658,1.333-1.379,1.333 c-0.72,0-1.306-0.585-1.377-1.333h-0.789v-4.06c0-0.334-0.08-0.647-0.214-0.931c0.533-0.603,0.747-1.282,0.453-1.575 c-0.297-0.297-0.989-0.076-1.599,0.473c-0.26-0.108-0.545-0.168-0.844-0.168h-9.29c-0.299,0-0.583,0.061-0.843,0.168 c-0.608-0.548-1.301-0.771-1.599-0.472c-0.293,0.293-0.08,0.972,0.453,1.574c-0.133,0.284-0.213,0.597-0.213,0.931v4.06h-0.789 c-0.072,0.748-0.658,1.333-1.378,1.333c-0.721,0-1.306-0.585-1.378-1.333H9V2H32.5z M17.64,11.917 c0.078-1.657,1.434-2.979,3.11-2.979s3.033,1.322,3.109,2.979H17.64z M9,39.5v-1.25h23.5v1.25H9z"></path> </g> </g></svg>`;
        dbox[0].addEventListener('click',e=>{
            bed.querySelector('svg').style.transform=`rotate(0deg)`;
        });
        dbox[1].addEventListener('click',e=>{
            bed.querySelector('svg').style.transform=`rotate(90deg)`;
        });
        dbox[2].addEventListener('click',e=>{
            bed.querySelector('svg').style.transform=`rotate(180deg)`;
        });
        dbox[3].addEventListener('click',e=>{
            bed.querySelector('svg').style.transform=`rotate(270deg)`;
        });
        dbox.forEach(e=>{            
            e.classList.add('rolbtn');
            editbox.append(e);

        })
        
        editlayout.append(editbox);

        editbox=document.createElement('div');
        editbox.classList.add('editbox');
        inpboxapppend('font-size',delpx(bed.querySelector('.bedinner').style.fontSize),10,100,'pt',editbox,(e)=>{
            bed.querySelector('.bedinner').style.fontSize=e.target.value+'pt';
            e.target.parentNode.querySelector('.einp').value=e.target.value;

        },(e)=>{
            if(parseFloat(e.target.value)>parseFloat(e.target.max)){
                e.target.value=e.target.max;
            }
            if(parseFloat(e.target.value)<parseFloat(e.target.min)){
                e.target.value=e.target.min;
            }
            bed.querySelector('.bedinner').style.fontSize=e.target.value+'pt';
            e.target.parentNode.parentNode.querySelector('input[type="range"]').value=e.target.value;
            e.target.parentNode.parentNode.querySelector('input[type="range"]').style.background=`linear-gradient(to right,rgb(194, 99, 32) ${((e.target.value-e.target.min)/(e.target.max-e.target.min))*100}%,rgb(84, 84, 84) ${((e.target.value-e.target.min)/(e.target.max-e.target.min))*100}%)`;
            
        });
        editlayout.append(editbox);

        editbox=document.createElement('div');
        editbox.classList.add('editbox');
        colorappend('font-color',bed.querySelector('.bedinner').style.color,editbox,(e)=>{
            bed.querySelector('.bedinner').style.color = e.target.value;
        })
        editlayout.append(editbox);

        if(e.target.classList[1]!='useing'){
            editbox=document.createElement('div');
            editbox.classList.add('editbox');
            editbox.style.display='flex';
            editbox.style.justifyContent='center';

            const rebtn = document.createElement('button');
            rebtn.classList.add('btn');
            rebtn.style.backgroundColor='red';
            rebtn.innerHTML='remove';
            rebtn.addEventListener('click',(e)=>{
                removedbed[removedbed.length] = bed.querySelector('.bedinner').getAttribute('id');
                bed.remove();
                editlayout.innerHTML='';


            })
            editbox.append(rebtn);
            editlayout.append(editbox);
        }
        editbox=document.createElement('div');
        editbox.classList.add('editbox');
        editbox.style.display='flex';
        editbox.style.justifyContent='center';

        const rebtn = document.createElement('button');
        rebtn.classList.add('btn');
        rebtn.innerHTML='copy';
        rebtn.addEventListener('click',(e)=>{
            const bedy = addBed(['new',bed.querySelector('.bedinner').querySelector('div').innerHTML,bed.style.width,bed.style.height,bed.querySelector('.bedinner').style.fontSize,'black',bed.querySelector('.bedinner').querySelector('svg').getAttribute('fill'),delpx(bed.style.left)+30,delpx(bed.style.top)+30,delrol(bed.querySelector('.bedinner').style.transform)],document.querySelector('.realmainlayout'),1);
            bedy.addEventListener('mousedown',move);
            bedy.addEventListener('mousedown',bededit);

            
        });
        editbox.append(rebtn);
        editlayout.append(editbox);

    }


    function gotostock(e){
        let dropcheck=0;
        const dragmainin = (e)=>{
            e.preventDefault();
            const dragable = document.querySelector('.dragging');
            if(dropcheck==0){
                dragable.addEventListener('dragend',drage);
                
            }
            dropcheck++;
            
        };
        const dragmainout = (e)=>{
            e.preventDefault();
            const dragable = document.querySelector('.dragging');
            dragable.removeEventListener('dragend',drage);
            dropcheck=0;

            
        };
        
        const drage = (e)=>{

            e.target.remove();
            
            addBed([e.target.querySelector('.bedinner').getAttribute('id'),e.target.querySelector('.bedinner').querySelector('div').innerHTML,e.target.style.width,e.target.style.height,e.target.querySelector('.bedinner').style.fontSize,'black',e.target.querySelector('.bedinner').querySelector('svg').getAttribute('fill'),((e.clientX-offset[0])+document.querySelector('.real-layout').scrollLeft-document.querySelector('.realmainlayout').offsetLeft)/scale,((e.clientY-offset[1])+document.querySelector('.real-layout').scrollTop-document.querySelector('.realmainlayout').offsetTop)/scale],document.querySelector('.realmainlayout'),2.5);
            allbedinlay = [...document.querySelector('.realmainlayout').querySelectorAll('.bed')];
            if([...document.querySelectorAll('.stocked-btn')].length==0){
                for(let i=0;i<allbedinlay.length;i++){
                    allbedinlay[i].removeEventListener('mousedown',move);
                }
                for(let i=0;i<allbedinlay.length;i++){
                    allbedinlay[i].addEventListener('mousedown',move);
                }
            }
            else{
                for(let i=0;i<allbedinlay.length;i++){
                    allbedinlay[i].removeEventListener('mousedown',move);
                }
                for(let i=0;i<allbedinlay.length;i++){
                    allbedinlay[i].addEventListener('mousedown',addinstock);
                }
            }
            
            dropcheck=0;

        }
        document.querySelector('.realmainlayout').addEventListener('dragover',dragmainin);

        document.querySelector('.realmainlayout').addEventListener('dragleave',dragmainout);
        const tan_reallayedit =(e)=>{let mouseclick=[e.clientX,e.clientY];const allbed = [...document.querySelector('.real-layout').querySelectorAll('.bed')];for(let i =0;i<allbed.length;i++){let bed = allbed[i].getBoundingClientRect();let left,right,top,bottom;left=bed.left;right=bed.right;top=bed.top;bottom=bed.bottom;if(mouseclick[0]>left&&mouseclick[0]<right&&mouseclick[1]>top&&mouseclick[1]<bottom){return 0;   }}for(var i=0;i<allbedinlay.length;i++){allbedinlay[i].style.border='';}};
        document.querySelector('.real-layout').removeEventListener('mousedown',reallayedit);
        document.querySelector('.real-layout').addEventListener('mousedown',tan_reallayedit);
        for(let i=0;i<allbedinlay.length;i++){
            allbedinlay[i].removeEventListener('mousedown',bededit);
        }
        document.querySelector('.maininfo').innerHTML='';
        
        const head = document.createElement('h1');
        head.innerHTML='Stock';
        head.style.color='white';
        head.style.fontSize='38pt';
        head.style.overflow='hidden';
        document.querySelector('.maininfo').append(head);
        
        const stocklay =document.createElement('div');
        stocklay.classList.add('stock-layout');
        stocklay.classList.add('scrollable');
        stocklay.append(stock);
        document.querySelector('.maininfo').append(stocklay);

        const stockbtn =document.createElement('button');
        stockbtn.classList.add('btn');
        stockbtn.innerHTML='stock';
        function addinstock(e){
            if(e.target.classList[1]!='useing'){
                addstock([e.target.querySelector('.bedinner').getAttribute('id'),e.target.querySelector('.bedinner').querySelector('div').innerHTML,e.target.style.width,e.target.style.height,e.target.querySelector('.bedinner').style.fontSize,e.target.querySelector('.bedinner').style.color,e.target.querySelector('.bedinner').querySelector('svg').getAttribute('fill')],stock,0.4);
                e.target.remove();
            }
            
        }
        stockbtn.addEventListener('click',(e)=>{
            allbedinlay = [...document.querySelector('.realmainlayout').querySelectorAll('.bed')];
            if([...e.target.classList][1]=='stocked-btn'){
                for(let i=0;i<allbedinlay.length;i++){
                    allbedinlay[i].addEventListener('mousedown',move);
                    allbedinlay[i].removeEventListener('mousedown',addinstock);

                }

                e.target.classList.remove('stocked-btn');
            }
            else{
                e.target.classList.add('stocked-btn');
                for(let i=0;i<allbedinlay.length;i++){
                    allbedinlay[i].removeEventListener('mousedown',move);
                    allbedinlay[i].addEventListener('mousedown',addinstock);
                }
            }
        });
        document.querySelector('.maininfo').append(stockbtn);

        const add=document.createElement('button');
        add.classList.add('btn');
        add.innerHTML='add';
        add.addEventListener('click',(e)=>{addstock(['new','New',200,200,40,'#000000','#DE971B'],stock,0.4)})
        document.querySelector('.maininfo').append(add);

        const donebtn =document.createElement('button');
        donebtn.classList.add('btn');
        donebtn.innerHTML='Done';
        donebtn.addEventListener('click',(e)=>{
            allbedinlay=[...document.querySelector('.realmainlayout').querySelectorAll('.bed')];
            if(e.target.parentNode.querySelector('.stocked-btn')!=null){
                for(let i=0;i<allbedinlay.length;i++){
                    allbedinlay[i].removeEventListener('mousedown',addinstock);
                }
            }
            else{
                for(let i=0;i<allbedinlay.length;i++){
                    allbedinlay[i].removeEventListener('mousedown',move);
                }
            }
            document.querySelector('.real-layout').removeEventListener('mousedown',tan_reallayedit);
            document.querySelector('.realmainlayout').removeEventListener('dragover',dragmainin);
            document.querySelector('.realmainlayout').removeEventListener('dragleave',dragmainout);
            BedEditLay(e);
            
        });
        document.querySelector('.maininfo').append(donebtn);
    
}


    
    document.querySelector('.real-layout').addEventListener('mousedown',reallayedit);


    allbedinlay = [...document.querySelector('.realmainlayout').querySelectorAll('.bed')];
    for(let i=0;i<allbedinlay.length;i++){
        allbedinlay[i].addEventListener('mousedown',move);
        allbedinlay[i].addEventListener('mousedown',bededit);
        
    }

    const layout = document.querySelector('.maininfo');
    layout.innerHTML='';
    
    const editlayout = document.createElement('div');
    editlayout.classList.add('edit-layout');
    layout.append(editlayout);

    
    const btn = document.createElement('button');
    btn.classList.add('btn');
    btn.innerHTML='go to stock';
    btn.addEventListener('click',gotostock);
    layout.append(btn);

    

    const donebtn=document.createElement('button');
    donebtn.classList.add('btn');
    donebtn.addEventListener('click',update);
    donebtn.innerHTML='Done';


    const cancelbtn = document.createElement('button');
    cancelbtn.classList.add('btn');
    cancelbtn.addEventListener('click',cancel);
    cancelbtn.innerHTML='Cancel';
    layout.append(donebtn);
    layout.append(cancelbtn);
    
    
}




///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

async function imain(){
    const user= JSON.parse(localStorage.getItem('user'));
    const alldata = await fetchall(user.ward);
    
    const mac = [...alldata['mac']];
    bed = [...alldata['beds']];
    const warddata = await alldata['ward'];
    const lay =document.querySelector('.realmainlayout');
    lay.style.width=warddata.width+'px';
    lay.style.height=warddata.height+'px';
    lay.style.backgroundColor=warddata.color;
    let bedinstock = [];
    let d=0;
    ward=warddata['ward'];
    for(let i =0;i<bed.length;i++){
        if(bed[i][9]=='-'){
            console.log(bed[i]);
            addBed(bed[i],document.querySelector('.realmainlayout'),1);
        }
        else{
            bedinstock[d]=bed[i];
            d+=1;
        }
    }
    bedinstock=sort10(bedinstock);
    stock.innerHTML='';
    for(let i =0;i<bedinstock.length;i++){
        addstock(bedinstock[i],stock,0.4);
    }
    document.querySelector('.wardh').innerHTML=ward;


    document.querySelector('input[type = "range"]').addEventListener('input',slide);
    await createKinfo(document.querySelector('.Kinfo'),mac);
    machine = mac;
    addalleMac(mac,[...document.querySelectorAll('.Mac')],[...document.querySelector('.realmainlayout').querySelectorAll('.useing')]);
    addalleuse(mac,[...document.querySelectorAll('.Mac')],[...document.querySelector('.realmainlayout').querySelectorAll('.useing')],1);
    adddoblee([...document.querySelector('.realmainlayout').querySelectorAll('.bed')],1);

    document.querySelector('#zoom-range').value=(((scale-minscale)/(maxscale-minscale)))*100;
    document.querySelector('#zoom-select').innerHTML=Math.floor(scale*100)+'%';
    const zoom = document.querySelector('#zoom-range');
    zoom.style.background =`linear-gradient(to right,rgb(194, 99, 32) ${zoom.value}%,rgb(84, 84, 84) ${zoom.value}%)`;
    zoomR();
    document.querySelector('#Editbedbtn').addEventListener('click',BedEditLay);
    document.querySelector('#zoom-range').addEventListener('input',zoomR);
    if(scrollst[0]==''&&scrollst[1]==''){
        document.querySelector('.realmainlayout').scrollIntoView({ behavior: 'smooth', block: 'center',inline: 'center'});

    }
    else{
        document.querySelector('.real-layout').scrollTo(scrollst[0],scrollst[1]);

    }

    document.querySelector('.real-layout').addEventListener('mousedown',scroll);
    watchMachines();
}