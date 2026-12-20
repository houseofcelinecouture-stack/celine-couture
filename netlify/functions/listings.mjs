import {getStore} from "@netlify/blobs";
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json"}});
export default async (req)=>{
  const db=getStore("listings"), pics=getStore("photos");
  if(req.method==="GET"){
    const {blobs}=await db.list();
    const all=(await Promise.all(blobs.map(b=>db.get(b.key,{type:"json"})))).filter(l=>l&&l.status==="approved");
    return json(all.map(({status,...l})=>l));
  }
  if(req.method==="POST"){
    let b; try{b=await req.json()}catch{return json({error:"Bad request"},400)}
    if(b.bot) return json({ok:true});
    const t=s=>String(s||"").trim();
    const l={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),
      title:t(b.title).slice(0,60),category:t(b.category).slice(0,30),size:t(b.size).slice(0,12),
      condition:["Like new","Good","Fair"].includes(b.condition)?b.condition:"Good",
      price:Math.round(+b.price),seller:t(b.seller).slice(0,40),
      whatsapp:t(b.whatsapp).replace(/[^\d+]/g,"").slice(0,16),details:t(b.details).slice(0,200),
      color:"#5B6B7A",status:"pending",created:Date.now()};
    if(!l.title||!l.size||!l.seller||!l.whatsapp||!(l.price>=100)) return json({error:"Please fill in every required field."},400);
    if(typeof b.photo==="string"&&b.photo.startsWith("data:image/")&&b.photo.length<600000){
      await pics.set(l.id,b.photo); l.img="/api/photo?id="+l.id;
    }
    await db.setJSON(l.id,l);
    return json({ok:true});
  }
  return json({error:"Method not allowed"},405);
};
export const config={path:"/api/listings"};
