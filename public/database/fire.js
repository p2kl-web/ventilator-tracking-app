import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
  import { getFirestore, collection, getDocs, getDoc, Firestore, doc, updateDoc, addDoc, deleteDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
  import { getDatabase, ref, set, get, child, update } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";
  import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";



const firebaseConfig = {
  apiKey: "AIzaSyAo54kMR9crahYshkJfu08qYUaIcqC390o",
  authDomain: "nproject-c1fd3.firebaseapp.com",
  projectId: "nproject-c1fd3",
  storageBucket: "nproject-c1fd3.appspot.com",
  databaseURL: "https://nproject-c1fd3-default-rtdb.asia-southeast1.firebasedatabase.app",
  messagingSenderId: "538481429296",
  appId: "1:538481429296:web:b623e8cacbaaa3600856f5",
  measurementId: "G-BEMDCBELHW"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
const auth = getAuth(app);
export const rdb = getDatabase(app);




async function getdoc(db,col){
  const userReq = collection(db,col);
  const userdata = await getDocs(userReq);
  return userdata
}

async function getrdoc(db,col){
  const req = ref(db);
  const docs = await get(child(req,col));
  return docs;
}

async function updatedoc(db,col,id,updatedData) {
  const userRef = doc(db, col, id);
  await updateDoc(userRef, updatedData);
}

async function updaterdoc(db,col,updatedata) {
  const req = ref(db,col)
  await update(req,updatedata);
}

async function adddoc(db,col,data) {
  const userCollectionRef = collection(db, col);
  await addDoc(userCollectionRef, data);
}

async function deletedoc(db,col,id) {
  const ref =doc(db, col, id);
  await deleteDoc(ref);
}

async function addrdoc(db,col,id,data) {
  await set(ref(db, col + id), data);
}

// Usage/movement history entry (shown on admin/his.html)
async function addhis(who,action,code) {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toTimeString().split(' ')[0];
  await adddoc(db,'his/',{date:date,time:time,who:who,action:action,mac:code});
}

async function getmacbyindex(index) {
  const snap = await get(child(ref(rdb),'machine/'+index));
  return snap.exists() ? snap.val() : null;
}

// Machines are stored as an array in the Realtime Database; skip holes left by deletes
function macarray(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : Object.values(val);
}




export async function getuser(db,username,password){
  try {
    const userCredential = await signInAnonymously(auth);
    const user = userCredential.user;
    const data = await getdoc(db,'user');

    for (const doc of data.docs) {
      const id = doc.id;
      const data1 = doc.data();
      data1['id']=id
      if (username === data1.username && password === data1.password) {
        return JSON.stringify(data1);
      }
      
    }
    return undefined;
  } catch (error) {
    console.error('Error getting user:', error);
    return undefined;
  }

}

export async function getward(db,ward){
  try{
    const docref = doc(db,ward[0],ward[1]);
    const docr = await getDoc(docref);
    const id = docr.id;
    const data = docr.data();
    data['id'] = id;

    return data;
  }
  catch (error){
    console.error('Error getting user:', error);
    return undefined;
  }
  

}


export async function getbed(db,ward){
  try{
    const beds = [];
    const userCredential = await signInAnonymously(auth);
    const data = await getdoc(db,'bed');

    for(const doc of data.docs){
      const data = doc.data();
      if(ward[1]==data['ward']._key.path.segments[6]){
        const id = doc.id;
        data['id']=id
        const bed =[];
        bed[0]=data['id'];
        bed[1]=data['name'];
        bed[2]=data['size'];
        bed[3]=data['size'];
        bed[4]=data['fontsize'];
        bed[5]=data['fontcolor'];
        bed[6]=data['color'];
        bed[7]=data['Pos'][0];
        bed[8]=data['Pos'][1];
        bed[9]=data['stack'];
        bed[10]=data['ward'];
        bed[11]=data['rotate'];

        beds[beds.length]=bed;

      }
      
    }
    
    return beds;

  } catch (error){
    console.error('Error getting user:', error);
    return undefined;
  }

}


export async function getmachine(db,rdb,ward){
  try{
    const brands = await getdoc(db,'brand');
    const docs = await getrdoc(rdb,'machine');
    const datas=docs.val() || [];
    const macs = [];
    let count = 0;
    for(const doc of datas){
      if(doc && doc['ward']==ward[1]){
        const mac = [];
        mac[0]= count;
        mac[1]= doc['id'];
        let branddata = [];
        for(const brand of brands.docs){
          if(brand.id==doc['brand']['brand']){
            let data = brand.data();
            branddata[0]=data['name'];
            branddata[1]=data['model'][doc['brand']['model']];
          }
        }
        mac[2]=branddata[0];
        mac[3]=branddata[1];
        mac[4]=ward;
        mac[5]=doc['status'];
        mac[6]=doc['bed'];
        macs[macs.length]=mac;
      }
      count++;
    }
    return macs;


  } catch (error){
    console.error('Error getting user:', error);
    return undefined;
  }
}

export async function unuse(db,id){
  const mac = await getmacbyindex(id);
  const updatedata = {
    bed:'-',
    status:'Available'
  }
  await updaterdoc(db,'machine/'+id,updatedata);
  if (mac) await addhis(mac['ward'],'เลิกใช้งาน',mac['id']);
  return 0;
}

export async function uses(db,bedid,macid) {
  const mac = await getmacbyindex(macid);
  const updatedata = {
    bed:bedid,
    status:'Unavailable'
  };
  await updaterdoc(db,'machine/'+macid,updatedata);
  if (mac) await addhis(mac['ward'],'ใช้งาน',mac['id']);
}

export async function updatelay(db,data,wardlay,ward) {
  for(const bed of data['inlay']){
    if(bed['id']!='new'){
      const updatedata=bed;
      updatedata['stack']='-';
      const id = updatedata['id']
      delete updatedata['id'];
      await updatedoc(db,'bed',id,updatedata);
    }else{
      const newdata = bed;
      delete newdata['id'];
      newdata['stack']='-';
      newdata['ward']=ward;
      await adddoc(db,'bed',newdata);
    }
  }

  for(const bed of data['stock']){
    if(bed['id']!='new'){
      const updatedata=bed;
      const id = updatedata['id']
      delete updatedata['id'];
      await updatedoc(db,'bed',id,updatedata);
    }else{
      const newdata = bed;
      delete newdata['id'];
      newdata['ward']=ward;
      await adddoc(db,'bed',newdata);
    }
  }

  for(const bed of data['removed']){
    if(bed!='new'){
      const id = bed;
      await deletedoc(db,'bed',id);
    }
  }
  const updatedata = {
    width:wardlay['width'],
    height:wardlay['height'],
    color:wardlay['color']
  };
  await updatedoc(db,'ward',ward._key.path.segments[6],updatedata);
  
}






////admin/////
export async function getadmin(db,username,password){
  try {
    const userCredential = await signInAnonymously(auth);
    const user = userCredential.user;
    const data = await getdoc(db,'admins');

    for (const doc of data.docs) {
      const id = doc.id;
      const data1 = doc.data();
      data1['id']=id;
      if (username === data1.username && password === data1.password) {
        return JSON.stringify(data1);
      }
      
    }
    return undefined;
  } catch (error) {
    console.error('Error getting user:', error);
    return undefined;
  }

}

export async function fetchalls(db,rdb) {
  async function getrawdata(db,rdb) {
    const userCredential = await signInAnonymously(auth);
    const data = {};
    const keys = ['brand','bed','ward','user','his'];
    for(const key of keys){
      const docs= await getdoc(db,key);
      data[key]=[];
      for(const doc of docs.docs){
        let id = doc.id;
        let val = doc.data();
        val['id']=id;
        data[key][data[key].length]=val;
      }
    }
    const docs = await getrdoc(rdb,'machine');
    const macs = docs.val();
    data['machine']=[];
    if(macs==null){
      return data;
    }
    for(const mac of macarray(macs)){
      if(mac) data['machine'][data['machine'].length]=mac;
    }
    return data;
  }
  


  async function getbrand(rawdata) {
    var response = [];
    for(const data of rawdata){
      response[response.length]=data;
    }
    return response;
  }



  async function getmachine(rawmac,rawbed,rawward,rawbrand) {
    var response =[];
    for(const mac of rawmac){
      let newmac = {};
      if(mac['bed']!='-'){
        for(const bed of rawbed){
          if(mac['bed']==bed['id']){
            newmac['bedname']=bed['name'];
            break;
          }
        }
      }
      for(const brand of rawbrand){
        if(brand['id']==mac['brand']['brand']){
          newmac['brand']=brand['name'];
          newmac['model']=brand['model'][mac['brand']['model']];
          break;
        }
      }
      if(mac['ward']=='-'){
        newmac['ward']='-';
      }else{
        for(const ward of rawward){
       
          if(ward['id']==mac['ward']){
            newmac['ward']=ward['ward'];
            break;
          }
        }
      }
      
      newmac['kid']=mac['id'];
      newmac['id']=rawmac.indexOf(mac);
      newmac['status']=mac['status'];
      response[response.length]=newmac;
    }
    return response;
  }

  async function getmodel(rawbrand) {
    var response = {};
    let count = 0;
    for(const brand of rawbrand){
      response[brand['name']]=[];
      for(const model of brand['model']){
        response[brand['name']][response[brand['name']].length]={id:count,name:model};
        
        count++;
      }
    }
    return response;
  }

  

  const rawdata = await getrawdata(db,rdb);
  const response = {
    data:{
      brand:[],
      kdata:[],
      model:{},
      status:[{
        id:'1',
        name:'Available',
        color:'green'},
        {id:'2',
          name:'Unavailable',
          color:'#830202'},
          {color: "rebeccapurple",
        id: "3",
        name : "Under Repair"}],
      ward:[],
    },
    rawdata:rawdata
  } 

  response['data']['brand']=await getbrand(rawdata['brand']);
  response['data']['ward']=await rawdata['ward'];
  response['data']['kdata']=await getmachine(rawdata['machine'],rawdata['bed'],rawdata['ward'],rawdata['brand']);
  response['data']['model']=await getmodel(rawdata['brand']);
  
  return response;
}

export async function borrawup(db,rdb,macid,mac,ward,wardb) {
  const machineref = await getrdoc(rdb,'machine');
  const machine = machineref.val() || [];
  var count = 0;
  for(const mac of machine){
    if(mac && mac['id']==macid){
      const updatedata={
        ward:ward,
        bed:'-',
        status:'Available'
      };
      await updaterdoc(rdb,'machine/'+count,updatedata);
      const now = new Date();
      const formattedDate = now.toISOString().split('T')[0];
      const time = now.toTimeString().split(' ')[0];
      if(ward!='-'){
        await adddoc(db,'his/',{date:formattedDate,time:time,who:ward,action:'ยืม',mac:mac['id']});
      }
      else{
        await adddoc(db,'his/',{date:formattedDate,time:time,who:wardb,action:'คืน',mac:mac['id']});

      }


      break;
    }
    count++;
  }
  
}

export async function addmac(db,data,id) {
  for(let i=0;i<data.length;i++){
    const setdata ={
      bed:'-',
      brand:{
        brand:data[i][1],
        model:data[i][2]
      },
      id:data[i][0],
      status:'Available',
      ward:data[i][3]
    }
    await addrdoc(db,'machine/',id+1+i,setdata);
  }
  
}

export async function upward(db,name,id) {
  await updatedoc(db,'ward/',id,{ward:name});

}

export async function addward(db,name) {
  await adddoc(db,'ward',{ward:name,width:0,height:0,color:'#fff'});
}

export async function upuser(db,name,id,pass,ward) {

  const updatedata={
    username:name,
    password:pass,
    ward:doc(db, "ward/"+ward)

  }
  await updatedoc(db,'user',id,updatedata);
}

export async function deluser(db,id) {
  await deletedoc(db,'user',id);
}

export async function adduser(db,name,pass,ward) {
  const data={
    username:name,
    password:pass,
    ward:doc(db, "ward/"+ward)
  }
  await adddoc(db,'user',data);
}

export async function fetchmac(rdb) {
  const userCredential = await signInAnonymously(auth);

  const machineref = await getrdoc(rdb,'machine');
  return macarray(machineref.val()).filter(m=>m);
}

export async function fetchbrand(db) {
  const userCredential = await signInAnonymously(auth);

  const brandref = await getdoc(db,'brand');
  const brands = [];
  for(const brand of brandref.docs){
    brands[brands.length]=brand.data();
    brands[brands.length-1]['id']=brand.id;
  }
  return brands;
  
}
export async function upmodel(db,id,brand,model) {
  const brands = await fetchbrand(db);
  for(const brandd of brands){
    if(brandd['id']==brand){
      const updatedata = {model:brandd['model']};
      updatedata['model'][id]=model;
      await updatedoc(db,'brand/',brand,updatedata);
      break;
    }
  }
}

export async function upbrand(db,name,id) {
  
  await updatedoc(db,'brand/',id,{name:name});

}

export async function addbrand(db,name) {
  await adddoc(db,'brand',{name:name,model:[]});
}

export async function addmodel(db,id,model) {
  await updatedoc(db,'brand',id,{model:arrayUnion(model)});


}

export async function Som(rdb,macid,sta) {
  const machineref = await getrdoc(rdb,'machine');
  const machine = machineref.val() || [];
  var count = 0;
  for(const mac of machine){
    if(mac && mac['id']==macid){
      const updatedata={
        ward:'-',
        bed:'-',
        status:sta
      };
      await updaterdoc(rdb,'machine/'+count,updatedata);
      await addhis(mac['ward'],sta=='Under Repair'?'ส่งซ่อม':'ซ่อมเสร็จ',mac['id']);

      break;
    }
    count++;
  }
}

//// delete (refuse when the record is still in use) ////
async function rewritemachines(list) {
  await set(ref(rdb,'machine'), list.length ? list : null);
}

export async function delmac(code) {
  const list = macarray((await getrdoc(rdb,'machine')).val()).filter(m=>m);
  const mac = list.find(m=>m['id']==code);
  if (!mac) return 'ไม่พบเครื่องนี้';
  if (mac['bed']!='-' || mac['status']=='Unavailable') return 'เครื่องกำลังใช้งานอยู่ ลบไม่ได้';
  await rewritemachines(list.filter(m=>m['id']!=code));
  await addhis(mac['ward'],'ลบเครื่อง',code);
  return '';
}

export async function updatemac(code,data) {
  const list = macarray((await getrdoc(rdb,'machine')).val());
  const index = list.findIndex(m=>m && m['id']==code);
  if (index<0) return 'ไม่พบเครื่องนี้';
  if (data.id && data.id!=code && list.some(m=>m && m['id']==data.id)) return 'รหัสเครื่องซ้ำ';
  await updaterdoc(rdb,'machine/'+index,data);
  return '';
}

export async function delward(db,id) {
  const macs = macarray((await getrdoc(rdb,'machine')).val()).filter(m=>m && m['ward']==id);
  if (macs.length) return `ยังมีเครื่อง ${macs.length} เครื่องอยู่ใน ward นี้`;
  const users = await getdoc(db,'user');
  const used = users.docs.filter(u=>{ const w=u.data()['ward']; return w && (w.id==id || (w._key && w._key.path.segments[6]==id)); });
  if (used.length) return `ยังมีผู้ใช้ ${used.length} คนผูกกับ ward นี้`;
  const beds = await getdoc(db,'bed');
  for (const bed of beds.docs) {
    const w = bed.data()['ward'];
    if (w && (w.id==id || (w._key && w._key.path.segments[6]==id))) await deletedoc(db,'bed',bed.id);
  }
  await deletedoc(db,'ward',id);
  return '';
}

export async function delbrand(db,id) {
  const macs = macarray((await getrdoc(rdb,'machine')).val()).filter(m=>m && m['brand'] && m['brand']['brand']==id);
  if (macs.length) return `ยังมีเครื่อง ${macs.length} เครื่องใช้ยี่ห้อนี้`;
  await deletedoc(db,'brand',id);
  return '';
}

export async function delmodel(db,brandid,modelindex) {
  modelindex = Number(modelindex);
  const list = macarray((await getrdoc(rdb,'machine')).val());
  const used = list.filter(m=>m && m['brand'] && m['brand']['brand']==brandid && Number(m['brand']['model'])==modelindex);
  if (used.length) return `ยังมีเครื่อง ${used.length} เครื่องใช้รุ่นนี้`;
  const brand = (await fetchbrand(db)).find(b=>b['id']==brandid);
  if (!brand) return 'ไม่พบยี่ห้อ';
  const models = brand['model'].filter((_,i)=>i!=modelindex);
  await updatedoc(db,'brand',brandid,{model:models});
  // models are referenced by index: shift references above the removed one
  let changed = false;
  for (const m of list) {
    if (m && m['brand'] && m['brand']['brand']==brandid && Number(m['brand']['model'])>modelindex) {
      m['brand']['model'] = Number(m['brand']['model'])-1; changed = true;
    }
  }
  if (changed) await rewritemachines(list.filter(m=>m));
  return '';
}

export async function fetchadmins(db) {
  const docs = await getdoc(db,'admins');
  return docs.docs.map(d=>({id:d.id, username:d.data()['username']}));
}

export async function addadmin(db,username,password) {
  const docs = await getdoc(db,'admins');
  if (docs.docs.some(d=>d.data()['username']==username)) return 'ชื่อผู้ใช้ซ้ำ';
  await adddoc(db,'admins',{username:username,password:password});
  return '';
}

export async function upadmin(db,id,username,password) {
  const data = {username:username};
  if (password) data.password = password;
  await updatedoc(db,'admins',id,data);
  return '';
}

export async function deladmin(db,id) {
  const docs = await getdoc(db,'admins');
  if (docs.docs.length<=1) return 'ต้องมีผู้ดูแลอย่างน้อย 1 คน';
  await deletedoc(db,'admins',id);
  return '';
}
