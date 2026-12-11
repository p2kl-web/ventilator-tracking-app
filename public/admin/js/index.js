import { ref, onChildChanged, onChildAdded, onChildRemoved } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";
import { fetchalls,db,rdb,borrawup,Som } from "../../database/fire.js";

let lastwardselect='Have\'t chosen yet.';
let allward,kdata,allcat,allsta,totalk,rawdata,alldat;
let pathtok = document.querySelector('.footer').querySelector('.address'); 
let filter = {
    ward:'',
    brand:'',
    model:'',
    status:'',
    src:''
};

const oricatfil =document.querySelector('.cet').innerHTML;

function rawtoflex(mac,key){
    const newmac={};
    if(mac['bed']!='-'){
        for(const bed of rawdata['bed']){
          if(mac['bed']==bed['id']){
            newmac['bedname']=bed['name'];
            break;
          }
        }
      }
    for(const brand of rawdata['brand']){
        if(brand['id']==mac['brand']['brand']){
            newmac['brand']=brand['name'];
            newmac['model']=brand['model'][mac['brand']['model']];
            break;
          }
    }
    if(mac['ward']=='-'){
        newmac['ward']='-';
    }else{
        for(const ward of rawdata['ward']){
            if(ward['id']==mac['ward']){
                newmac['ward']=ward['ward'];
                break;
            }
        }
    }
    
    newmac['kid']=mac['id'];
    newmac['status']=mac['status'];
    newmac['id']=key;
    kdata[key]=newmac;
    return newmac;

}

function total(){
    let result = {fil:0,all:0,ward:[]};

    for(const ward of allward){
        result['ward'][result['ward'].length] = {ward:ward};
    }

    for(const element of kdata){
        for(const ward of result['ward']){
            if(result['ward'][result['ward'].indexOf(ward)]['all']==undefined){
                result['ward'][result['ward'].indexOf(ward)]['all']=0;
            }
            if(ward['ward']['ward'] == element[['ward']]){
                if(result['ward'][result['ward'].indexOf(ward)]['sta']==undefined){
                    result['ward'][result['ward'].indexOf(ward)]['sta'] = [];
                    for(let i = 0 ;i<allsta.length;i++){
                        result['ward'][result['ward'].indexOf(ward)]['sta'][i]=0;
                    }

                }
                    result['ward'][result['ward'].indexOf(ward)]['all']++;

                for(const sta of allsta){
                    if(sta['name']==element['status']){
                        result['ward'][result['ward'].indexOf(ward)]['sta'][allsta.indexOf(sta)]++;
                    }
                }
            }
        }
    }

    for(const element of [...document.querySelectorAll('.table .data')]){
        if(element.style.display!='none'){
            result['fil']++;
        }
        result['all']++;
    }

    for(let i =0 ;i<result['ward'].length;i++){
        for(let j =i+1 ;j<result['ward'].length;j++){
            if(result['ward'][i]['all']<result['ward'][j]['all']&&result['ward'][j]['ward']['ward']!='-'){
                let u = result['ward'][i];
                result['ward'][i]=result['ward'][j];
                result['ward'][j]=u;
                
            }
        }
    }

    return result;
}
let tobefore = document.querySelector('.total .detail').innerHTML;
function updatetotalshow(){
    const total = totalk;
    document.querySelector('.total .detail').innerHTML=tobefore;
    document.querySelector('.footer button').innerHTML=`total ( ${total['fil']} )`;
    let width = 100;

    const pop = document.querySelector('.total');
    const detail = pop.querySelector('.detail');
    
    
    for(const ele of total['ward']){
        const ibox = document.createElement('div');
        ibox.classList.add('ibox');
        ibox.style.position='relative';
        ibox.innerHTML = `<div style="display: flex; gap: 10px;">
                            <div style="font-size: 18pt;">${ele['ward']['ward']} </div>
                            <div class="onum"><div class="number" id="all">( ${ele['all']} )</div></div>
                            <a class="gofilterbtn" style="position:absolute;right:10px;">seemore</a>
                        </div>`;
        ibox.style.width = width-10+'%';
        ibox.style.marginLeft = 10+'%';
        detail.append(ibox);
        ibox.querySelector('a').addEventListener('click',e=>{
            filter = {
                ward:ele['ward']['ward'],
                brand:'',
                model:'',
                status:'',
                src:''
            };
            src();
            pop.click();
        });

        if(ele['all']!=0){
            for(const sta of ele['sta']){
                if(sta!=0){
                    const ibox = document.createElement('div');
                    ibox.classList.add('ibox');
                    ibox.style.position='relative';
                    ibox.innerHTML = `<div style="display: flex; gap: 10px;">
                                <div style="font-size: 18pt;">${allsta[ele['sta'].indexOf(sta)]['name']} </div>
                                <div class="onum"><div class="number" id="all">( ${sta} )</div></div>
                                <a class="gofilterbtn" style="position:absolute;right:10px;">seemore</a>
                            </div>`;
                    ibox.style.width = width-20+'%';
                    ibox.style.marginLeft = 20+'%';
                    detail.append(ibox);
                    ibox.querySelector('a').addEventListener('click',e=>{
                        filter = {
                            ward:ele['ward']['ward'],
                            brand:'',
                            model:'',
                            status:allsta[ele['sta'].indexOf(sta)]['name'],
                            src:''
                        };
                        src();
                        pop.click();
                    });
                }
                
            
            }

        }
    }    


}




