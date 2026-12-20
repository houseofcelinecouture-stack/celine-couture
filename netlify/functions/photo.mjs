import {getStore} from "@netlify/blobs";
const nf=()=>new Response("Not found",{status:404});
export default async (req)=>{
  const id=new URL(req.url).searchParams.get("id")||"";
  if(!/^[a-z0-9]+$/.test(id)) return nf();
  const d=await getStore("photos").get(id);
  const m=d&&d.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
  if(!m) return nf();
  return new Response(Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)),{headers:{"content-type":m[1],"cache-control":"public, max-age=86400"}});
};
export const config={path:"/api/photo"};
