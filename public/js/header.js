import { getuser ,db} from "../database/fire.js";

async function check(){
    let user = null;
    try { user = JSON.parse(localStorage.getItem('user')); } catch (e) { user = null; }
    if(!user){
        localStorage.removeItem('user');
        window.location='login.html';
        return 1;
    }
    const data = await getuser(db,user['username'],user['password']);
    if(!data){
        localStorage.removeItem('user');
        window.location='login.html';
        return 1;
    }
    return 0;
}


async function main(){
    await check();
}
main();