const sort = (str,by)=>{
    var theItem = alldat;
        for(const element of theItem){
            element.style.order='';
        }
        src();
    
    if(str=='A-Z'){
        theItem = [...theItem];
        let x,y;
        const Item = [...kdata ] ;
        if(by=='model'){
            by='m';
            let count =0;
            for(const mac of Item){
                Item[count][by]=mac['brand']+' '+mac['model'];
                count++;
            }
        }
        if(by=='kid'){
            by='m';
            let count =0;
            for(const mac of Item){
                Item[count][by]=String(mac['kid']);
                count++;
            }
        }
        for(var i=0;i<Item.length;i++){
            for(var j=i;j<Item.length;j++){
                if(Item[i][by].length<Item[j][by].length){
                    var str=Item[i][by];
                }
                else{
                    var str=Item[j][by];
                }
                for(var k=0;k<str.length;k++){
                    if(Item[i][by][k].charCodeAt(0)>Item[j][by][k].charCodeAt(0)){
            
                        x = theItem[i];
                        theItem[i]=theItem[j];
                        theItem[j]=x;

                        y = Item[i];
                        Item[i]=Item[j];
                        Item[j]=y;
                        break;
                    }else{
                        if(Item[i][by][k].charCodeAt(0)!=Item[j][by][k].charCodeAt(0)){
                            break;
                        }
                    }
                }
            }
            
        }
        let count=1;
        for(const element of theItem){
            console.log(element);
            element.style.order=count;
            count++;
        }
        src();
        
        

    }else if(str =='Z-A'){
        let x,y;
        const Item = [...kdata]  ;
        theItem = [...theItem];

        if(by=='model'){
            by='m';
            let count =0;
            for(const mac of Item){
                Item[count][by]=mac['brand']+' '+mac['model'];
                count++;
            }
        }
        if(by=='kid'){
            by='m';
            let count =0;
            for(const mac of Item){
                Item[count][by]=String(mac['kid']);
                count++;
            }
        }
        for(var i=0;i<Item.length;i++){
            for(var j=i;j<Item.length;j++){
                if(Item[i][by].length<Item[j][by].length){
                    var str=Item[i][by];
                }
                else{
                    var str=Item[j][by];
                }
                for(var k=0;k<str.length;k++){
                    if(Item[i][by][k].charCodeAt(0)<Item[j][by][k].charCodeAt(0)){
            
                        x = theItem[i];
                        theItem[i]=theItem[j];
                        theItem[j]=x;

                        y = Item[i];
                        Item[i]=Item[j];
                        Item[j]=y;
                        break;
                    }else{
                        if(Item[i][by][k].charCodeAt(0)!=Item[j][by][k].charCodeAt(0)){
                            break;
                        }
                    }
                }
            }
            
        }
        let count=1;
        for(const element of theItem){
            element.style.order=count;
            count++;
        }
        src();

    }
}



