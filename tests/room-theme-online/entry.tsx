import {useEffect,useState,type FormEvent} from "react";
import {createRoot} from "react-dom/client";
import {BattlemapWorkspace} from "../../src/components/BattlemapWorkspace";
import {SharedMap} from "../../src/components/SharedMap";
import {defaultRoomAppearance} from "../../src/components/roomAppearanceModel";
import {getOnlineAuthClient} from "./localAuthClient";

const client=getOnlineAuthClient();
const campaignId=new URLSearchParams(location.search).get("campaign")??"";
function Fixture(){
  const [email,setEmail]=useState(""),[password,setPassword]=useState("");
  const [role,setRole]=useState<"dm"|"player"|null>(null),[error,setError]=useState("");
  async function loadMembership(){
    const auth=await client.auth.getUser();
    if(auth.error||!auth.data.user)return;
    if(campaignId==="personal"){setRole("dm");return;}
    const membership=await client.from("campaign_members").select("role").eq("campaign_id",campaignId).eq("user_id",auth.data.user.id).maybeSingle();
    if(membership.error||!membership.data||!["dm","player"].includes(membership.data.role)){setError("No campaign access");return;}
    setRole(membership.data.role as "dm"|"player");
  }
  useEffect(()=>{void loadMembership();},[]);
  async function login(e:FormEvent){
    e.preventDefault();setError("");
    const result=await client.auth.signInWithPassword({email,password});
    if(result.error){setError(result.error.message);return;}
    await loadMembership();
  }
  const campaign={id:campaignId,name:"Realtime CI campaign"};
  if(role==="dm")return <BattlemapWorkspace campaign={campaignId==="personal"?undefined:campaign} roomAppearance={defaultRoomAppearance} onBack={()=>{}}/>;
  if(role==="player")return <SharedMap campaign={campaign} onBack={()=>{}}/>;
  return <form onSubmit={login}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>
    <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
    <button type="submit">Sign in</button>{error&&<p role="alert">{error}</p>}</form>;
}
createRoot(document.getElementById("root")!).render(<Fixture/>);
