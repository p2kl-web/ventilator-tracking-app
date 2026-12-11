import { fetchalls,db,rdb} from "../../database/fire.js";

const ACTION_COLORS = {
    'ยืม': 'rgb(174, 0, 255)',
    'คืน': 'rgb(45, 163, 24)',
    'ใช้งาน': 'rgb(38, 69, 171)',
    'เลิกใช้งาน': 'rgb(90, 90, 90)',
    'ส่งซ่อม': 'rebeccapurple',
    'ซ่อมเสร็จ': 'rgb(0, 128, 128)',
    'ลบเครื่อง': 'rgb(138, 29, 29)',
};

function createtable(data,wards){
    const table = document.querySelector('.table');
    table.innerHTML=`<tr class="head">
                <th class="divinner"><h1>Date</h1></th>
                <th class="divinner"><h1>Time</h1></th>
                <th class="divinner"><h1>Ward</h1></th>
                <th class="divinner"><h1>Action</h1></th>
                <th class="divinner" style="border: none;"><h1>Ventilator</h1></th>
            </tr>`;
    const wardName = {};
    for(const ward of wards){ wardName[ward['id']] = ward['ward']; }

    data.forEach((row,i) => {
        const databox = document.createElement('tr');
        databox.classList.add('data', i%2==1 ? 'e' : 'f');
        databox.id = row['id'];
        const color = ACTION_COLORS[row['action']] || 'rgb(45, 163, 24)';
        // history rows keep showing even if the ward was renamed/deleted
        const ward = wardName[row['who']] || '-';
        const cells = [row['date'], row['time'], ward, row['action'], row['mac']];
        cells.forEach((text, c) => {
            const td = document.createElement('td');
            td.className = 'divinner';
            if (c == 4) td.style.border = 'none';
            const div = document.createElement('div');
            div.textContent = text ?? '';
            if (c == 3) div.style.cssText = `background-color:${color};color:white;padding: 0.3rem 1rem;text-align: center;border-radius: 3rem;width:6rem;`;
            td.append(div);
            databox.append(td);
        });
        table.append(databox);
    });
}

async function fetchall(){
    const data = await fetchalls(db,rdb);

    return data;
}
async function time(hiss,from,to) {
    let date = new Date(from);
    const form_timestamp = date.getTime();
    date = new Date(to);
    const to_timestamp = date.getTime();
    for(const his of hiss){
        const date = new Date(his['date']);
        const timestamp = date.getTime()
        const row = document.getElementById(his['id']);
        if(!row) continue;
        if((from && timestamp<form_timestamp)||(to && timestamp>to_timestamp)){
            row.style.display='none';
        }else{
            row.style.display='';
        }
    }
}

async function sort(hiss) {
    let his = hiss;
    console.log(his);
    for(let i=0;i<his.length;i++){
        const [year, month, day] = his[i]['date'].split('-');
        const [hours, minutes, seconds] = his[i]['time'].split(':');
        const itimestamp = Date.UTC(year, month - 1, day, hours, minutes, seconds);
        for(let j=i+1;j<his.length;j++){
            const [year, month, day] = his[j]['date'].split('-');
            const [hours, minutes, seconds] = his[j]['time'].split(':');
            const jtimestamp = Date.UTC(year, month - 1, day, hours, minutes, seconds);
            if(jtimestamp>itimestamp){
                console.log([his[i],his[j]]);
                console.log([jtimestamp,itimestamp]);
                
                let y=his[i];
                his[i]=his[j];
                his[j]=y
                console.log(his);
            }
        }
    }

    return his;
}

async function main() {
    const data = await fetchall();
    const ward = data['rawdata']['ward'];
    const his = await sort(data['rawdata']['his']);
    console.log(his);
    createtable(his,ward);
    document.querySelector('.from').addEventListener('change',e=>{
        document.querySelector('.to').min=e.target.value;
        if(e.target.value!=''){
            time(his,document.querySelector('.from').value,document.querySelector('.to').value);
        }

    });
    document.querySelector('.to').addEventListener('change',e=>{
        document.querySelector('.from').max=e.target.value;
        if(e.target.value!=''){
            time(his,document.querySelector('.from').value,document.querySelector('.to').value);
        }
    });
    document.getElementById('Export').addEventListener('click', () => {
        // ข้อมูลตัวอย่างสำหรับส่งออก
        const data = [['Date','Time','Ward','Action','Equipment code']];
        [...document.querySelectorAll('.data')].forEach(ele=>{
            if(ele.style.display!='none'){
                let d = [];
                [...ele.querySelectorAll('.divinner')].forEach(e=>{
                    d[d.length]='"'+e.querySelector('div').textContent.replace(/"/g,'""')+'"';
                });
                data[data.length]=d;
            }
            
        });

        // สร้างข้อมูล CSV จากข้อมูลตัวอย่าง
        // ใส่ BOM เพื่อให้ Excel เปิดภาษาไทยได้ถูกต้อง
        const csv = '\uFEFF' + data.map(row => row.join(',')).join('\r\n');

        // สร้างลิงก์เพื่อดาวน์โหลดไฟล์ CSV
        const link = document.createElement('a');
        link.setAttribute('href', URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'})));
        link.setAttribute('download', 'ventilator_history.csv');
        document.body.appendChild(link);

        // คลิกลิงก์เพื่อเริ่มการดาวน์โหลด
        link.click();

        // ลบลิงก์หลังจากดาวน์โหลดเสร็จ
        document.body.removeChild(link);
    });
    
}

main();