function src(){
    pathtok.innerHTML = '<div>All</div><label>></label>';
    const allkintb = [...document.querySelector('.table').querySelectorAll('.data')];
    allkintb.forEach(element => {
        element.style.display='';
    });
    for(const key in filter){
        const value = filter[key];
        if(key!='src'&&value!=''){
            pathtok.innerHTML+=`<div>${value}</div><label>></label>`;
            let i =0;
            kdata.forEach(k => {
                if(value!=k[key]){
                    allkintb[i].style.display='none'; 
                }
                i++;
            });
        }else if(value!=''){
            let p = 0;
            pathtok.innerHTML+=`<div>${value}</div><label>></label>`;
            kdata.forEach(element=>{
                const id = String(element['kid']);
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
                    allkintb[p].style.display='none';
                }
                p++;
            });
            
        }
    }
    let allout=[];
    let allk =[...document.querySelector(".table").querySelectorAll('.data')];
    allk.forEach(el=>{
        if(el.style.display!='none'){
            allout[allout.length]=el;
        }
    });
    if(allk[0].style.order!=''){
        for(var i=0;i<allout.length;i++){
            for(var j=i;j<allout.length;j++){
                if(parseInt(allout[i].style.order)>parseInt(allout[j].style.order)){
                    let x=allout[i];
                    allout[i]=allout[j];
                    allout[j]=x;
                }
            }
            
        }
    }
    
    for(let i=0;i<allout.length;i++){
        if(allout[i].classList[1]=='e'){
            allout[i].classList.remove('e');
        }else{
            allout[i].classList.remove('f');
        }

        if(i%2==0){
            allout[i].classList.add('f');

        }else{
            allout[i].classList.add('e');
        }
    }
    


    totalk=total();
    console.log(totalk);
    updatetotalshow();
}

async function fetchall(){
    const data = await fetchalls(db,rdb);

    return data;
}

