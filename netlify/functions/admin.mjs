
import {getStore} from "@netlify/blobs";
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json"}});
export default async (req)=>{
  const pw=(Netlify.env.get("ADMIN_PASSWORD")||"").trim();
  if(!pw) return json({error:"ADMIN_PASSWORD is not set on the server"},500);
  if((req.headers.get("x-admin")||"").trim()!==pw) return json({error:"Wrong password"},401);
  const db=getStore("listings");
  if(req.method==="GET"){
    const {blobs}=await db.list();
    const all=(await Promise.all(blobs.map(b=>db.get(b.key,{type:"json"})))).filter(Boolean);
    return json(all.sort((a,b)=>b.created-a.created));
  }
  if(req.method==="POST"){
    const {id,action}=await req.json();
    if(!/^[a-z0-9]+$/.test(id||"")) return json({error:"Bad id"},400);
    if(action==="approve"){const l=await db.get(id,{type:"json"});if(l){l.status="approved";await db.setJSON(id,l)}}
    if(action==="delete"){await db.delete(id);await getStore("photos").delete(id)}
    return json({ok:true});
  }
  return json({error:"Method not allowed"},405);
};
export const config={path:"/api/admin"};
