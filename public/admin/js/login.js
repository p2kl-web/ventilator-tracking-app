import { getadmin,db } from "../../database/fire.js";

const submit= document.querySelector('.submit');
submit.addEventListener('click',async ()=>{
    const inp= Array.from(document.querySelectorAll('.inp'));
    const data = await getadmin(db,inp[0].value,inp[1].value);
    if(data){
        localStorage.setItem('admin',data);
        window.location='index.html';
    }else{
        localStorage.removeItem('admin');
        alert('Wrong password or username');
    }
});

const inpbox = [...document.querySelectorAll('.inpbox')];
for(let i =0;i<inpbox.length;i++){
    inpbox[i].querySelector('.inp').addEventListener('focusin',(e)=>{
        inpbox[i].style.transform =  'scale(1.2)';
    });
    inpbox[i].querySelector('.inp').addEventListener('focusout',(e)=>{
        inpbox[i].style.transform =  '';
    });
    inpbox[i].querySelector('.inp').addEventListener('keydown',(e)=>{

        if(e.code=='Enter'){

            if(e.target==inpbox[0].querySelector('.inp')){
                inpbox[i+1].querySelector('.inp').focus();
            }
            if(e.target==inpbox[1].querySelector('.inp')){
                document.querySelector('.submit').click();
            }
        }
    });
}