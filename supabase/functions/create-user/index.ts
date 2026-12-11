// Supabase Edge Function: create-user
// Deploy with: supabase functions deploy create-user
// Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Edge Function secrets (never in frontend).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  try{
    const url=Deno.env.get("SUPABASE_URL")!, key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin=createClient(url,key);
    const caller=createClient(url,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:req.headers.get("Authorization")||""}}});
    const {data:{user},error}=await caller.auth.getUser(); if(error||!user)return new Response(JSON.stringify({error:"Unauthorized"}),{status:401,headers:{...cors,"Content-Type":"application/json"}});
    const {data:profile}=await admin.from("user_profiles").select("role,active").eq("user_id",user.id).single();
    if(!profile||profile.role!=="admin"||!profile.active)return new Response(JSON.stringify({error:"Admin only"}),{status:403,headers:{...cors,"Content-Type":"application/json"}});
    const body=await req.json(),login_id=String(body.login_id||"").trim().toLowerCase(),display_name=String(body.display_name||"").trim(),password=String(body.password||""),role=body.role==="admin"?"admin":"user";
    if(!/^[a-z0-9._-]{3,30}$/.test(login_id)||!display_name||password.length<8)throw new Error("Login ID must be 3-30 valid characters, name is required and password must be at least 8 characters.");
    const email=login_id+"@tisola.local";
    const created=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{login_id,display_name}});
    if(created.error)throw created.error;
    const upd=await admin.from("user_profiles").update({role}).eq("user_id",created.data.user.id);
    if(upd.error)throw upd.error;
    return new Response(JSON.stringify({ok:true,login_id}),{headers:{...cors,"Content-Type":"application/json"}});
  }catch(e){return new Response(JSON.stringify({error:e.message||"Unexpected error"}),{status:400,headers:{...cors,"Content-Type":"application/json"}})}
});