function createcatfil(ldata){
    let data = ldata;
    data['ward'][data['ward'].length]={ward:'-'};
    document.querySelector('.cet').innerHTML=oricatfil;
    function updatemodel(){

        document.querySelector('.popinner').querySelector('#model').innerHTML='';
        if(filter['brand']==''){
            filter['model']='';
            return 0;
        }
        for(const vk in data['model']){
            if(vk==filter['brand']){
                data['model'][vk].forEach(v=>{
                    const btn = document.createElement('button');
                    btn.classList.add('cate');
                    const btndiv = document.createElement('div');
                    btndiv.innerHTML=`${v['name']}`;
                    btn.append(btndiv);
                    if(filter['model']==btndiv.innerHTML){
                        btn.style.border='3px solid black';
                    }
                    document.querySelector('.popinner').querySelector('#model').append(btn);
                    btn.addEventListener('click',e=>{
                        let target=e.target;
                        if(target.classList[0]!='cate'){
                            target = target.parentNode;
                        }
                        if(target.style.border!=''){
                            target.style.border='';
                            filter['model']='';

                            src();
                            return 0;
                        }
                        document.querySelector('.popinner').querySelector('#model').querySelectorAll('.cate').forEach(o=>{
                            o.style.border='';
                        });
                        target.style.border='3px solid black';
                        filter['model'] = target.querySelector('div').innerHTML;
                        src();
                    })
                });
            }
        }
    }
    
    document.querySelectorAll('.selbox').forEach(element=>{
        for(const key in data){
            const value = data[key];
            console.log(value);
            if(element.id == key&&key!= 'model'){
                value.forEach(v=>{
                    const btn = document.createElement('button');
                    btn.classList.add('cate');
                    const btndiv = document.createElement('div');
                    if(key=='ward'){
                        btndiv.innerHTML=`${v['ward']}`;
                    }else{
                        btndiv.innerHTML=`${v['name']}`;
                    }
                    btn.append(btndiv);
                    if(filter[key]!=''&&btn.querySelector('div').innerHTML==filter[key]){
                        btn.style.border='3px solid black';
                    }
                    if(key=='brand'){
                        updatemodel();
                    }
                    element.append(btn);
                    if(element.id=='brand'){
                        btn.addEventListener('click',e=>{
                            filter['model']='';
                            
                            let target=e.target;
                            if(target.classList[0]!='cate'){
                                target = target.parentNode;
                            }
                            if(target.style.border!=''){
                                target.style.border='';
                                filter['brand']='';
                                updatemodel();
                                src();
                                return 0;
                            }
                            document.querySelector('.popinner').querySelector('#'+key).querySelectorAll('.cate').forEach(o=>{
                                o.style.border='';
                            });
                            target.style.border='3px solid black';
                            filter['brand'] = target.querySelector('div').innerHTML;
                            updatemodel();
                            src();

                        });
                    }else{
                        btn.addEventListener('click',e=>{
                            let target=e.target;
                            if(target.classList[0]!='cate'){
                                target = target.parentNode;
                            }
                            
                            if(target.style.border!=''){
                                target.style.border='';
                                filter[key]='';
                                src();
                                return 0;
                            }
                            document.querySelector('.popinner').querySelector('#'+key).querySelectorAll('.cate').forEach(o=>{
                                o.style.border='';
                            });
                            target.style.border='3px solid black';
                            filter[key] = target.querySelector('div').innerHTML;
                            src();

                        });
                    }
                });
            }
        }
    });
}

function createtable(data,sta){
    document.querySelector('.table').innerHTML=`<div class="head">
                <div class="divinner"><h1>#Id</h1></div>
                <div class="divinner"><h1>#Equipment code</h1><button class="sortbtn"><svg  viewBox="-1.2 -1.2 26.40 26.40" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(90)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M13 12H21M13 8H21M13 16H21M6 7V17M6 17L3 14M6 17L9 14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button></div>
                <div class="divinner"><h1>#Model</h1><button class="sortbtn"><svg  viewBox="-1.2 -1.2 26.40 26.40" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(90)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M13 12H21M13 8H21M13 16H21M6 7V17M6 17L3 14M6 17L9 14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button></div>
                <div class="divinner"><h1>#Status</h1><button class="sortbtn"><svg  viewBox="-1.2 -1.2 26.40 26.40" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(90)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M13 12H21M13 8H21M13 16H21M6 7V17M6 17L3 14M6 17L9 14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button></div>
                <div class="divinner" style="border: none;"><h1>#Ward</h1><button class="sortbtn"><svg  viewBox="-1.2 -1.2 26.40 26.40" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(90)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M13 12H21M13 8H21M13 16H21M6 7V17M6 17L3 14M6 17L9 14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button></div>
            </div>`;

    const sortlist = ['kid','model','status','ward'];
    let count=0;
    const allbtn = [...document.querySelectorAll('.divinner .sortbtn')];

    for(const element of allbtn){
        const by = sortlist[count];
        const btn = element;
        element.addEventListener('click',e=>{
            for(const btn of allbtn){
                if(btn!=element){
                    btn.style.backgroundColor='';
                    btn.innerHTML=`<svg  viewBox="-1.2 -1.2 26.40 26.40" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(90)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M13 12H21M13 8H21M13 16H21M6 7V17M6 17L3 14M6 17L9 14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`;
                }
            }
            if(btn.style.backgroundColor==''){
                sort('A-Z',by);
                btn.style.backgroundColor='rgb(197, 196, 196)';
                btn.innerHTML=`<svg viewBox="-1.2 -1.2 26.40 26.40" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M13 12H21M13 8H21M13 16H21M6 7V17M6 17L3 14M6 17L9 14" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`;
            }else if(btn.innerHTML==`<svg viewBox="-1.2 -1.2 26.40 26.40" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M13 12H21M13 8H21M13 16H21M6 7V17M6 17L3 14M6 17L9 14" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`){
                sort('Z-A',by);
                btn.innerHTML=`<svg viewBox="-1.2 -1.2 26.40 26.40" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(180)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M13 12H21M13 8H21M13 16H21M6 7V17M6 17L3 14M6 17L9 14" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`;
            }
            else{
                sort('',by);
                btn.style.backgroundColor='';
                btn.innerHTML=`<svg  viewBox="-1.2 -1.2 26.40 26.40" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(90)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M13 12H21M13 8H21M13 16H21M6 7V17M6 17L3 14M6 17L9 14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`;
            }
            
        });
        count++;
    }
    let i =0;
    data.forEach(data => {
        let databox = document.createElement('div');
        databox.classList.add('data');
        if(i%2==1){
            databox.classList.add('e');
        }else{
            databox.classList.add('f');   
        }
        for(const status of sta){
            if(data['status']==status['name']){
                var color = status['color'];
            }
        }
        databox.id =data['id'];
        databox.innerHTML = `
            <div class="divinner"><div>${data['id']}</div></div>
            <div class="divinner"><div>${data['kid']}</div></div>
            <div class="divinner"><div>${data['brand']+' '+data['model']}</div></div>
            <div class="divinner"><div style="color:white;background-color: ${color};padding: 0.3rem 1rem;text-align: center;border-radius: 3rem;min-width:10rem;width:max-content;">${data['status']}</div></div>
            <div class="divinner" style="border: none;"><div>${data['ward']}</div></div>
        `;
        document.querySelector('.table').append(databox);
        i++;
    });
    
}

