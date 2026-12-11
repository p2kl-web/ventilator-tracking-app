import { fetchmac,rdb } from "../../database/fire.js";

async function fetchall(){
    const data = await fetchmac(rdb);
    console.log(data);
    return data;
}

function generateBarcode(value,id){
    JsBarcode(id,value,{
        format:'code128',
        displayValue:true
    });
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
    const machine = await fetchall();
    for(const mac of machine){
        const box=document.createElement('div');
        box.classList.add('mac');
        box.id=machine.indexOf(mac);
        box.innerHTML=`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="#092cb9" stroke="#092cb9" stroke-width="0.00024000000000000003"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#CCCCCC" stroke-width="0.4800000000000001"> <g> <path fill="none" d="M0 0h24v24H0z"></path> <path d="M14 18v2l2 1v1H8l-.004-.996L10 20v-2H2.992A.998.998 0 0 1 2 16.993V4.007C2 3.451 2.455 3 2.992 3h18.016c.548 0 .992.449.992 1.007v12.986c0 .556-.455 1.007-.992 1.007H14zM4 5v9h16V5H4z"></path> </g> </g><g id="SVGRepo_iconCarrier"> <g> <path fill="none" d="M0 0h24v24H0z"></path> <path d="M14 18v2l2 1v1H8l-.004-.996L10 20v-2H2.992A.998.998 0 0 1 2 16.993V4.007C2 3.451 2.455 3 2.992 3h18.016c.548 0 .992.449.992 1.007v12.986c0 .556-.455 1.007-.992 1.007H14zM4 5v9h16V5H4z"></path> </g> </g></svg>
                    <div>${mac['id']}</div>`;
        document.querySelector('.kbox').append(box);
        box.addEventListener('click',e=>{
            const lay = document.querySelector('.printerlay');
            
            const value = box.querySelector('div').innerHTML;
            const bbox = document.createElement('div');
            bbox.classList.add('box');
            bbox.classList.add('show');
            let id;
            if([...document.querySelectorAll('.show')].length!=0){
                console.log( [...document.querySelectorAll('.show')][[...document.querySelectorAll('.show')].length-1]);
                id = [...document.querySelectorAll('.show')][[...document.querySelectorAll('.show')].length-1].querySelector('svg').id+'1';
            }
            else{
                id = 'barcode';
            }
            bbox.innerHTML = `<svg id="${id}"></svg>
                <button><svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="#ffffff"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <defs> <style>.cls-1{fill:#ffffff;}.cls-2{fill:#ff0000;}</style> </defs> <title></title> <g id="fill"> <path class="cls-1" d="M27.35,8.49h-5s0-.08,0-.12a6.37,6.37,0,0,0-12.74,0s0,.08,0,.12h-5a1,1,0,1,0,0,1.93h2.7V26.14A3.86,3.86,0,0,0,11.21,30h9.58a3.86,3.86,0,0,0,3.86-3.86V10.42h2.7a1,1,0,1,0,0-1.93ZM11.56,8.37a4.44,4.44,0,0,1,8.88,0s0,.08,0,.12H11.54S11.56,8.41,11.56,8.37Z"></path> <path class="cls-2" d="M12.76,25a1,1,0,0,1-1-1V15.4a1,1,0,0,1,1.93,0v8.65A1,1,0,0,1,12.76,25Z"></path> <path class="cls-2" d="M19.24,25a1,1,0,0,1-1-1V15.4a1,1,0,0,1,1.93,0v8.65A1,1,0,0,1,19.24,25Z"></path> </g> </g></svg></button>`;
            lay.append(bbox);
            
            

            const bbbox = document.createElement('div');
            bbbox.classList.add('box');
            bbbox.innerHTML = `<svg id="${id}"></svg>`;
            document.querySelector('body').append(bbbox);
            generateBarcode(value,`#${id}`);

            bbox.querySelector('button').addEventListener('click',e=>{
                bbbox.remove();
                bbox.remove();
                
            })
        });
    }
    // Select All: add a barcode for every machine currently visible (search filter respected)
    // that is not already on the print layout
    document.querySelector('.btnbox .btn').addEventListener('click',()=>{
        const onLayout = new Set([...document.querySelectorAll('.printerlay .box svg[id]')]
            .map(svg=>svg.querySelector('text') ? svg.querySelector('text').textContent : ''));
        for(const box of document.querySelectorAll('.kbox .mac')){
            if(box.style.display=='none') continue;
            if(onLayout.has(box.querySelector('div').textContent)) continue;
            box.click();
        }
    });
    document.querySelector('.printbtn').addEventListener('click',e=>{
        window.print();
    });
    document.querySelector('.srcinp').addEventListener('input',e=>{
        src([...document.querySelectorAll('.mac div')],[...document.querySelectorAll('.mac')],e.target.value);
    })
}
main();