function createthepopup(data,id){
    let kdata;
    data.forEach(element => {
        if(element['id']==id){
            console.log(element);
            kdata = element;
            return 0;
        }
    });
    if(kdata == null){
        return 0;
    }

    const popup = document.createElement('div');
    popup.classList.add('popup');
    document.querySelector('body').append(popup);
    popup.addEventListener('click',e=>{
        if(e.target == popup){
            popup.remove();
        }
    });

    const popcont = document.createElement('div');
    popcont.classList.add('popcont');
    popup.append(popcont);


    function e1(){
        const cont = document.createElement('div');
        cont.classList.add('popinner');
        cont.style.maxWidth='max-content';
        cont.style.padding ='20px';
        cont.style.borderRadius='15px';
        popcont.append(cont);

        const head = document.createElement('h1');
        head.innerHTML = 'Return the ventilator';
        head.style.margin ='0 auto';
        
        cont.append(head);

        const label = document.createElement('div');
        label.style.margin = '20px auto';
        label.style.fontSize='16pt';
        label.innerHTML=`${kdata['ward']} got the device back ${kdata['kid']} Yes or no?`;
        cont.append(label);

        const btnbox = document.createElement('div');
        cont.append(btnbox);

        const Subbtn =document.createElement('button');
        Subbtn.innerHTML='Submit';
        Subbtn.classList.add('subbtn');
        btnbox.append(Subbtn);
        Subbtn.addEventListener('click',async e=>{
            let wars;
            for(const ward of rawdata['ward']){
                if(ward['ward']==kdata['ward']){
                    wars = ward['id']
                }
            }
            const {macid,mac,ward,wardb} = {macid:kdata['kid'],mac:kdata['id'],ward:'-',wardb:wars};
            await borrawup(db,rdb,macid,mac,ward,wardb);
            popup.remove();
        })

        
    }

    function e2(){
        const cont = document.createElement('div');
        cont.classList.add('popinner');
        cont.style.maxWidth='max-content';
        cont.style.padding ='20px';
        cont.style.borderRadius='15px';
        popcont.append(cont);

        const head = document.createElement('h1');
        head.innerHTML = 'Borrow a Ventilator';
        head.style.margin ='0 auto';
        
        cont.append(head);

        const labelbox=document.createElement('div');
        cont.append(labelbox);


        const label = document.createElement('div');
        label.style.margin = '15px auto';
        label.style.fontSize='16pt';
        label.innerHTML=`You are going to give the machine ${kdata['kid']} with ward : `;
        labelbox.append(label);

        const select = document.createElement('div');
        select.classList.add('dropdownbox');
        select.style.width='90%';
        labelbox.append(select);

        const selectshow = document.createElement('div');
        selectshow.classList.add('dropshow');
        selectshow.innerHTML=`<div>${lastwardselect}</div><svg style="width:20px;height:20px;" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="rotate(0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g id="Shape / Triangle"> <path id="Vector" d="M4.37891 15.1999C3.46947 16.775 3.01489 17.5634 3.08281 18.2097C3.14206 18.7734 3.43792 19.2851 3.89648 19.6182C4.42204 20.0001 5.3309 20.0001 7.14853 20.0001H16.8515C18.6691 20.0001 19.5778 20.0001 20.1034 19.6182C20.5619 19.2851 20.8579 18.7734 20.9172 18.2097C20.9851 17.5634 20.5307 16.775 19.6212 15.1999L14.7715 6.79986C13.8621 5.22468 13.4071 4.43722 12.8135 4.17291C12.2957 3.94236 11.704 3.94236 11.1862 4.17291C10.5928 4.43711 10.1381 5.22458 9.22946 6.79845L4.37891 15.1999Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g> </g></svg>`;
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
            lastwardselect = target.querySelector('div').innerHTML;
            selectshow.querySelector('div').innerHTML = target.innerHTML;
            
        });

        allward.forEach(element => {
            if(element['ward']=='-'){
                return;
            }
            const div = document.createElement('button');
            div.classList.add('droplist');
            div.innerHTML=`<div>${element['ward']}</div>`;
            selectlist.append(div);
        });


        const btnbox = document.createElement('div');
        btnbox.classList.add('btnbox');
        cont.append(btnbox);

        const Subbtn =document.createElement('button');
        Subbtn.innerHTML='Submit';
        Subbtn.classList.add('subbtn');
        btnbox.append(Subbtn);
        Subbtn.addEventListener('click',async e=>{
            let wardid;
            for(const ward of rawdata['ward']){
                if(ward['ward']==lastwardselect){
                    wardid=ward['id'];
                    break;
                }
            }
            if(!wardid){
                alert('Please choose a ward first.');
                return;
            }
            const {macid,mac,ward,wardb} = {macid:kdata['kid'],mac:kdata['id'],ward:wardid,wardb:wardid};
            await borrawup(db,rdb,macid,mac,ward,wardb);
            popup.remove();
        });

        const editbtn =document.createElement('button');
        editbtn.innerHTML='Repair';
        editbtn.classList.add('editbtn');
        btnbox.append(editbtn);
        editbtn.addEventListener('click',async e=>{
            const {macid,sta}={macid:kdata['kid'],mac:kdata['id'],sta:'Under Repair'};
            await Som(rdb,macid,sta);
            popup.remove();

        });
    }
    function e3(){
        const cont = document.createElement('div');
        cont.classList.add('popinner');
        cont.style.maxWidth='max-content';
        cont.style.padding ='20px';
        cont.style.borderRadius='15px';
        popcont.append(cont);

        const head = document.createElement('h1');
        head.innerHTML = 'The ventilator is using';
        head.style.margin ='0 auto';
        
        cont.append(head);

        const label = document.createElement('div');
        label.style.margin = '20px auto';
        label.style.fontSize='16pt';
        console.log(kdata);
        label.innerHTML=`${kdata['ward']} is using the machine ${kdata['kid']} with bed ${kdata['bedname']}`;
        cont.append(label);
        const btnbox = document.createElement('div');
        btnbox.classList.add('btnbox');
        cont.append(btnbox);

        
        
        const Subbtn =document.createElement('button');
        Subbtn.innerHTML='Ok';
        Subbtn.classList.add('subbtn');
        btnbox.append(Subbtn);
        Subbtn.addEventListener('click',async e=>{
            popup.remove();
        });

        const editbtn =document.createElement('button');
        editbtn.innerHTML='Return';
        editbtn.addEventListener('click',async e=>{
            let wars;
            for(const ward of rawdata['ward']){
                if(ward['ward']==kdata['ward']){
                    wars = ward['id']
                }
            }
            const {macid,mac,ward,wardb} = {macid:kdata['kid'],mac:kdata['id'],ward:'-',wardb:wars};
            await borrawup(db,rdb,macid,mac,ward,wardb);
            popup.remove();
        });
        editbtn.classList.add('editbtn');
        btnbox.append(editbtn);
    }
    
    function e4(){
        const cont = document.createElement('div');
        cont.classList.add('popinner');
        cont.style.maxWidth='max-content';
        cont.style.padding ='20px';
        cont.style.borderRadius='15px';
        popcont.append(cont);

        const head = document.createElement('h1');
        head.innerHTML = 'Ventilator Repair';
        head.style.margin ='0 auto';
        
        cont.append(head);

        const label = document.createElement('div');
        label.style.margin = '20px auto';
        label.style.fontSize='16pt';
        label.innerHTML=`Has the machine ${kdata['kid']} been repaired?`;
        cont.append(label);

        const btnbox = document.createElement('div');
        cont.append(btnbox);

        const Subbtn =document.createElement('button');
        Subbtn.innerHTML='Submit';
        Subbtn.classList.add('subbtn');
        btnbox.append(Subbtn);
        Subbtn.addEventListener('click',async e=>{
            const {macid,sta}={macid:kdata['kid'],mac:kdata['id'],sta:'Available'};
            await Som(rdb,macid,sta);
            popup.remove();
        })

        
    }


    if(kdata['ward']!='-'&&kdata['status']=='Available'){
        e1();
    }

    if(kdata['ward']=='-'&&kdata['status']=='Available'){
        e2();
    }

    if(kdata['ward']!='-'&&kdata['status']=='Unavailable'){
        e3();
    }

    if(kdata['ward']=='-'&&kdata['status']=='Under Repair'){
        e4();
    }


    
}

async function imain(){
    const alldata = await fetchall();
    const data= await alldata['data'];
    rawdata = await alldata['rawdata'];
    const dbRef = ref(rdb, 'machine/');

    kdata = data['kdata'];
    allward =data['ward'];
    allcat = {ward:data['ward']
    ,status:data['status']
    ,brand:data['brand']
    ,model:data['model']};
    allsta = data['status'];
    onChildChanged(dbRef, (snapshot) => {
        const changedData = snapshot.val();
        const key = snapshot.key;
        console.log("Child changed:", key, changedData);
       
        var data = rawtoflex(changedData,key);
        for(const status of allsta){
            if(data['status']==status['name']){
                var color = status['color'];
            }
        }
        
        
        document.getElementById(key).innerHTML = `<div class="divinner"><div>${data['id']}</div></div>
            <div class="divinner"><div>${data['kid']}</div></div>
            <div class="divinner"><div>${data['brand']+' '+data['model']}</div></div>
            <div class="divinner"><div style="color:white;background-color: ${color};padding: 0.3rem 1rem;text-align: center;border-radius: 3rem;min-width:10rem;width:max-content;">${data['status']}</div></div>
            <div class="divinner" style="border: none;"><div>${data['ward']}</div></div>`;
            src();
        totalk = total();
        updatetotalshow();
        kdata[key]={brand
            : 
            data['brand'],
            id
            : 
            key,
            kid
            : 
            data['kid'],
            model
            : 
            data['model'],
            status
            : 
            data['status'],
            ward
            : 
            data['ward']};

        if(changedData['bed']!='-'){
            for(const status of rawdata['bed']){
                if(changedData['bed']==status['id']){
                    kdata[key]['bedname']=status['name'];
                }
            }
        }
        

    });
    // Machines added (e.g. CSV/Excel import) or removed elsewhere: tell the admin and offer a reload
    const initialCount = kdata.length;
    const showReload = () => {
        if (document.querySelector('.livebanner')) return;
        const b = document.createElement('button');
        b.className = 'livebanner';
        b.textContent = 'มีการเพิ่ม/ลบเครื่องช่วยหายใจ — คลิกเพื่อโหลดข้อมูลใหม่';
        b.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:9999;padding:.6rem 1.2rem;border:none;border-radius:2rem;background:#2645ab;color:#fff;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)';
        b.onclick = () => window.location.reload();
        document.body.append(b);
    };
    onChildAdded(dbRef, snap => { if (Number(snap.key) >= initialCount) showReload(); });
    onChildRemoved(dbRef, () => showReload());
    createtable(kdata,allsta);
    createcatfil(allcat);
    document.querySelector('.resetcat').addEventListener('click',e=>{
    
        for(const key in filter){
            filter[key]='';
            document.querySelectorAll('.cate').forEach(el=>{
                el.style.border='';
                if(el.parentNode.id=='model'){
                    el.remove();
                }
            })
            src();
        }
    });
    alldat = Array.from(document.querySelectorAll(".data"));
    console.log(document.getElementById('allgo'));
    document.getElementById('allgo').addEventListener('click',e=>{
        filter = {
            ward:'',
            brand:'',
            model:'',
            status:'',
            src:''
        };
        src();
        document.querySelector('.total').click();
    });

    src();
    totalk = total();
    updatetotalshow();
}
imain();
document.querySelector('.table').addEventListener('click',e=>{
    let target=e.target;
    if(target.classList[0]==undefined&&target.classList[0]!='sortbtn'){
        target=target.parentNode;
    }
    if(target == null){
        return;
    }
    console.log(target);

    if(target.classList[0]=='divinner'&&target.classList[0]!='sortbtn'){
        target=target.parentNode;
    }
    console.log(target);

    if(target.classList[0]=='head'||target.classList[0]=='sortbtn'){
        return 0;
    }
    if(target.classList[0]=='table'||target.classList[0]=='sortbtn'){
        return 0;
    }
    console.log(target.id);
    if(target.id!=''){
        createthepopup(kdata,target.id);

    }
    
});
document.querySelector('.srcinp').addEventListener('input',e=>{
    filter['src']=e.target.value;
    src();
})
document.querySelector('.srcinp').addEventListener('keydown',e=>{
    if(e.code=='Enter'){
        e.target.blur();
    }
});
var barcode = '';
var interval;
function barcodeclick(barcode){
    for(const mac of kdata){
        if(barcode==mac['kid']){
            document.getElementById(mac['id']).click();
        }
    }
}
document.addEventListener('keydown',e=>{
    const tag = (e.target && e.target.tagName) || '';
    if(tag=='INPUT'||tag=='TEXTAREA'||tag=='SELECT'){
        return;
    }
    if(interval){
        clearInterval(interval);
    }
    if(e.key=='Enter'){
        if(barcode){
            barcodeclick(barcode);
        }
        barcode='';
        return;
    }
    if(e.key.length==1){
        barcode+=e.key;
    }
    interval=setInterval(()=>{barcode=''},200);
});

document.querySelector('.filterbtn').addEventListener('click',e=>{
    document.querySelector('.cet').style.display='';
});
[...document.querySelectorAll('.popup')].forEach(pop=>{
    pop.addEventListener('click',e=>{
        if(e.target.classList[0]=='popup'){
            e.target.style.display='none';
        }
    });
});

